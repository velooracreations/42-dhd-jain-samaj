-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — PROMOTE APPROVED / JOINED REG-* IDs TO DIR-* IDs
-- Run ONCE in a brand-new Supabase SQL Editor tab (project: gjldldvmhhfjprxfayti)
--
-- Rule enforced permanently:
--   - Pending (unverified) signups keep temporary REG-XXXXXXXX code.
--   - Once APPROVED, MERGED, or JOINED to a family by Admin:
--       * Final member_code is ALWAYS a sequential permanent DIR-Mxxxx ID.
--       * New household family_code is ALWAYS a sequential permanent DIR-Fxxxx ID.
--       * Temporary REG-* ID is removed completely.
-- ==============================================================================

create or replace function private.next_dir_member_code()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max bigint;
begin
  perform pg_advisory_xact_lock(420001);
  select coalesce(max((regexp_replace(member_code, '^DIR-M', ''))::bigint), 0)
    into v_max
  from public.member_profiles
  where member_code ~ '^DIR-M[0-9]+$';
  return 'DIR-M' || lpad((v_max + 1)::text, greatest(4, length((v_max + 1)::text)), '0');
end;
$$;

create or replace function private.next_dir_family_code()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max bigint;
begin
  perform pg_advisory_xact_lock(420002);
  select coalesce(max((regexp_replace(family_code, '^DIR-F', ''))::bigint), 0)
    into v_max
  from public.families
  where family_code ~ '^DIR-F[0-9]+$';
  return 'DIR-F' || lpad((v_max + 1)::text, greatest(4, length((v_max + 1)::text)), '0');
end;
$$;

