-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — HARDENED ROW LEVEL SECURITY (RLS) & STORAGE v1.1
-- Fixes applied from Brutal Security Audit:
--   1. Proper GRANT USAGE ON SCHEMA private + EXECUTE on RLS helper functions
--   2. Zero self-approval / privilege escalation via split policies + guard triggers
--   3. Public view hides bank_details_encrypted from anon/authenticated
--   4. Privacy-masked directory RPC respects per-member privacy_settings JSONB
--   5. Split matrimonial_interests policies enforce strict mutual consent
--   6. Full policy coverage across ALL 39 tables + owner/admin storage.objects
--   7. auth.users signup trigger inserts into public.users automatically
-- ==============================================================================

-- Allow caller roles to evaluate RLS policies that call private.* helpers
-- (Keep `private` OUT of Supabase PostgREST Exposed Schemas!)
grant usage on schema private to anon, authenticated;

-- Authorization Helper Functions
create or replace function private.has_any_role(roles public.app_role[])
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_role_assignments ura
    where ura.user_id = (select auth.uid())
      and ura.role_code = any(roles)
  );
$$;

create or replace function private.is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select private.has_any_role(array['super_admin','main_admin','committee_admin']::public.app_role[]);
$$;

create or replace function private.is_super_or_main_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select private.has_any_role(array['super_admin','main_admin']::public.app_role[]);
$$;

create or replace function private.is_verified_member()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.member_profiles mp
    where mp.user_id = (select auth.uid())
      and mp.status = 'verified'
  ) or private.is_admin();
$$;

create or replace function private.is_family_rep(target_family_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_role_assignments ura
    where ura.user_id = (select auth.uid())
      and ura.role_code = 'family_rep'
      and ura.family_id = target_family_id
  ) or private.is_admin();
$$;

create or replace function private.is_matrimonial_eligible()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select private.has_any_role(array['matrimonial_member','main_admin','super_admin']::public.app_role[])
    or exists (
      select 1
      from public.matrimonial_profiles mp
      where mp.user_id = (select auth.uid())
        and mp.status = 'verified'
    );
$$;

create or replace function private.my_matrimonial_profile_id()
returns uuid
language sql
security definer
stable
set search_path = ''
as $$
  select id from public.matrimonial_profiles where user_id = (select auth.uid()) limit 1;
$$;

grant execute on function private.has_any_role(public.app_role[]) to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;
grant execute on function private.is_super_or_main_admin() to anon, authenticated;
grant execute on function private.is_verified_member() to anon, authenticated;
grant execute on function private.is_family_rep(uuid) to anon, authenticated;
grant execute on function private.is_matrimonial_eligible() to anon, authenticated;
grant execute on function private.my_matrimonial_profile_id() to authenticated;

-- ==============================================================================
-- AUTO-CREATE public.users ROW ON SUPABASE AUTH SIGNUP
-- ==============================================================================
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email, phone)
  values (new.id, new.email, new.phone)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

-- ==============================================================================
-- ANTI-SELF-APPROVAL COLUMN GUARD TRIGGERS (DEFENSE IN DEPTH)
-- ==============================================================================
create or replace function private.guard_user_self_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not private.is_super_or_main_admin() then
    new.is_active := old.is_active;
    new.session_revoked_at := old.session_revoked_at;
    new.email := old.email;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_users on public.users;
create trigger trg_guard_users before update on public.users for each row execute function private.guard_user_self_update();

create or replace function private.guard_member_self_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not private.is_admin() then
    new.status := old.status;
    new.verified_by := old.verified_by;
    new.verified_at := old.verified_at;
    new.family_id := old.family_id;
    new.member_code := old.member_code;
    new.user_id := old.user_id;
    new.is_minor := old.is_minor;
    new.guardian_consent_verified := old.guardian_consent_verified;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_member on public.member_profiles;
create trigger trg_guard_member before update on public.member_profiles for each row execute function private.guard_member_self_update();

