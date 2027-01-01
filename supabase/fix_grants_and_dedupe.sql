-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — DATA API GRANTS & ORG DEDUPLICATION PATCH
-- Safe & idempotent: run once in Supabase SQL Editor (gjldldvmhhfjprxfayti)
-- ==============================================================================

begin;

-- 1. Deduplicate organization_details (keeps the 22 unique trusts/institutions)
delete from public.organization_details a
using public.organization_details b
where a.ctid > b.ctid
  and a.name_en = b.name_en;

-- Prevent future duplicate inserts if seed_public_metadata.sql is re-run
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'organization_details_name_en_unique'
  ) then
    alter table public.organization_details
      add constraint organization_details_name_en_unique unique (name_en);
  end if;
end $$;

-- 2. Base schema usage (required for PostgREST Data API)
grant usage on schema public to anon, authenticated;

-- 3. PUBLIC-READ METADATA & APPROVED CONTENT TABLES (RLS policies still govern rows!)
grant select on table
  public.zones,
  public.gotra_records,
  public.news_categories,
  public.news_articles,
  public.events,
  public.invitations,
  public.death_announcements,
  public.committees,
  public.galleries,
  public.gallery_items,
  public.documents,
  public.scholarships
to anon, authenticated;

-- Allow public visitors to submit RSVP (strictly controlled by RLS check)
grant insert on table public.invitation_rsvps to anon, authenticated;

-- 4. AUTHENTICATED-ONLY TABLES (ZERO anon access! All rows protected by RLS!)
grant select, insert, update, delete on table
  public.users,
  public.admin_roles,
  public.user_permissions,
  public.user_role_assignments,
  public.families,
  public.member_profiles,
  public.family_members,
  public.family_representatives,
  public.family_change_requests,
  public.consent_records,
  public.family_relationships,
  public.family_tree_share_links,
  public.invitation_recipients,
  public.invitation_rsvps,
  public.matrimonial_profiles,
  public.matrimonial_preferences,
  public.matrimonial_interests,
  public.matrimonial_shortlists,
  public.matrimonial_reports,
  public.event_registrations,
  public.organization_details,
  public.applications,
  public.notifications,
  public.notification_preferences,
  public.audit_logs,
  public.import_staging_rows,
  public.data_requests,
  public.news_articles,
  public.events,
  public.invitations,
  public.death_announcements,
  public.documents,
  public.scholarships,
  public.committees,
  public.galleries,
  public.gallery_items
to authenticated;

-- Note: Keep bank_details_encrypted safely masked via public_organizations_view!
-- Ensure anon CANNOT query organization_details directly (only public_organizations_view).
revoke all on table public.organization_details from anon;
revoke all on table public.member_profiles from anon;
revoke all on table public.families from anon;
revoke all on table public.family_members from anon;
revoke all on table public.family_relationships from anon;
revoke all on table public.matrimonial_profiles from anon;
revoke all on table public.matrimonial_interests from anon;
revoke all on table public.applications from anon;
revoke all on table public.audit_logs from anon;
revoke all on table public.data_requests from anon;

commit;

-- Notify PostgREST to reload schema & privilege cache immediately
notify pgrst, 'reload schema';

-- Quick verification output (expect: orgs=22, zones=10)
select
  (select count(*) from public.zones) as zones_count,
  (select count(*) from public.organization_details) as orgs_count,
  (select count(*) from public.gotra_records) as gotras_count,
  (select count(*) from public.news_categories) as news_categories_count;
