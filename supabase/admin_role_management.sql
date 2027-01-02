-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — SECURE ADMIN ROLE MANAGEMENT RPCs
-- Run once in Supabase SQL Editor for project: gjldldvmhhfjprxfayti
--
-- Rules enforced server-side (cannot be bypassed from frontend):
--   1. Only super_admin and main_admin can list portal users or assign roles.
--   2. ONLY super_admin can grant or modify the super_admin role.
--   3. Admins cannot demote themselves (prevents accidental lockout).
--   4. Every role change is recorded inside public.audit_logs.
-- ==============================================================================

-- 1. List registered portal users + current highest role (super_admin / main_admin only)
create or replace function public.admin_list_portal_users()
returns table (
  user_id uuid,
  email text,
  full_name text,
  member_code text,
  role_code public.app_role,
  member_status text,
  is_active boolean,
  created_at timestamptz
)
language plpgsql
security definer
stable
set search_path = ''
as $$
begin
  if not private.is_super_or_main_admin() then
    raise exception 'Access denied: only super_admin or main_admin can list portal users.';
  end if;

  return query
  select
    u.id as user_id,
    coalesce(u.email, '') as email,
    coalesce(mp.full_name_en, split_part(coalesce(u.email, 'User'), '@', 1)) as full_name,
    coalesce(mp.member_code, '') as member_code,
    coalesce(
      (
        select ura.role_code
        from public.user_role_assignments ura
        join public.admin_roles ar on ar.code = ura.role_code
        where ura.user_id = u.id
        order by ar.hierarchy_rank desc
        limit 1
      ),
      'pending_member'::public.app_role
    ) as role_code,
    coalesce(mp.status::text, 'unlinked') as member_status,
    u.is_active,
    u.created_at
  from public.users u
  left join public.member_profiles mp on mp.user_id = u.id
  order by u.created_at desc;
end;
$$;

revoke execute on function public.admin_list_portal_users() from public, anon;
grant execute on function public.admin_list_portal_users() to authenticated;

-- 2. Safely assign/update a portal user's role with escalation & self-lockout protection
create or replace function public.admin_set_user_role(
  p_target_user_id uuid,
  p_role_code public.app_role
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid := (select auth.uid());
  v_actor_is_super boolean;
  v_target_is_super boolean;
  v_target_email text;
begin
  if not private.is_super_or_main_admin() then
    raise exception 'Access denied: only super_admin or main_admin can assign roles.';
  end if;

  v_actor_is_super := private.has_any_role(array['super_admin']::public.app_role[]);

  select exists (
    select 1 from public.user_role_assignments
    where user_id = p_target_user_id and role_code = 'super_admin'
  ) into v_target_is_super;

  if (p_role_code = 'super_admin' or v_target_is_super) and not v_actor_is_super then
    raise exception 'Access denied: only a super_admin can grant or modify super_admin rights.';
  end if;

  if p_target_user_id = v_actor_id and p_role_code not in ('super_admin', 'main_admin') then
    raise exception 'Self-lockout prevented: you cannot remove your own admin access.';
  end if;

  select email into v_target_email from public.users where id = p_target_user_id;
  if v_target_email is null then
    raise exception 'Target portal user not found.';
  end if;

  -- Replace global role assignment atomically
  delete from public.user_role_assignments
  where user_id = p_target_user_id
    and zone_id is null
    and family_id is null;

  insert into public.user_role_assignments (user_id, role_code, assigned_by)
  values (p_target_user_id, p_role_code, v_actor_id);

  -- Auto-verify linked member profile and confirm email when granting member/admin rights
  if p_role_code in ('super_admin', 'main_admin', 'committee_admin', 'content_editor', 'family_rep', 'matrimonial_member', 'verified_member') then
    update public.member_profiles
    set status = 'verified', verified_by = v_actor_id, verified_at = now()
    where user_id = p_target_user_id and status = 'pending';

    update auth.users
    set email_confirmed_at = coalesce(email_confirmed_at, now())
    where id = p_target_user_id;
  end if;

  -- Record immutable audit log
  insert into public.audit_logs (actor_user_id, actor_role, action, target_table, target_id, summary)
  values (
    v_actor_id,
    case when v_actor_is_super then 'super_admin'::public.app_role else 'main_admin'::public.app_role end,
    'ROLE_ASSIGN',
    'user_role_assignments',
    p_target_user_id::text,
    format('Assigned role %s to %s', p_role_code::text, v_target_email)
  );

  return jsonb_build_object('ok', true, 'user_id', p_target_user_id, 'role_code', p_role_code);
end;
$$;

revoke execute on function public.admin_set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.admin_set_user_role(uuid, public.app_role) to authenticated;

notify pgrst, 'reload schema';