create or replace function private.guard_matrimonial_self_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not private.is_admin() then
    if new.status not in (old.status, 'paused', 'deactivated') then
      raise exception 'Only administrators can verify, activate, or suspend matrimonial profiles.';
    end if;
    new.verified_by := old.verified_by;
    new.verified_at := old.verified_at;
    new.profile_code := old.profile_code;
    new.user_id := old.user_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_matrimonial on public.matrimonial_profiles;
create trigger trg_guard_matrimonial before update on public.matrimonial_profiles for each row execute function private.guard_matrimonial_self_update();

create or replace function private.guard_application_self_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not private.is_admin() then
    new.status := old.status;
    new.reviewer_note := old.reviewer_note;
    new.reviewed_by := old.reviewed_by;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_application on public.applications;
create trigger trg_guard_application before update on public.applications for each row execute function private.guard_application_self_update();

create or replace function private.guard_change_request_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not private.is_admin() then
    new.status := old.status;
    new.reviewed_by := old.reviewed_by;
    new.review_note := old.review_note;
    new.reviewed_at := old.reviewed_at;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_change_req on public.family_change_requests;
create trigger trg_guard_change_req before update on public.family_change_requests for each row execute function private.guard_change_request_update();

create or replace function private.guard_data_request_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not private.is_super_or_main_admin() then
    new.status := old.status;
    new.handled_by := old.handled_by;
    new.resolved_at := old.resolved_at;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_data_req on public.data_requests;
create trigger trg_guard_data_req before update on public.data_requests for each row execute function private.guard_data_request_update();

create or replace function private.guard_matrimonial_interest_update()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  my_pid uuid;
begin
  if not private.is_super_or_main_admin() then
    my_pid := private.my_matrimonial_profile_id();
    -- Lock immutable identifiers and message text
    new.sender_profile_id := old.sender_profile_id;
    new.target_profile_id := old.target_profile_id;
    new.message := old.message;
    -- Prevent either party from overwriting the OTHER party's consent flag
    if old.sender_profile_id = my_pid then
      new.target_share_contact := old.target_share_contact;
    end if;
    if old.target_profile_id = my_pid then
      new.sender_share_contact := old.sender_share_contact;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_mat_interest on public.matrimonial_interests;
create trigger trg_guard_mat_interest before update on public.matrimonial_interests for each row execute function private.guard_matrimonial_interest_update();

-- ==============================================================================
-- ENABLE RLS ON ALL 39 TABLES
-- ==============================================================================
alter table public.users enable row level security;
alter table public.admin_roles enable row level security;
alter table public.user_permissions enable row level security;
alter table public.user_role_assignments enable row level security;
alter table public.zones enable row level security;
alter table public.gotra_records enable row level security;
alter table public.families enable row level security;
alter table public.member_profiles enable row level security;
alter table public.family_members enable row level security;
alter table public.family_representatives enable row level security;
alter table public.family_change_requests enable row level security;
alter table public.consent_records enable row level security;
alter table public.family_relationships enable row level security;
alter table public.family_tree_share_links enable row level security;
alter table public.invitations enable row level security;
alter table public.invitation_recipients enable row level security;
alter table public.invitation_rsvps enable row level security;
alter table public.death_announcements enable row level security;
alter table public.matrimonial_profiles enable row level security;
alter table public.matrimonial_preferences enable row level security;
alter table public.matrimonial_interests enable row level security;
alter table public.matrimonial_shortlists enable row level security;
alter table public.matrimonial_reports enable row level security;
alter table public.news_categories enable row level security;
alter table public.news_articles enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.organization_details enable row level security;
alter table public.committees enable row level security;
alter table public.galleries enable row level security;
alter table public.gallery_items enable row level security;
alter table public.documents enable row level security;
alter table public.scholarships enable row level security;
alter table public.applications enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.audit_logs enable row level security;
alter table public.import_staging_rows enable row level security;
alter table public.data_requests enable row level security;

