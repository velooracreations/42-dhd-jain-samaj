-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — STANDARD AUTOMATED REGISTRATION & APPROVAL PIPELINE
-- Run ONCE in Supabase SQL Editor for project: gjldldvmhhfjprxfayti
--
-- After running this once, NO admin ever needs to run SQL for new members again:
--   1. New signup on /register -> auto-creates public.users, pending_member role,
--      pending member_profiles row (with full form details), and admin notification.
--   2. Admin clicks "Approve" in /admin -> auto-verifies profile, auto-confirms email,
--      auto-creates/links family record, upgrades role to verified_member, logs audit.
--   3. Live stats & filterable Pending / Approved / Rejected lists power /admin.
-- ==============================================================================

-- 1. Upgrade signup trigger to create full pending member profile + role + admin alerts
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_name text := nullif(trim(coalesce(v_meta->>'full_name', '')), '');
  v_mobile text := nullif(trim(coalesce(v_meta->>'mobile', '')), '');
  v_digits text;
  v_mobile_hash text;
  v_dob date;
  v_gender text;
  v_gotra_id uuid;
  v_family_id uuid;
  v_fcode text := upper(trim(coalesce(v_meta->>'family_code', '')));
  v_mem_code text;
begin
  if v_name is null then
    v_name := split_part(coalesce(new.email, 'Member'), '@', 1);
  end if;

  -- Upsert public.users
  insert into public.users (id, email, phone, is_active)
  values (new.id, new.email, coalesce(new.phone, v_mobile), true)
  on conflict (id) do update set
    email = coalesce(excluded.email, public.users.email),
    updated_at = now();

  -- Assign pending_member role if user has no role yet
  if not exists (select 1 from public.user_role_assignments where user_id = new.id) then
    insert into public.user_role_assignments (user_id, role_code)
    values (new.id, 'pending_member');
  end if;

  -- Resolve optional existing family code & gotra
  if v_fcode <> '' then
    select id into v_family_id from public.families where upper(trim(family_code)) = v_fcode limit 1;
  end if;
  if nullif(trim(coalesce(v_meta->>'gotra', '')), '') is not null then
    select id into v_gotra_id
    from public.gotra_records
    where lower(trim(name_en)) = lower(trim(v_meta->>'gotra'))
    limit 1;
  end if;

  -- Parse safe optional DOB & gender
  begin
    if nullif(trim(coalesce(v_meta->>'dob', '')), '') is not null then
      v_dob := (v_meta->>'dob')::date;
    end if;
  exception when others then
    v_dob := null;
  end;

  v_gender := lower(trim(coalesce(v_meta->>'gender', '')));
  if v_gender not in ('male', 'female', 'other') then
    v_gender := null;
  end if;

  v_digits := regexp_replace(coalesce(v_mobile, ''), '\D', '', 'g');
  if length(v_digits) >= 7 then
    begin
      v_mobile_hash := encode(extensions.digest(v_digits, 'sha256'), 'hex');
    exception when others then
      v_mobile_hash := null;
    end;
  end if;

  v_mem_code := 'REG-' || upper(substr(replace(new.id::text, '-', ''), 1, 8));

  -- Create pending member_profiles record so it immediately appears in Admin Approvals
  if not exists (select 1 from public.member_profiles where user_id = new.id) then
    insert into public.member_profiles (
      user_id, member_code, family_id, full_name_en, gender, dob,
      father_name, mother_name, native_village, current_city, gotra_id,
      mobile_number, mobile_hash, email, residential_address,
      is_minor, guardian_consent_verified, privacy_settings, status
    ) values (
      new.id, v_mem_code, v_family_id, v_name, v_gender, v_dob,
      nullif(trim(coalesce(v_meta->>'father_name', '')), ''),
      nullif(trim(coalesce(v_meta->>'mother_name', '')), ''),
      nullif(trim(coalesce(v_meta->>'native_village', '')), ''),
      nullif(trim(coalesce(v_meta->>'current_city', '')), ''),
      v_gotra_id,
      v_mobile, v_mobile_hash, new.email,
      nullif(trim(coalesce(v_meta->>'address', '')), ''),
      coalesce((v_meta->>'is_minor')::boolean, false),
      coalesce((v_meta->>'guardian_consent')::boolean, false),
      '{"phone":"private","email":"members_only","address":"members_only","photo":"members_only","blood_group":"members_only"}'::jsonb,
      'pending'
    )
    on conflict (member_code) do nothing;
  end if;

  -- Notify all admins in-portal about the new pending registration
  insert into public.notifications (user_id, category, title_en, title_gu, body_en, body_gu, action_url)
  select distinct ura.user_id,
    'family_update',
    'New Member Registration Pending',
    'નવી સભ્ય નોંધણી મંજૂરી બાકી છે',
    format('%s (%s) registered and awaits verification.', v_name, coalesce(new.email, 'no email')),
    format('%s (%s) ની નોંધણી ચકાસણી માટે બાકી છે.', v_name, coalesce(new.email, '')),
    '/admin'
  from public.user_role_assignments ura
  where ura.role_code in ('super_admin', 'main_admin', 'committee_admin')
    and ura.user_id <> new.id;

  return new;
