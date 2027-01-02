-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — UNAMBIGUOUS ID SCHEME & FAMILY TREE AUTO-LINK
-- Run ONCE in a brand-new Supabase SQL Editor tab (project: gjldldvmhhfjprxfayti)
--
-- New Unambiguous ID Format:
--   - Family ID (shared household)  : FAM-0001, FAM-0002, ...
--   - Male Member ID (verified)     : DIR-M-0001, DIR-M-0002, ...
--   - Female Member ID (verified)   : DIR-F-0001, DIR-F-0002, ...
--   - Gender Not Set (Excel import) : DIR-U-0001, DIR-U-0002, ... (upgrades on gender update!)
--   - Pending Signup (unverified)   : REG-XXXXXXXX (replaced automatically on approval/merge)
--
-- Also adds:
--   - Live Male / Female / Unspecified counts inside admin_get_onboarding_stats()
--   - Automatic DIR-U -> DIR-M / DIR-F code sync trigger when gender is set
--   - Automatic Family Tree edge creation when members join an existing FAM-#### household
-- ==============================================================================

-- 1. Thread-safe sequential ID generators
create or replace function private.next_family_code()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max bigint;
begin
  perform pg_advisory_xact_lock(420010);
  select coalesce(max((regexp_replace(family_code, '^FAM-', ''))::bigint), 0)
    into v_max
  from public.families
  where family_code ~ '^FAM-[0-9]+$';
  return 'FAM-' || lpad((v_max + 1)::text, greatest(4, length((v_max + 1)::text)), '0');
end;
$$;

create or replace function private.next_dir_member_code_by_gender(p_gender text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_prefix text;
  v_lock bigint;
  v_max bigint;
begin
  if lower(trim(coalesce(p_gender, ''))) = 'male' then
    v_prefix := 'DIR-M-';
    v_lock := 420011;
  elsif lower(trim(coalesce(p_gender, ''))) = 'female' then
    v_prefix := 'DIR-F-';
    v_lock := 420012;
  else
    v_prefix := 'DIR-U-';
    v_lock := 420013;
  end if;

  perform pg_advisory_xact_lock(v_lock);
  select coalesce(max((regexp_replace(member_code, '^' || v_prefix, ''))::bigint), 0)
    into v_max
  from public.member_profiles
  where member_code ~ ('^' || v_prefix || '[0-9]+$');

  return v_prefix || lpad((v_max + 1)::text, greatest(4, length((v_max + 1)::text)), '0');
end;
$$;

-- Keep legacy helper names delegating cleanly
create or replace function private.next_dir_family_code()
returns text
language sql
security definer
set search_path = ''
as $$ select private.next_family_code(); $$;

create or replace function private.next_dir_member_code()
returns text
language sql
security definer
set search_path = ''
as $$ select private.next_dir_member_code_by_gender(null); $$;

-- 2. Auto-update verified DIR-* member_code whenever gender is set or changed
create or replace function private.sync_dir_code_on_gender()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'verified'
     and new.gender is distinct from old.gender
     and (new.member_code like 'DIR-%' or new.member_code like 'REG-%') then
    if new.gender = 'male' and new.member_code not like 'DIR-M-%' then
      new.member_code := private.next_dir_member_code_by_gender('male');
    elsif new.gender = 'female' and new.member_code not like 'DIR-F-%' then
      new.member_code := private.next_dir_member_code_by_gender('female');
    elsif (new.gender is null or new.gender = 'other') and new.member_code not like 'DIR-U-%' then
      new.member_code := private.next_dir_member_code_by_gender('other');
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_dir_code_on_gender on public.member_profiles;
create trigger trg_sync_dir_code_on_gender
  before update of gender on public.member_profiles
  for each row execute function private.sync_dir_code_on_gender();

-- 3. One-time safe idempotent migration of existing live IDs
--    (DIR-F0001 -> FAM-0001, DIR-M0001 -> DIR-U-0001 / DIR-M-xxxx / DIR-F-xxxx)
do $$
declare
  r record;
  v_new_code text;
begin
  -- Temporarily disable gender sync trigger during batch re-key
  alter table public.member_profiles disable trigger trg_sync_dir_code_on_gender;

  -- A) Families: DIR-F#### -> FAM-#### (preserves exact household number!)
  for r in
    select id, family_code
    from public.families
    where family_code ~ '^DIR-F[0-9]+$'
    order by (regexp_replace(family_code, '^DIR-F', ''))::bigint asc
  loop
    v_new_code := 'FAM-' || regexp_replace(r.family_code, '^DIR-F', '');
    if not exists (select 1 from public.families where family_code = v_new_code) then
      update public.families set family_code = v_new_code, updated_at = now() where id = r.id;
    else
      update public.families set family_code = private.next_family_code(), updated_at = now() where id = r.id;
    end if;
  end loop;

  -- Verified REG-F* families -> next sequential FAM-####
  for r in
    select id from public.families
    where family_code like 'REG-%' and verification_status = 'verified'
    order by created_at asc
  loop
    update public.families set family_code = private.next_family_code(), updated_at = now() where id = r.id;
  end loop;

  -- B) Members without gender yet: legacy DIR-M#### -> DIR-U-#### (preserves exact order!)
  for r in
    select id, member_code
    from public.member_profiles
    where member_code ~ '^DIR-M[0-9]+$'
      and (gender is null or gender = 'other')
    order by (regexp_replace(member_code, '^DIR-M', ''))::bigint asc
  loop
    v_new_code := 'DIR-U-' || regexp_replace(r.member_code, '^DIR-M', '');
    if not exists (select 1 from public.member_profiles where member_code = v_new_code) then
      update public.member_profiles set member_code = v_new_code, updated_at = now() where id = r.id;
    else
      update public.member_profiles set member_code = private.next_dir_member_code_by_gender('other'), updated_at = now() where id = r.id;
    end if;
  end loop;

  -- C) Members with known male/female gender (legacy DIR-M#### or verified REG-*)
  for r in
    select id, gender
    from public.member_profiles
    where gender in ('male', 'female')
      and (member_code ~ '^DIR-M[0-9]+$' or (member_code like 'REG-%' and status = 'verified'))
    order by created_at asc
  loop
    update public.member_profiles
    set member_code = private.next_dir_member_code_by_gender(r.gender),
        updated_at = now()
    where id = r.id;
  end loop;

  -- D) Any remaining verified REG-* without gender -> DIR-U-####
  for r in
    select id from public.member_profiles
    where member_code like 'REG-%' and status = 'verified'
    order by created_at asc
  loop
    update public.member_profiles
    set member_code = private.next_dir_member_code_by_gender(null),
        updated_at = now()
    where id = r.id;
  end loop;

  alter table public.member_profiles enable trigger trg_sync_dir_code_on_gender;
