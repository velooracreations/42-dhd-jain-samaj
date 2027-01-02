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
    'verified_families', (select count(*) from public.families where verification_status = 'verified')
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

-- 6. One-click Admin Approve / Reject Member (auto-confirms email + links family + upgrades role!)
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
    -- Create household family record if not already linked
    v_family_id := v_mp.family_id;
    if v_family_id is null then
      v_fam_code := 'REG-F' || upper(substr(replace(v_mp.id::text, '-', ''), 1, 6));
      insert into public.families (
        family_code, head_name_en, native_village_en, current_city,
        residential_address, family_phone, family_email, verification_status, verified_by, verified_at, visibility_scope
      ) values (
        v_fam_code, v_mp.full_name_en, v_mp.native_village, v_mp.current_city,
        v_mp.residential_address, v_mp.mobile_number, v_mp.email, 'verified', v_actor, now(), 'members_only'
      )
      on conflict (family_code) do update set updated_at = now()
      returning id into v_family_id;
    end if;

    update public.member_profiles
    set status = 'verified',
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
        'Welcome! Your Samaj account is now verified. You can access E-Vastipatrak and all member services.',
        'સ્વાગત છે! તમારું સમાજ ખાતું ચકાસાઈ ગયું છે. હવે તમે ઈ-વસ્તીપત્રક અને તમામ સેવાઓ વાપરી શકો છો.',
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
      format('Approved member %s (%s)', v_mp.full_name_en, coalesce(v_mp.email, v_mp.member_code))
    );

    return jsonb_build_object('ok', true, 'status', 'verified');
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

notify pgrst, 'reload schema';