exception when others then
  -- Never block auth signup if an optional metadata field is malformed
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

-- 2. One-time backfill for any existing auth.users missing public.users / member_profiles
insert into public.users (id, email, is_active)
select au.id, au.email, true
from auth.users au
where not exists (select 1 from public.users u where u.id = au.id)
on conflict (id) do nothing;

insert into public.member_profiles (user_id, member_code, full_name_en, email, status)
select
  au.id,
  'REG-' || upper(substr(replace(au.id::text, '-', ''), 1, 8)),
  coalesce(nullif(trim(au.raw_user_meta_data->>'full_name'), ''), split_part(coalesce(au.email, 'Member'), '@', 1)),
  au.email,
  case when exists (
    select 1 from public.user_role_assignments ura
    where ura.user_id = au.id and ura.role_code in ('super_admin', 'main_admin', 'committee_admin', 'verified_member')
  ) then 'verified'::public.member_status else 'pending'::public.member_status end
from auth.users au
where not exists (select 1 from public.member_profiles mp where mp.user_id = au.id)
on conflict (member_code) do nothing;

-- 3. Live onboarding statistics RPC (admin only)
create or replace function public.admin_get_onboarding_stats()
returns jsonb
language plpgsql
security definer
stable
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Access denied: admin role required.';
  end if;

  return jsonb_build_object(
    'total_portal_users', (select count(*) from auth.users),
    'approved_portal_users', (select count(*) from public.member_profiles where user_id is not null and status = 'verified'),
    'pending_approvals', (select count(*) from public.member_profiles where status = 'pending'),
    'rejected_members', (select count(*) from public.member_profiles where status = 'rejected'),
    'email_unconfirmed_users', (select count(*) from auth.users where email_confirmed_at is null),
    'verified_directory_members', (select count(*) from public.member_profiles where status = 'verified'),
    'verified_families', (select count(*) from public.families where verification_status = 'verified'),
    'dir_linked_users', (select count(*) from public.member_profiles where user_id is not null and member_code like 'DIR-%'),
    'reg_only_users', (select count(*) from public.member_profiles where user_id is not null and member_code like 'REG-%')
  );
end;
$$;

revoke execute on function public.admin_get_onboarding_stats() from public, anon;
grant execute on function public.admin_get_onboarding_stats() to authenticated;