end $$;

-- 4. Helper: auto-create Family Tree relationship edge when member joins a FAM-#### household
create or replace function private.auto_link_family_tree_edge(
  p_family_id uuid,
  p_new_member_id uuid,
  p_relation text,
  p_actor uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_head_id uuid;
  v_rel text := lower(trim(coalesce(p_relation, '')));
begin
  if p_family_id is null or p_new_member_id is null then
    return;
  end if;

  -- Locate household head (or earliest member inside this family)
  select fm.member_id into v_head_id
  from public.family_members fm
  where fm.family_id = p_family_id
    and fm.member_id <> p_new_member_id
  order by fm.is_head desc, fm.sort_order asc, fm.joined_at asc
  limit 1;

  if v_head_id is null then
    select mp.id into v_head_id
    from public.member_profiles mp
    where mp.family_id = p_family_id
      and mp.id <> p_new_member_id
    order by mp.created_at asc
    limit 1;
  end if;

  if v_head_id is null or v_head_id = p_new_member_id then
    return;
  end if;

  if v_rel in ('spouse', 'wife', 'husband') then
    insert into public.family_relationships (person_a_id, person_b_id, relation, approval_status, created_by, approved_by)
    values (v_head_id, p_new_member_id, 'spouse', 'approved', p_actor, p_actor)
    on conflict (person_a_id, person_b_id, relation) do nothing;
  elsif v_rel in ('son', 'daughter', 'child') then
    insert into public.family_relationships (person_a_id, person_b_id, relation, approval_status, created_by, approved_by)
    values (v_head_id, p_new_member_id, 'parent_child', 'approved', p_actor, p_actor)
    on conflict (person_a_id, person_b_id, relation) do nothing;
  elsif v_rel in ('father', 'mother', 'parent') then
    insert into public.family_relationships (person_a_id, person_b_id, relation, approval_status, created_by, approved_by)
    values (p_new_member_id, v_head_id, 'parent_child', 'approved', p_actor, p_actor)
    on conflict (person_a_id, person_b_id, relation) do nothing;
  end if;
exception when others then
  -- Never fail approval if edge already exists in reverse orientation
  return;
end;
$$;

-- 5. Upgrade admin_get_onboarding_stats() with live Male / Female / Unspecified counts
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
    'male_members', (select count(*) from public.member_profiles where status = 'verified' and gender = 'male'),
    'female_members', (select count(*) from public.member_profiles where status = 'verified' and gender = 'female'),
    'gender_unspecified_members', (select count(*) from public.member_profiles where status = 'verified' and (gender is null or gender = 'other')),
    'dir_linked_users', (select count(*) from public.member_profiles where user_id is not null and member_code like 'DIR-%'),
    'reg_only_users', (select count(*) from public.member_profiles where user_id is not null and member_code like 'REG-%')
  );
end;
$$;

revoke execute on function public.admin_get_onboarding_stats() from public, anon;
grant execute on function public.admin_get_onboarding_stats() to authenticated;