-- ==============================================================================
-- PUBLIC METADATA & SEO-INDEXABLE CONTENT
-- ==============================================================================
create policy zones_public_read on public.zones for select using (true);
create policy zones_admin_write on public.zones
  for all using ((select private.is_super_or_main_admin())) with check ((select private.is_super_or_main_admin()));

create policy gotra_auth_read on public.gotra_records for select using ((select auth.uid()) is not null);
create policy gotra_admin_write on public.gotra_records
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

create policy news_categories_read on public.news_categories for select using (true);
create policy news_categories_admin_write on public.news_categories
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

create policy news_public_read on public.news_articles
  for select using (status = 'published' or (select private.has_any_role(array['super_admin','main_admin','committee_admin','content_editor']::public.app_role[])));
create policy news_editor_write on public.news_articles
  for all using ((select private.has_any_role(array['super_admin','main_admin','committee_admin','content_editor']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin','main_admin','committee_admin','content_editor']::public.app_role[])));

create policy events_public_read on public.events
  for select using (status = 'published' or (select private.is_admin()));
create policy events_admin_write on public.events
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

-- Public view EXCLUDES bank_details_encrypted unless committee approved
create policy orgs_admin_all on public.organization_details
  for all using ((select private.is_super_or_main_admin()))
  with check ((select private.is_super_or_main_admin()));

create or replace view public.public_organizations_view
with (security_invoker = false) as
select
  id, org_type, name_en, name_gu, city, description_en, description_gu,
  case when bank_details_public = true then bank_details_encrypted else null end as bank_details,
  bank_details_public, contact_info, sort_order, is_verified
from public.organization_details;
grant select on public.public_organizations_view to anon, authenticated;

create policy committees_public_read on public.committees for select using (is_active = true or (select private.is_admin()));
create policy committees_admin_write on public.committees
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

create policy galleries_read on public.galleries
  for select using (visibility = 'public' or (select private.is_verified_member()));
create policy galleries_admin_write on public.galleries
  for all using ((select private.has_any_role(array['super_admin','main_admin','committee_admin','content_editor']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin','main_admin','committee_admin','content_editor']::public.app_role[])));

create policy gallery_items_read on public.gallery_items
  for select using (exists (
    select 1 from public.galleries g where g.id = gallery_id and (g.visibility = 'public' or (select private.is_verified_member()))
  ));
create policy gallery_items_admin_write on public.gallery_items
  for all using ((select private.has_any_role(array['super_admin','main_admin','committee_admin','content_editor']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin','main_admin','committee_admin','content_editor']::public.app_role[])));

create policy documents_read on public.documents
  for select using (
    access_level = 'public'
    or (access_level = 'members_only' and (select private.is_verified_member()))
    or (select private.is_admin())
  );
create policy documents_admin_write on public.documents
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

create policy scholarships_public_read on public.scholarships for select using (is_active = true or (select private.is_admin()));
create policy scholarships_admin_write on public.scholarships
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

-- ==============================================================================
-- USERS, ROLES, PERMISSIONS & CONSENT
-- ==============================================================================
create policy users_self_or_admin on public.users
  for select using (id = (select auth.uid()) or (select private.is_admin()));
create policy users_self_update on public.users
  for update using (id = (select auth.uid()) or (select private.is_super_or_main_admin()))
  with check (id = (select auth.uid()) or (select private.is_super_or_main_admin()));

create policy roles_read_auth on public.admin_roles for select using ((select auth.uid()) is not null);
create policy roles_super_write on public.admin_roles
  for all using ((select private.has_any_role(array['super_admin']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin']::public.app_role[])));

create policy user_permissions_read on public.user_permissions for select using ((select auth.uid()) is not null);
create policy user_permissions_super_write on public.user_permissions
  for all using ((select private.has_any_role(array['super_admin']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin']::public.app_role[])));

create policy role_assignments_self_or_admin on public.user_role_assignments
  for select using (user_id = (select auth.uid()) or (select private.is_super_or_main_admin()));
create policy role_assignments_super_write on public.user_role_assignments
  for all using ((select private.has_any_role(array['super_admin']::public.app_role[])))
  with check ((select private.has_any_role(array['super_admin']::public.app_role[])));

create policy consent_self on public.consent_records
  for all using (user_id = (select auth.uid()) or (select private.is_admin()))
  with check (user_id = (select auth.uid()) or (select private.is_admin()));

-- ==============================================================================
-- E-VASTIPATRAK, FAMILIES & FAMILY TREE (NO ANON ACCESS + MASKED RPC)
-- ==============================================================================
create policy families_verified_read on public.families
  for select using (
    (verification_status = 'verified' and (select private.is_verified_member()))
    or (select private.is_family_rep(id))
  );
create policy families_admin_write on public.families
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

-- Raw member_profiles table is restricted to SELF + ADMIN (prevents bypassing JSONB privacy_settings!)
create policy member_profiles_self_or_admin_read on public.member_profiles
  for select using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy member_profiles_self_insert on public.member_profiles
  for insert with check (user_id = (select auth.uid()) and status = 'pending');
create policy member_profiles_self_update on public.member_profiles
  for update using (user_id = (select auth.uid()) or (select private.is_admin()))
  with check (user_id = (select auth.uid()) or (select private.is_admin()));
create policy member_profiles_admin_delete on public.member_profiles
  for delete using ((select private.is_super_or_main_admin()));

-- Privacy-aware E-Vastipatrak RPC for verified members
create or replace function public.get_masked_directory()
returns table (
  id uuid, member_code text, family_id uuid, full_name_en text, full_name_gu text,
  gender text, marital_status public.marital_status_enum, blood_group text,
  education text, occupation_type text, business_name text, native_village text,
  current_city text, gotra_id uuid, mobile_display text, email_display text,
  address_display text, status public.member_status
)
language sql
security definer
stable
set search_path = ''
as $$
  select
    mp.id, mp.member_code, mp.family_id, mp.full_name_en, mp.full_name_gu,
    mp.gender, mp.marital_status,
    case when (mp.privacy_settings->>'blood_group') <> 'private' or private.is_admin() or mp.user_id = (select auth.uid()) then mp.blood_group::text else 'hidden' end,
    mp.education, mp.occupation_type, mp.business_name, mp.native_village,
    mp.current_city, mp.gotra_id,
    case when (mp.privacy_settings->>'phone') <> 'private' or private.is_admin() or mp.user_id = (select auth.uid()) then mp.mobile_number else 'hidden' end,
    case when (mp.privacy_settings->>'email') <> 'private' or private.is_admin() or mp.user_id = (select auth.uid()) then mp.email else 'hidden' end,
    case when (mp.privacy_settings->>'address') <> 'private' or private.is_admin() or mp.user_id = (select auth.uid()) then mp.residential_address else 'hidden' end,
    mp.status
  from public.member_profiles mp
  where private.is_verified_member()
    and (mp.status = 'verified' or private.is_admin());
$$;
revoke execute on function public.get_masked_directory() from public, anon;
grant execute on function public.get_masked_directory() to authenticated;

create policy family_members_verified_read on public.family_members
  for select using ((select private.is_verified_member()) or (select private.is_family_rep(family_id)));
create policy family_members_admin_write on public.family_members
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

create policy family_reps_read on public.family_representatives
  for select using ((select private.is_verified_member()));
create policy family_reps_admin_write on public.family_representatives
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

create policy family_change_req_select on public.family_change_requests
  for select using (requested_by = (select auth.uid()) or (select private.is_admin()));
create policy family_change_req_insert on public.family_change_requests
  for insert with check (requested_by = (select auth.uid()) and status = 'pending');
create policy family_change_req_update on public.family_change_requests
  for update using (requested_by = (select auth.uid()) or (select private.is_admin()))
  with check (requested_by = (select auth.uid()) or (select private.is_admin()));
create policy family_change_req_admin_delete on public.family_change_requests
  for delete using ((select private.is_admin()));

create policy family_rel_read on public.family_relationships
  for select using ((approval_status = 'approved' and (select private.is_verified_member())) or (select private.is_admin()));
create policy family_rel_submit on public.family_relationships
  for insert with check (created_by = (select auth.uid()) and approval_status = 'pending');
create policy family_rel_admin_update on public.family_relationships
  for update using ((select private.is_admin())) with check ((select private.is_admin()));
create policy family_rel_admin_delete on public.family_relationships
  for delete using ((select private.is_admin()));

create policy tree_links_owner_or_admin on public.family_tree_share_links
  for all using (created_by = (select auth.uid()) or (select private.is_admin()))
  with check (created_by = (select auth.uid()) or (select private.is_admin()));

-- ==============================================================================
-- INVITATIONS & SHOK SANDESH
-- ==============================================================================
create policy invitations_read on public.invitations
  for select using (
    (status = 'approved' and visibility = 'public')
    or (status = 'approved' and visibility = 'members_only' and (select private.is_verified_member()))
    or submitted_by = (select auth.uid())
    or (select private.is_admin())
  );
create policy invitations_insert on public.invitations
  for insert with check (submitted_by = (select auth.uid()) and status = 'pending');
create policy invitations_admin_update on public.invitations
  for update using ((select private.is_admin())) with check ((select private.is_admin()));
create policy invitations_admin_delete on public.invitations
  for delete using ((select private.is_admin()));

create policy invitation_recipients_read on public.invitation_recipients
  for select using (
    recipient_user_id = (select auth.uid())
    or exists (select 1 from public.invitations i where i.id = invitation_id and i.submitted_by = (select auth.uid()))
    or (select private.is_admin())
  );
create policy invitation_recipients_write on public.invitation_recipients
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

create policy invitation_rsvp_insert on public.invitation_rsvps
  for insert with check (
    (user_id is null or user_id = (select auth.uid()))
    and exists (
      select 1 from public.invitations i
      where i.id = invitation_id
        and i.status = 'approved'
        and (i.visibility = 'public' or (i.visibility = 'members_only' and (select private.is_verified_member())))
    )
  );
create policy invitation_rsvp_read on public.invitation_rsvps
  for select using (
    user_id = (select auth.uid())
    or exists (select 1 from public.invitations i where i.id = invitation_id and i.submitted_by = (select auth.uid()))
    or (select private.is_admin())
  );

create policy death_read on public.death_announcements
  for select using (
    (status = 'approved' and visibility = 'public')
    or (status = 'approved' and visibility = 'members_only' and (select private.is_verified_member()))
    or submitted_by = (select auth.uid())
    or (select private.is_admin())
  );
create policy death_insert on public.death_announcements
  for insert with check (submitted_by = (select auth.uid()) and status = 'pending');
create policy death_admin_update on public.death_announcements
  for update using ((select private.is_admin())) with check ((select private.is_admin()));
create policy death_admin_delete on public.death_announcements
  for delete using ((select private.is_admin()));

-- ==============================================================================
-- MATRIMONIAL (ELIGIBLE + OWNER + ADMIN ONLY; STRICT MUTUAL CONSENT!)
-- ==============================================================================
create policy mat_profiles_read on public.matrimonial_profiles
  for select using (
    user_id = (select auth.uid())
    or (status = 'verified' and profile_visibility = 'verified_matrimonial' and (select private.is_matrimonial_eligible()))
    or (select private.is_admin())
  );
create policy mat_profiles_self_insert on public.matrimonial_profiles
  for insert with check (user_id = (select auth.uid()) and status = 'pending');
create policy mat_profiles_self_update on public.matrimonial_profiles
  for update using (user_id = (select auth.uid()) or (select private.is_admin()))
  with check (user_id = (select auth.uid()) or (select private.is_admin()));
create policy mat_profiles_admin_delete on public.matrimonial_profiles
  for delete using (user_id = (select auth.uid()) or (select private.is_super_or_main_admin()));

create policy mat_prefs_owner_or_eligible on public.matrimonial_preferences
  for select using (exists (
    select 1 from public.matrimonial_profiles p where p.id = profile_id and (p.user_id = (select auth.uid()) or (p.status = 'verified' and (select private.is_matrimonial_eligible())) or (select private.is_admin()))
  ));
create policy mat_prefs_owner_write on public.matrimonial_preferences
  for all using (exists (select 1 from public.matrimonial_profiles p where p.id = profile_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.matrimonial_profiles p where p.id = profile_id and p.user_id = (select auth.uid())));

-- Split matrimonial_interests policies: NO self-accept, NO overwriting other party's consent flag!
create policy mat_interests_select on public.matrimonial_interests
  for select using (
    sender_profile_id = (select private.my_matrimonial_profile_id())
    or target_profile_id = (select private.my_matrimonial_profile_id())
    or (select private.is_admin())
  );
create policy mat_interests_insert on public.matrimonial_interests
  for insert with check (
    sender_profile_id = (select private.my_matrimonial_profile_id())
    and status = 'pending'
    and target_share_contact = false
  );
create policy mat_interests_sender_update on public.matrimonial_interests
  for update using (sender_profile_id = (select private.my_matrimonial_profile_id()))
  with check (
    sender_profile_id = (select private.my_matrimonial_profile_id())
    and status in ('pending', 'withdrawn')
  );
create policy mat_interests_target_update on public.matrimonial_interests
  for update using (target_profile_id = (select private.my_matrimonial_profile_id()))
  with check (
    target_profile_id = (select private.my_matrimonial_profile_id())
    and status in ('accepted', 'rejected')
  );
create policy mat_interests_admin_all on public.matrimonial_interests
  for all using ((select private.is_super_or_main_admin()))
  with check ((select private.is_super_or_main_admin()));

create policy mat_shortlists_owner on public.matrimonial_shortlists
  for all using (exists (select 1 from public.matrimonial_profiles p where p.id = profile_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.matrimonial_profiles p where p.id = profile_id and p.user_id = (select auth.uid())));

create policy mat_reports_insert on public.matrimonial_reports
  for insert with check (reporter_user_id = (select auth.uid()) and status = 'pending');
create policy mat_reports_select on public.matrimonial_reports
  for select using (reporter_user_id = (select auth.uid()) or (select private.is_admin()));
create policy mat_reports_admin_update on public.matrimonial_reports
  for update using ((select private.is_admin())) with check ((select private.is_admin()));

-- ==============================================================================
-- EVENTS, APPLICATIONS, NOTIFICATIONS, AUDIT, STAGING & DATA REQUESTS
-- ==============================================================================
create policy event_reg_rw on public.event_registrations
  for all using (user_id = (select auth.uid()) or (select private.is_admin()))
  with check (user_id = (select auth.uid()) or (select private.is_admin()));

create policy applications_select on public.applications
  for select using (submitted_by_user_id = (select auth.uid()) or (select private.is_admin()));
create policy applications_insert on public.applications
  for insert with check (submitted_by_user_id = (select auth.uid()) and status = 'submitted');
create policy applications_update on public.applications
  for update using (submitted_by_user_id = (select auth.uid()) or (select private.is_admin()))
  with check (submitted_by_user_id = (select auth.uid()) or (select private.is_admin()));

create policy notifications_self on public.notifications
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy notif_prefs_self on public.notification_preferences
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy audit_admin_read on public.audit_logs
  for select using ((select private.is_super_or_main_admin()));
create policy import_staging_admin on public.import_staging_rows
  for all using ((select private.is_super_or_main_admin()))
  with check ((select private.is_super_or_main_admin()));

create policy data_requests_select on public.data_requests
  for select using (user_id = (select auth.uid()) or (select private.is_super_or_main_admin()));
create policy data_requests_insert on public.data_requests
  for insert with check (user_id = (select auth.uid()) and status = 'pending');
create policy data_requests_update on public.data_requests
  for update using ((select private.is_super_or_main_admin()))
  with check ((select private.is_super_or_main_admin()));

-- ==============================================================================
-- VERIFIED PUBLIC STATS RPC
-- ==============================================================================
create or replace function public.get_verified_public_stats()
returns jsonb
language sql
security definer
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'registered_families', (select count(*) from public.families where verification_status = 'verified'),
    'registered_members', (select count(*) from public.member_profiles where status = 'verified'),
    'matrimonial_profiles', (select count(*) from public.matrimonial_profiles where status = 'verified'),
    'community_zones', (select count(*) from public.zones where is_active = true),
    'upcoming_events', (select count(*) from public.events where status = 'published' and event_date >= current_date)
  );
$$;
grant execute on function public.get_verified_public_stats() to anon, authenticated;

-- ==============================================================================
-- STORAGE BUCKETS & FULL OWNER / MEMBER / ADMIN POLICIES
-- ==============================================================================
insert into storage.buckets (id, name, public)
values
  ('public-media', 'public-media', true),
  ('member-photos', 'member-photos', false),
  ('matrimonial-photos', 'matrimonial-photos', false),
  ('condolence-media', 'condolence-media', false),
  ('application-docs', 'application-docs', false)
on conflict (id) do nothing;

create policy storage_public_media_read on storage.objects
  for select using (bucket_id = 'public-media');
create policy storage_admin_manage on storage.objects
  for all using ((select private.is_admin())) with check ((select private.is_admin()));

-- Member Photos (owner upload/delete, verified members read)
create policy storage_member_photos_read on storage.objects
  for select using (bucket_id = 'member-photos' and (select private.is_verified_member()));
create policy storage_member_photos_write on storage.objects
  for insert with check (bucket_id = 'member-photos' and (select auth.uid())::text = (storage.foldername(name))[1]);
create policy storage_member_photos_del on storage.objects
  for delete using (bucket_id = 'member-photos' and (select auth.uid())::text = (storage.foldername(name))[1]);

-- Matrimonial Photos (owner upload/delete, eligible read)
create policy storage_mat_photos_read on storage.objects
  for select using (bucket_id = 'matrimonial-photos' and ((select auth.uid())::text = (storage.foldername(name))[1] or (select private.is_matrimonial_eligible())));
create policy storage_mat_photos_write on storage.objects
  for insert with check (bucket_id = 'matrimonial-photos' and (select auth.uid())::text = (storage.foldername(name))[1]);
create policy storage_mat_photos_del on storage.objects
  for delete using (bucket_id = 'matrimonial-photos' and (select auth.uid())::text = (storage.foldername(name))[1]);

-- Condolence Media (owner upload, verified members read)
create policy storage_condolence_read on storage.objects
  for select using (bucket_id = 'condolence-media' and ((select auth.uid())::text = (storage.foldername(name))[1] or (select private.is_verified_member())));
create policy storage_condolence_write on storage.objects
  for insert with check (bucket_id = 'condolence-media' and (select auth.uid())::text = (storage.foldername(name))[1]);

-- Application Docs (strict owner + admin ONLY)
create policy storage_app_docs_owner_read on storage.objects
  for select using (bucket_id = 'application-docs' and ((select auth.uid())::text = (storage.foldername(name))[1] or (select private.is_admin())));
create policy storage_app_docs_owner_insert on storage.objects
  for insert with check (bucket_id = 'application-docs' and (select auth.uid())::text = (storage.foldername(name))[1]);
create policy storage_app_docs_owner_delete on storage.objects
  for delete using (bucket_id = 'application-docs' and (select auth.uid())::text = (storage.foldername(name))[1]);