-- 4. Full live portal registration list (Pending / Approved / Rejected) for Admin UI
create or replace function public.admin_list_member_registrations()
returns table (
  member_id uuid,
  user_id uuid,
  member_code text,
  family_code text,
  full_name_en text,
  email text,
  mobile_number text,
  native_village text,
  current_city text,
  father_name text,
  status text,
  role_code text,
  email_confirmed boolean,
  created_at timestamptz
)
language plpgsql
security definer
stable
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Access denied: admin role required.';
  end if;

  return query
  select
    mp.id as member_id,
    mp.user_id,
    mp.member_code,
    coalesce(f.family_code, '') as family_code,
    mp.full_name_en,
    coalesce(mp.email, au.email, '') as email,
    coalesce(mp.mobile_number, '') as mobile_number,
    coalesce(mp.native_village, '') as native_village,
    coalesce(mp.current_city, '') as current_city,
    coalesce(mp.father_name, '') as father_name,
    mp.status::text as status,
    coalesce(
      (
        select ura.role_code::text
        from public.user_role_assignments ura
        join public.admin_roles ar on ar.code = ura.role_code
        where ura.user_id = mp.user_id
        order by ar.hierarchy_rank desc
        limit 1
      ),
      'pending_member'
    ) as role_code,
    (au.email_confirmed_at is not null) as email_confirmed,
    mp.created_at
  from public.member_profiles mp
  left join public.families f on f.id = mp.family_id
  left join auth.users au on au.id = mp.user_id
  where mp.user_id is not null or mp.status in ('pending', 'rejected')
  order by
    case mp.status when 'pending' then 0 when 'verified' then 1 else 2 end,
    mp.created_at desc;
end;
$$;

revoke execute on function public.admin_list_member_registrations() from public, anon;
grant execute on function public.admin_list_member_registrations() to authenticated;