-- 6. Upgrade admin_approve_or_reject_member() -> FAM-#### & DIR-M-/DIR-F-/DIR-U-#### + auto tree edge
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
  v_relation text := 'Family Member';
  v_is_head boolean := false;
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
    -- Read optional relation_to_head captured during /register
    if v_mp.user_id is not null then
      select coalesce(nullif(trim(raw_user_meta_data->>'relation_to_head'), ''), 'Family Member')
        into v_relation
      from auth.users
      where id = v_mp.user_id;
    end if;

    v_final_member_code := case
      when v_mp.member_code ~ '^DIR-[MFU]-[0-9]+$' then v_mp.member_code
      else private.next_dir_member_code_by_gender(v_mp.gender)
    end;

    v_family_id := v_mp.family_id;
    if v_family_id is null then
      v_fam_code := private.next_family_code();
      v_is_head := true;
      v_relation := 'Head';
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
        v_fam_code := private.next_family_code();
        v_is_head := true;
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
    values (v_family_id, p_member_id, v_relation, v_is_head, case when v_is_head then 1 else 2 end)
    on conflict (family_id, member_id) do update set relation_to_head_en = excluded.relation_to_head_en;

    -- Auto-link Family Tree edge when joining an existing FAM-#### household
    if not v_is_head then
      perform private.auto_link_family_tree_edge(v_family_id, p_member_id, v_relation, v_actor);
    end if;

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
        format('Welcome! Your Member ID is %s and Family ID is %s.', v_final_member_code, v_fam_code),
        format('સ્વાગત છે! તમારો સભ્ય ID: %s અને પરિવાર ID: %s.', v_final_member_code, v_fam_code),
        '/family'
      );
    end if;

    insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
    values (
      v_actor,
      case when private.has_any_role(array['super_admin']::public.app_role[]) then 'super_admin' else 'committee_admin' end,
      'MEMBER_APPROVE',
      'member_profiles',
      p_member_id::text,
      format('Approved %s: %s -> %s (family %s)', v_mp.full_name_en, v_mp.member_code, v_final_member_code, coalesce(v_fam_code, ''))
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

-- 7. Upgrade admin_link_registration_to_directory() with optional p_relation & gender DIR IDs + auto tree edge
drop function if exists public.admin_link_registration_to_directory(uuid, uuid, uuid, text);
create or replace function public.admin_link_registration_to_directory(
  p_reg_member_id uuid,
  p_target_member_id uuid default null,
  p_target_family_id uuid default null,
  p_mode text default 'link_member',
  p_relation text default 'Family Member'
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

    -- Updating gender triggers trg_sync_dir_code_on_gender to promote DIR-U- -> DIR-M-/DIR-F- automatically!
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
    where id = p_target_member_id
    returning member_code into v_final_member_code;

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
        format('Your account has been linked to your official Member ID (%s).', v_final_member_code),
        format('તમારું ખાતું તમારા અધિકૃત સભ્ય ID (%s) સાથે જોડાઈ ગયું છે.', v_final_member_code),
        '/family'
      );
    end if;

    insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
    values (
      v_actor,
      v_actor_role,
      'MEMBER_LINK_DIR',
      'member_profiles',
      p_target_member_id::text,
      format('Merged %s into %s (%s)', v_reg.member_code, v_final_member_code, v_target.full_name_en)
    );

    return jsonb_build_object('ok', true, 'mode', 'link_member', 'member_code', v_final_member_code);
  else
    if p_target_family_id is null then
      raise exception 'Target family ID is required.';
    end if;

    select family_code into v_target_fam_code from public.families where id = p_target_family_id;
    if v_target_fam_code is null then
      raise exception 'Target family not found.';
    end if;

    v_final_member_code := private.next_dir_member_code_by_gender(v_reg.gender);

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
    values (p_target_family_id, p_reg_member_id, coalesce(nullif(trim(p_relation), ''), 'Family Member'), false, 2)
    on conflict (family_id, member_id) do update set relation_to_head_en = excluded.relation_to_head_en;

    -- Auto-link Family Tree edge immediately!
    perform private.auto_link_family_tree_edge(p_target_family_id, p_reg_member_id, p_relation, v_actor);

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
        format('Verified as %s and linked to family %s (%s).', v_final_member_code, v_target_fam_code, coalesce(p_relation, 'Member')),
        format('મંજૂર ID: %s · પરિવાર %s સાથે જોડાયા (%s).', v_final_member_code, v_target_fam_code, coalesce(p_relation, 'સભ્ય')),
        '/family-tree'
      );
    end if;

    insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
    values (
      v_actor,
      v_actor_role,
      'MEMBER_JOIN_DIR_FAMILY',
      'families',
      p_target_family_id::text,
      format('Promoted %s -> %s and joined family %s as %s', v_reg.member_code, v_final_member_code, v_target_fam_code, coalesce(p_relation, 'Family Member'))
    );

    return jsonb_build_object('ok', true, 'mode', 'join_family', 'member_code', v_final_member_code, 'family_code', v_target_fam_code);
  end if;
end;
$$;

revoke execute on function public.admin_link_registration_to_directory(uuid, uuid, uuid, text, text) from public, anon;
grant execute on function public.admin_link_registration_to_directory(uuid, uuid, uuid, text, text) to authenticated;

notify pgrst, 'reload schema';