-- Upgrade Admin Approve to assign permanent DIR-Mxxxx & DIR-Fxxxx
create or replace function public.admin_approve_or_reject_member(
  p_member_id uuid,
  p_decision text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_mp public.member_profiles%rowtype;
  v_family_id uuid;
  v_fam_code text;
  v_final_member_code text;
begin
  if not private.is_admin() then
    raise exception 'Access denied: admin role required.';
  end if;

  if p_decision not in ('approve', 'reject') then
    raise exception 'Invalid decision: expected approve or reject.';
  end if;

  select * into v_mp from public.member_profiles where id = p_member_id;
  if not found then
    raise exception 'Member profile not found.';
  end if;

  if p_decision = 'approve' then
    v_final_member_code := case
      when v_mp.member_code like 'DIR-%' then v_mp.member_code
      else private.next_dir_member_code()
    end;

    v_family_id := v_mp.family_id;
    if v_family_id is null then
      v_fam_code := private.next_dir_family_code();
      insert into public.families (
        family_code, head_name_en, native_village_en, current_city,
        residential_address, family_phone, family_email, verification_status, verified_by, verified_at, visibility_scope
      ) values (
        v_fam_code, v_mp.full_name_en, v_mp.native_village, v_mp.current_city,
        v_mp.residential_address, v_mp.mobile_number, v_mp.email, 'verified', v_actor, now(), 'members_only'
      )
      returning id into v_family_id;
    else
      select family_code into v_fam_code from public.families where id = v_family_id;
      if coalesce(v_fam_code, '') like 'REG-%' then
        v_fam_code := private.next_dir_family_code();
        update public.families
        set family_code = v_fam_code,
            verification_status = 'verified',
            verified_by = v_actor,
            verified_at = now(),
            updated_at = now()
        where id = v_family_id;
      end if;
    end if;

    update public.member_profiles
    set member_code = v_final_member_code,
        status = 'verified',
        family_id = v_family_id,
        verified_by = v_actor,
        verified_at = now(),
        updated_at = now()
    where id = p_member_id;

    insert into public.family_members (family_id, member_id, relation_to_head_en, is_head, sort_order)
    values (v_family_id, p_member_id, 'Member', false, 1)
    on conflict (family_id, member_id) do nothing;

    if v_mp.user_id is not null then
      update auth.users
      set email_confirmed_at = coalesce(email_confirmed_at, now())
      where id = v_mp.user_id;

      delete from public.user_role_assignments
      where user_id = v_mp.user_id and role_code = 'pending_member';

      if not exists (select 1 from public.user_role_assignments where user_id = v_mp.user_id) then
        insert into public.user_role_assignments (user_id, role_code, assigned_by)
        values (v_mp.user_id, 'verified_member', v_actor);
      end if;

      insert into public.notifications (user_id, category, title_en, title_gu, body_en, body_gu, action_url)
      values (
        v_mp.user_id,
        'system',
        'Membership Approved',
        'સભ્યપદ મંજૂર થયું',
        format('Welcome! Your Samaj account is verified with permanent Member ID %s.', v_final_member_code),
        format('સ્વાગત છે! તમારું સમાજ ખાતું મંજૂર થયું છે. તમારો કાયમી સભ્ય ID: %s.', v_final_member_code),
        '/directory'
      );
    end if;

    insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
    values (
      v_actor,
      case when private.has_any_role(array['super_admin']::public.app_role[]) then 'super_admin' else 'committee_admin' end,
      'MEMBER_APPROVE',
      'member_profiles',
      p_member_id::text,
      format('Approved %s (%s): promoted %s -> %s (family %s)', v_mp.full_name_en, coalesce(v_mp.email, ''), v_mp.member_code, v_final_member_code, coalesce(v_fam_code, ''))
    );

    return jsonb_build_object('ok', true, 'status', 'verified', 'member_code', v_final_member_code, 'family_code', v_fam_code);
  else
    update public.member_profiles
    set status = 'rejected',
        verified_by = v_actor,
        verified_at = now(),
        updated_at = now()
    where id = p_member_id;

    insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
    values (
      v_actor,
      case when private.has_any_role(array['super_admin']::public.app_role[]) then 'super_admin' else 'committee_admin' end,
      'MEMBER_REJECT',
      'member_profiles',
      p_member_id::text,
      format('Rejected member registration %s (%s)', v_mp.full_name_en, coalesce(v_mp.email, v_mp.member_code))
    );

    return jsonb_build_object('ok', true, 'status', 'rejected');
  end if;
end;
$$;

revoke execute on function public.admin_approve_or_reject_member(uuid, text) from public, anon;
grant execute on function public.admin_approve_or_reject_member(uuid, text) to authenticated;

-- Upgrade Link/Join so join_family ALSO promotes REG-XXXXXXXX -> permanent DIR-Mxxxx
create or replace function public.admin_link_registration_to_directory(
  p_reg_member_id uuid,
  p_target_member_id uuid default null,
  p_target_family_id uuid default null,
  p_mode text default 'link_member'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_reg public.member_profiles%rowtype;
  v_target public.member_profiles%rowtype;
  v_old_fam_id uuid;
  v_old_fam_code text;
  v_target_fam_code text;
  v_final_member_code text;
  v_user_id uuid;
  v_actor_role text;
begin
  if not private.is_admin() then
    raise exception 'Access denied: admin role required.';
  end if;

  if p_mode not in ('link_member', 'join_family') then
    raise exception 'Invalid mode: expected link_member or join_family.';
  end if;

  v_actor_role := case
    when private.has_any_role(array['super_admin']::public.app_role[]) then 'super_admin'
    when private.has_any_role(array['main_admin']::public.app_role[]) then 'main_admin'
    else 'committee_admin'
  end;

  select * into v_reg from public.member_profiles where id = p_reg_member_id;
  if not found then
    raise exception 'Registration profile not found.';
  end if;

  if v_reg.member_code like 'DIR-%' then
    raise exception 'This record is already linked to a DIR-* directory entry.';
  end if;

  v_user_id := v_reg.user_id;
  v_old_fam_id := v_reg.family_id;
  if v_old_fam_id is not null then
    select family_code into v_old_fam_code from public.families where id = v_old_fam_id;
  end if;

  if p_mode = 'link_member' then
    if p_target_member_id is null then
      raise exception 'Target DIR member ID is required.';
    end if;

    select * into v_target from public.member_profiles where id = p_target_member_id;
    if not found then
      raise exception 'Target directory member not found.';
    end if;

    if v_target.user_id is not null and v_target.user_id <> coalesce(v_user_id, '00000000-0000-0000-0000-000000000000'::uuid) then
      raise exception 'This DIR member (%) is already linked to another login account.', v_target.member_code;
    end if;

    delete from public.family_members where member_id = p_reg_member_id;
    update public.member_profiles set user_id = null where id = p_reg_member_id;
    delete from public.member_profiles where id = p_reg_member_id;

    update public.member_profiles
    set user_id = coalesce(v_user_id, user_id),
        email = coalesce(nullif(trim(v_reg.email), ''), email),
        dob = coalesce(dob, v_reg.dob),
        gender = coalesce(gender, v_reg.gender),
        father_name = coalesce(nullif(trim(father_name), ''), v_reg.father_name),
        mother_name = coalesce(nullif(trim(mother_name), ''), v_reg.mother_name),
        native_village = coalesce(nullif(trim(native_village), ''), v_reg.native_village),
        gotra_id = coalesce(gotra_id, v_reg.gotra_id),
        mobile_number = coalesce(nullif(trim(mobile_number), ''), v_reg.mobile_number),
        mobile_hash = coalesce(nullif(trim(mobile_hash), ''), v_reg.mobile_hash),
        residential_address = coalesce(nullif(trim(residential_address), ''), v_reg.residential_address),
        status = 'verified',
        verified_by = v_actor,
        verified_at = now(),
        updated_at = now()
    where id = p_target_member_id;

    if v_old_fam_id is not null
       and coalesce(v_old_fam_code, '') like 'REG-%'
       and not exists (select 1 from public.member_profiles where family_id = v_old_fam_id) then
      delete from public.families where id = v_old_fam_id;
    end if;

    if v_user_id is not null then
      update auth.users
      set email_confirmed_at = coalesce(email_confirmed_at, now())
      where id = v_user_id;

      delete from public.user_role_assignments
      where user_id = v_user_id and role_code = 'pending_member';

      if not exists (select 1 from public.user_role_assignments where user_id = v_user_id) then
        insert into public.user_role_assignments (user_id, role_code, assigned_by)
        values (v_user_id, 'verified_member', v_actor);
      end if;

      insert into public.notifications (user_id, category, title_en, title_gu, body_en, body_gu, action_url)
      values (
        v_user_id,
        'system',
        'Directory Profile Linked & Approved',
        'સમાજ ડિરેક્ટરી પ્રોફાઇલ જોડાઈ ગઈ છે',
        format('Your account has been linked to your official directory record (%s).', v_target.member_code),
        format('તમારું ખાતું તમારા અધિકૃત ડિરેક્ટરી રેકોર્ડ (%s) સાથે જોડાઈ ગયું છે.', v_target.member_code),
        '/directory'
      );
    end if;

    insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
    values (
      v_actor,
      v_actor_role,
      'MEMBER_LINK_DIR',
      'member_profiles',
      p_target_member_id::text,
      format('Merged %s (%s) into directory record %s (%s)', v_reg.member_code, coalesce(v_reg.email, v_reg.full_name_en), v_target.member_code, v_target.full_name_en)
    );

    return jsonb_build_object('ok', true, 'mode', 'link_member', 'member_code', v_target.member_code);
  else
    if p_target_family_id is null then
      raise exception 'Target DIR family ID is required.';
    end if;

    select family_code into v_target_fam_code from public.families where id = p_target_family_id;
    if v_target_fam_code is null then
      raise exception 'Target family not found.';
    end if;

    v_final_member_code := case
      when v_reg.member_code like 'DIR-%' then v_reg.member_code
      else private.next_dir_member_code()
    end;

    update public.member_profiles
    set member_code = v_final_member_code,
        family_id = p_target_family_id,
        status = 'verified',
        verified_by = v_actor,
        verified_at = now(),
        updated_at = now()
    where id = p_reg_member_id;

    delete from public.family_members where member_id = p_reg_member_id and family_id <> p_target_family_id;
    insert into public.family_members (family_id, member_id, relation_to_head_en, is_head, sort_order)
    values (p_target_family_id, p_reg_member_id, 'Family Member', false, 2)
    on conflict (family_id, member_id) do nothing;

    if v_old_fam_id is not null
       and v_old_fam_id <> p_target_family_id
       and coalesce(v_old_fam_code, '') like 'REG-%'
       and not exists (select 1 from public.member_profiles where family_id = v_old_fam_id) then
      delete from public.families where id = v_old_fam_id;
    end if;

    if v_user_id is not null then
      update auth.users
      set email_confirmed_at = coalesce(email_confirmed_at, now())
      where id = v_user_id;

      delete from public.user_role_assignments
      where user_id = v_user_id and role_code = 'pending_member';

      if not exists (select 1 from public.user_role_assignments where user_id = v_user_id) then
        insert into public.user_role_assignments (user_id, role_code, assigned_by)
        values (v_user_id, 'verified_member', v_actor);
      end if;

      insert into public.notifications (user_id, category, title_en, title_gu, body_en, body_gu, action_url)
      values (
        v_user_id,
        'family_update',
        'Joined Existing Family Record',
        'તમે તમારા પરિવાર સાથે જોડાઈ ગયા છો',
        format('Your account is verified as %s and linked to family %s.', v_final_member_code, v_target_fam_code),
        format('તમારું ખાતું મંજૂર થયું છે (ID: %s) અને પરિવાર %s સાથે જોડાયું છે.', v_final_member_code, v_target_fam_code),
        '/family'
      );
    end if;

    insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
    values (
      v_actor,
      v_actor_role,
      'MEMBER_JOIN_DIR_FAMILY',
      'families',
      p_target_family_id::text,
      format('Promoted %s -> %s (%s) and joined family %s', v_reg.member_code, v_final_member_code, coalesce(v_reg.email, v_reg.full_name_en), v_target_fam_code)
    );

    return jsonb_build_object('ok', true, 'mode', 'join_family', 'member_code', v_final_member_code, 'family_code', v_target_fam_code);
  end if;
end;
$$;

revoke execute on function public.admin_link_registration_to_directory(uuid, uuid, uuid, text) from public, anon;
grant execute on function public.admin_link_registration_to_directory(uuid, uuid, uuid, text) to authenticated;

-- One-time promotion of any ALREADY-verified REG-* records to permanent DIR-* codes
do $$
declare
  r record;
  v_new_mcode text;
  v_new_fcode text;
begin
  for r in
    select id from public.families
    where family_code like 'REG-%' and verification_status = 'verified'
    order by created_at asc
  loop
    v_new_fcode := private.next_dir_family_code();
    update public.families set family_code = v_new_fcode, updated_at = now() where id = r.id;
  end loop;

  for r in
    select id from public.member_profiles
    where member_code like 'REG-%' and status = 'verified'
    order by created_at asc
  loop
    v_new_mcode := private.next_dir_member_code();
    update public.member_profiles set member_code = v_new_mcode, updated_at = now() where id = r.id;
  end loop;
end $$;

notify pgrst, 'reload schema';