-- 5. One-click Admin Email Confirmation (no more SQL Editor!)
create or replace function public.admin_confirm_user_email(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
begin
  if not private.is_super_or_main_admin() then
    raise exception 'Access denied: only super_admin or main_admin can confirm emails.';
  end if;

  update auth.users
  set email_confirmed_at = coalesce(email_confirmed_at, now())
  where id = p_user_id
  returning email into v_email;

  if v_email is null then
    raise exception 'User not found.';
  end if;

  insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
  values (
    (select auth.uid()),
    case when private.has_any_role(array['super_admin']::public.app_role[]) then 'super_admin' else 'main_admin' end,
    'EMAIL_CONFIRM',
    'auth.users',
    p_user_id::text,
    format('Admin manually confirmed email for %s', v_email)
  );

  return jsonb_build_object('ok', true, 'email', v_email);
end;
$$;

revoke execute on function public.admin_confirm_user_email(uuid) from public, anon;
grant execute on function public.admin_confirm_user_email(uuid) to authenticated;

-- 5b. Thread-safe sequential DIR-Mxxxx / DIR-Fxxxx code generators (advisory-locked)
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

-- 6. One-click Admin Approve / Reject Member (auto-promotes REG-* -> DIR-Mxxxx / DIR-Fxxxx!)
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
    -- Promote temporary REG-XXXXXXXX member code to permanent sequential DIR-Mxxxx
    v_final_member_code := case
      when v_mp.member_code like 'DIR-%' then v_mp.member_code
      else private.next_dir_member_code()
    end;

    -- Create permanent DIR-Fxxxx household if not linked, or upgrade existing REG-F* family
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
      -- Auto-confirm email so the approved member can immediately sign in!
      update auth.users
      set email_confirmed_at = coalesce(email_confirmed_at, now())
      where id = v_mp.user_id;

      -- Upgrade pending_member -> verified_member without touching higher roles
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

-- 7. One-click Admin Delete Portal Registration (removes trial/duplicate auth user + profile + empty REG family)
create or replace function public.admin_delete_portal_registration(p_member_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_mp public.member_profiles%rowtype;
  v_fam_code text;
  v_is_super_target boolean := false;
  v_remaining_members integer := 0;
begin
  if not private.is_super_or_main_admin() then
    raise exception 'Access denied: only super_admin or main_admin can delete portal registrations.';
  end if;

  select * into v_mp from public.member_profiles where id = p_member_id;
  if not found then
    raise exception 'Member profile not found.';
  end if;

  if v_mp.user_id is not null and v_mp.user_id = v_actor then
    raise exception 'Self-delete prevented: you cannot delete your own admin account.';
  end if;

  if v_mp.user_id is not null then
    select exists (
      select 1 from public.user_role_assignments
      where user_id = v_mp.user_id and role_code = 'super_admin'
    ) into v_is_super_target;
    if v_is_super_target then
      raise exception 'Protected account: super_admin accounts cannot be deleted from the portal.';
    end if;
  end if;

  -- Clean family link & check if auto-created REG-* household will become empty
  if v_mp.family_id is not null then
    select family_code into v_fam_code from public.families where id = v_mp.family_id;
    delete from public.family_members where member_id = p_member_id;
    select count(*) into v_remaining_members from public.member_profiles where family_id = v_mp.family_id and id <> p_member_id;
  end if;

  -- Remove profile row
  delete from public.member_profiles where id = p_member_id;

  -- Delete empty auto-generated REG-* family record only (never delete DIR-* households blindly unless empty)
  if v_mp.family_id is not null and v_remaining_members = 0 and coalesce(v_fam_code, '') like 'REG-%' then
    delete from public.families where id = v_mp.family_id;
  end if;

  -- Remove auth user (cascades public.users, user_role_assignments, notifications, consents)
  if v_mp.user_id is not null then
    delete from auth.users where id = v_mp.user_id;
  end if;

  insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
  values (
    v_actor,
    case when private.has_any_role(array['super_admin']::public.app_role[]) then 'super_admin' else 'main_admin' end,
    'USER_DELETE',
    'member_profiles',
    p_member_id::text,
    format('Permanently deleted portal registration %s (%s)', v_mp.full_name_en, coalesce(v_mp.email, v_mp.member_code))
  );

  return jsonb_build_object('ok', true, 'deleted_email', coalesce(v_mp.email, ''));
end;
$$;

revoke execute on function public.admin_delete_portal_registration(uuid) from public, anon;
grant execute on function public.admin_delete_portal_registration(uuid) to authenticated;

-- 8. Admin-only: find matching Excel Directory (DIR-*) records for a REG-* portal registration
create or replace function public.admin_find_directory_matches(
  p_member_id uuid,
  p_search text default null
)
returns table (
  target_member_id uuid,
  member_code text,
  family_id uuid,
  family_code text,
  full_name_en text,
  mobile_number text,
  current_city text,
  native_village text,
  already_linked boolean,
  match_score integer,
  match_reason text
)
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  v_reg public.member_profiles%rowtype;
  v_reg_fcode text := '';
  v_reg_last10 text := '';
  v_reg_name text := '';
  v_q text := lower(trim(coalesce(p_search, '')));
begin
  if not private.is_admin() then
    raise exception 'Access denied: admin role required.';
  end if;

  select * into v_reg from public.member_profiles where id = p_member_id;
  if not found then
    return;
  end if;

  if v_reg.family_id is not null then
    select upper(trim(f.family_code)) into v_reg_fcode from public.families f where f.id = v_reg.family_id;
  end if;

  v_reg_last10 := right(regexp_replace(coalesce(v_reg.mobile_number, ''), '\D', '', 'g'), 10);
  v_reg_name := lower(trim(coalesce(v_reg.full_name_en, '')));

  if v_q <> '' then
    return query
    select
      mp.id,
      mp.member_code,
      mp.family_id,
      coalesce(f.family_code, '') as family_code,
      mp.full_name_en,
      coalesce(mp.mobile_number, '') as mobile_number,
      coalesce(mp.current_city, '') as current_city,
      coalesce(mp.native_village, '') as native_village,
      (mp.user_id is not null) as already_linked,
      case
        when lower(mp.member_code) = v_q or lower(coalesce(f.family_code, '')) = v_q then 100
        when length(regexp_replace(v_q, '\D', '', 'g')) >= 6
             and regexp_replace(coalesce(mp.mobile_number, ''), '\D', '', 'g') like '%' || regexp_replace(v_q, '\D', '', 'g') || '%' then 95
        when lower(mp.full_name_en) like v_q || '%' then 85
        else 70
      end as match_score,
      'Manual Search'::text as match_reason
    from public.member_profiles mp
    left join public.families f on f.id = mp.family_id
    where mp.member_code like 'DIR-%'
      and mp.id <> p_member_id
      and (
        lower(mp.full_name_en) like '%' || v_q || '%'
        or lower(mp.member_code) like '%' || v_q || '%'
        or lower(coalesce(f.family_code, '')) like '%' || v_q || '%'
        or lower(coalesce(mp.current_city, '')) like '%' || v_q || '%'
        or (length(regexp_replace(v_q, '\D', '', 'g')) >= 4
            and regexp_replace(coalesce(mp.mobile_number, ''), '\D', '', 'g') like '%' || regexp_replace(v_q, '\D', '', 'g') || '%')
      )
    order by match_score desc, mp.full_name_en asc
    limit 12;
    return;
  end if;

  return query
  select *
  from (
    select
      mp.id as target_member_id,
      mp.member_code,
      mp.family_id,
      coalesce(f.family_code, '') as family_code,
      mp.full_name_en,
      coalesce(mp.mobile_number, '') as mobile_number,
      coalesce(mp.current_city, '') as current_city,
      coalesce(mp.native_village, '') as native_village,
      (mp.user_id is not null) as already_linked,
      case
        when v_reg_last10 <> '' and length(v_reg_last10) = 10
             and right(regexp_replace(coalesce(mp.mobile_number, ''), '\D', '', 'g'), 10) = v_reg_last10
             and lower(trim(mp.full_name_en)) = v_reg_name then 100
        when v_reg_last10 <> '' and length(v_reg_last10) = 10
             and right(regexp_replace(coalesce(mp.mobile_number, ''), '\D', '', 'g'), 10) = v_reg_last10 then 95
        when v_reg_fcode <> '' and upper(trim(coalesce(f.family_code, ''))) = v_reg_fcode then 90
        when v_reg_name <> '' and lower(trim(mp.full_name_en)) = v_reg_name then 85
        when v_reg_name <> '' and length(v_reg_name) >= 4
             and (lower(mp.full_name_en) like '%' || v_reg_name || '%'
                  or lower(mp.full_name_en) like '%' || split_part(v_reg_name, ' ', 1) || '%') then 65
        else 0
      end as match_score,
      case
        when v_reg_last10 <> '' and length(v_reg_last10) = 10
             and right(regexp_replace(coalesce(mp.mobile_number, ''), '\D', '', 'g'), 10) = v_reg_last10
             and lower(trim(mp.full_name_en)) = v_reg_name then 'Exact Name + Mobile'
        when v_reg_last10 <> '' and length(v_reg_last10) = 10
             and right(regexp_replace(coalesce(mp.mobile_number, ''), '\D', '', 'g'), 10) = v_reg_last10 then 'Same Mobile'
        when v_reg_fcode <> '' and upper(trim(coalesce(f.family_code, ''))) = v_reg_fcode then 'Same Family ID'
        when v_reg_name <> '' and lower(trim(mp.full_name_en)) = v_reg_name then 'Exact Name'
        else 'Similar Name'
      end as match_reason
    from public.member_profiles mp
    left join public.families f on f.id = mp.family_id
    where mp.member_code like 'DIR-%'
      and mp.id <> p_member_id
  ) scored
  where scored.match_score > 0
  order by scored.match_score desc, scored.full_name_en asc
  limit 10;
end;
$$;

revoke execute on function public.admin_find_directory_matches(uuid, text) from public, anon;
grant execute on function public.admin_find_directory_matches(uuid, text) to authenticated;

-- 9. Admin-only: link a REG-* registration into an existing DIR-Mxxxx member OR join a DIR-Fxxxx family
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

    -- Free unique user_id on the temporary REG-* row before moving it onto DIR-Mxxxx
    delete from public.family_members where member_id = p_reg_member_id;
    update public.member_profiles set user_id = null where id = p_reg_member_id;
    delete from public.member_profiles where id = p_reg_member_id;

    -- Attach login + email + fill only blank fields on the permanent DIR-Mxxxx record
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

    -- Clean up empty temporary REG-* family record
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
    -- join_family: keep this person's own profile & attach them to existing DIR-Fxxxx household
    if p_target_family_id is null then
      raise exception 'Target DIR family ID is required.';
    end if;

    select family_code into v_target_fam_code from public.families where id = p_target_family_id;
    if v_target_fam_code is null then
      raise exception 'Target family not found.';
    end if;

    -- Promote REG-XXXXXXXX -> permanent sequential DIR-Mxxxx when joining a household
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

-- 10. One-time upgrade: promote any ALREADY-verified REG-* members & families to permanent DIR-* codes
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
