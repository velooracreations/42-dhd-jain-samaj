-- ==============================================================================
-- 42 DHD JAIN CHOKHLA PANCH — SUPABASE / POSTGRESQL SCHEMA
-- Designated Owner Account: 42jainsetu@gmail.com
-- Trust: Shree Betalis Dasha Hummad Digamber Jain Chokhla Panch Mumukshu Samaj
-- Version: 1.1.0 (39 Core Relational Tables + Constraints + Indexes)
-- ==============================================================================

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- Dedicated private schema for SECURITY DEFINER authorization helpers
create schema if not exists private;

-- ==============================================================================
-- ENUMS
-- ==============================================================================
create type public.app_role as enum (
  'super_admin',
  'main_admin',
  'committee_admin',
  'family_rep',
  'content_editor',
  'matrimonial_member',
  'verified_member',
  'pending_member'
);

create type public.member_status as enum ('pending', 'verified', 'rejected', 'suspended', 'deceased');
create type public.content_status as enum ('draft', 'pending', 'scheduled', 'approved', 'published', 'rejected', 'archived');
create type public.visibility_scope as enum ('public', 'members_only', 'selected_groups', 'private');
create type public.relation_type as enum ('parent_child', 'spouse', 'adoptive_parent', 'guardian');
create type public.marital_status_enum as enum ('single', 'engaged', 'married', 'widowed', 'divorced');
create type public.blood_group_enum as enum ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown');
create type public.matrimonial_status as enum ('draft', 'pending', 'verified', 'paused', 'suspended', 'deactivated');
create type public.interest_status as enum ('pending', 'accepted', 'rejected', 'withdrawn');
create type public.application_status as enum ('submitted', 'under_review', 'needs_info', 'approved', 'rejected');
create type public.lang_code as enum ('gu', 'en');

-- ==============================================================================
-- 1. AUTH, USERS, ROLES & DPDP CONSENT
-- ==============================================================================
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  phone text unique,
  preferred_lang public.lang_code not null default 'gu',
  senior_font_mode boolean not null default false,
  is_active boolean not null default true,
  session_revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_roles (
  code public.app_role primary key,
  name_en text not null,
  name_gu text not null,
  description_en text not null,
  hierarchy_rank smallint not null
);

create table public.user_permissions (
  id uuid primary key default gen_random_uuid(),
  role_code public.app_role not null references public.admin_roles (code) on delete cascade,
  resource text not null,
  action text not null,
  unique (role_code, resource, action)
);

-- ==============================================================================
-- 2. REFERENCE MASTER TABLES (ZONES & GOTRA)
-- ==============================================================================
create table public.zones (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_gu text not null,
  sort_order smallint not null default 0,
  historical_2022_families integer,
  historical_2022_members integer,
  is_active boolean not null default true
);

create table public.gotra_records (
  id uuid primary key default gen_random_uuid(),
  name_en text unique not null,
  name_gu text not null,
  description_en text,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 3. FAMILIES & E-VASTIPATRAK
-- ==============================================================================
create table public.families (
  id uuid primary key default gen_random_uuid(),
  family_code text unique not null, -- Legacy/Canonical ID e.g. F-0954
  head_name_en text not null,
  head_name_gu text,
  zone_id uuid references public.zones (id) on delete set null,
  sub_area text,
  native_village_en text,
  native_village_gu text,
  gotra_id uuid references public.gotra_records (id) on delete set null,
  residential_address text,
  current_city text,
  current_state text default 'Gujarat',
  pincode text,
  family_email text,
  family_phone text,
  sasara_full_name text,
  sasara_gotra text,
  sasara_village text,
  family_photo_url text,
  qr_token text unique default encode(gen_random_bytes(16), 'hex'),
  verification_status public.member_status not null default 'pending',
  verified_by uuid references public.users (id) on delete set null,
  verified_at timestamptz,
  visibility_scope public.visibility_scope not null default 'members_only',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_role_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  role_code public.app_role not null references public.admin_roles (code) on delete cascade,
  zone_id uuid references public.zones (id) on delete cascade,
  family_id uuid references public.families (id) on delete cascade,
  assigned_by uuid references public.users (id) on delete set null,
  assigned_at timestamptz not null default now(),
  unique (user_id, role_code, zone_id, family_id)
);

create table public.member_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.users (id) on delete set null,
  member_code text unique not null, -- e.g. M-000101
  family_id uuid references public.families (id) on delete set null,
  full_name_en text not null,
  full_name_gu text,
  gender text check (gender in ('male', 'female', 'other')),
  dob date,
  dob_precision text not null default 'full' check (dob_precision in ('full', 'month_year', 'year')),
  father_name text,
  mother_name text,
  spouse_name text,
  marital_status public.marital_status_enum not null default 'single',
  blood_group public.blood_group_enum not null default 'unknown',
  education text,
  occupation_type text, -- Business / Service / Professional / Homemaker / Student / Retired
  business_name text,
  business_address text,
  native_village text,
  current_city text,
  gotra_id uuid references public.gotra_records (id) on delete set null,
  mobile_number text,
  mobile_hash text, -- SHA-256 hash for dedup without exposing plaintext
  email text,
  residential_address text,
  photo_url text,
  is_minor boolean not null default false,
  guardian_member_id uuid references public.member_profiles (id) on delete set null,
  guardian_consent_verified boolean not null default false,
  privacy_settings jsonb not null default '{"phone": "private", "email": "members_only", "address": "members_only", "photo": "members_only", "blood_group": "members_only"}'::jsonb,
  status public.member_status not null default 'pending',
  verified_by uuid references public.users (id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.family_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  member_id uuid not null references public.member_profiles (id) on delete cascade,
  relation_to_head_en text not null,
  relation_to_head_gu text,
  is_head boolean not null default false,
  sort_order smallint not null default 0,
  joined_at timestamptz not null default now(),
  unique (family_id, member_id)
);

create table public.family_representatives (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  member_id uuid not null references public.member_profiles (id) on delete cascade,
  is_primary boolean not null default false,
  appointed_by uuid references public.users (id) on delete set null,
  appointed_at timestamptz not null default now(),
  unique (family_id, member_id)
);

create table public.family_change_requests (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  member_id uuid references public.member_profiles (id) on delete set null,
  requested_by uuid not null references public.users (id) on delete cascade,
  change_type text not null, -- profile_update / add_member / remove_member / relationship_change
  payload jsonb not null,
  status public.content_status not null default 'pending',
  reviewed_by uuid references public.users (id) on delete set null,
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  consent_type text not null, -- dpdp_directory / matrimonial / notifications / minor_guardian
  granted boolean not null,
  policy_version text not null default '1.0',
  recorded_at timestamptz not null default now()
);

-- ==============================================================================
-- 4. INTERACTIVE FAMILY TREE
-- ==============================================================================
create table public.family_relationships (
  id uuid primary key default gen_random_uuid(),
  person_a_id uuid not null references public.member_profiles (id) on delete cascade,
  person_b_id uuid not null references public.member_profiles (id) on delete cascade,
  relation public.relation_type not null,
  marriage_date date,
  notes text,
  approval_status public.content_status not null default 'pending',
  created_by uuid references public.users (id) on delete set null,
  approved_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (person_a_id <> person_b_id),
  unique (person_a_id, person_b_id, relation)
);

create table public.family_tree_share_links (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  token text unique not null default encode(gen_random_bytes(24), 'hex'),
  created_by uuid not null references public.users (id) on delete cascade,
  access_scope public.visibility_scope not null default 'members_only',
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 5. INVITATIONS & SHOK SANDESH
-- ==============================================================================
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null,
  title_gu text,
  category text not null check (category in ('marriage', 'engagement', 'birthday', 'anniversary', 'religious', 'housewarming', 'community_gathering', 'other')),
  host_name text not null,
  family_id uuid references public.families (id) on delete set null,
  submitted_by uuid not null references public.users (id) on delete cascade,
  description_en text,
  description_gu text,
  event_date date not null,
  event_time time,
  venue text not null,
  city text,
  maps_url text,
  image_url text,
  pdf_url text,
  contact_person text not null,
  contact_phone text not null,
  visibility public.visibility_scope not null default 'members_only',
  status public.content_status not null default 'pending',
  verified_by uuid references public.users (id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.invitation_recipients (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  family_id uuid references public.families (id) on delete cascade,
  zone_id uuid references public.zones (id) on delete cascade,
  recipient_user_id uuid references public.users (id) on delete cascade,
  shared_at timestamptz not null default now()
);

create table public.invitation_rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  user_id uuid references public.users (id) on delete set null,
  guest_name text not null,
  attending boolean not null default true,
  guest_count smallint not null default 1 check (guest_count > 0 and guest_count <= 25),
  note text,
  created_at timestamptz not null default now()
);

create table public.death_announcements (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  deceased_name_en text not null,
  deceased_name_gu text,
  photo_url text,
  father_name text,
  spouse_name text,
  family_name text not null,
  family_id uuid references public.families (id) on delete set null,
  native_village text,
  current_residence text,
  date_of_passing date not null,
  besna_date date,
  besna_time text,
  besna_venue text,
  maps_url text,
  contact_person text not null,
  contact_phone text not null,
  message_en text,
  message_gu text,
  condolence_card_url text,
  visibility public.visibility_scope not null default 'members_only',
  status public.content_status not null default 'pending',
  submitted_by uuid not null references public.users (id) on delete cascade,
  verified_by uuid references public.users (id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 6. JAIN MATRIMONIAL (STRICT PRIVACY ISOLATION)
-- ==============================================================================
create table public.matrimonial_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_code text unique not null, -- e.g. MAT-2026-001
  member_id uuid unique not null references public.member_profiles (id) on delete cascade,
  user_id uuid unique not null references public.users (id) on delete cascade,
  full_name text not null,
  gender text not null check (gender in ('bride', 'groom')),
  dob date not null,
  height_cm smallint check (height_cm between 120 and 230),
  marital_status public.marital_status_enum not null default 'single',
  native_village text not null,
  current_city text not null,
  qualification text not null,
  university text,
  additional_qualifications text,
  occupation text not null,
  profession_type text,
  company text,
  annual_income_band text, -- Optional bracket
  work_location text,
  father_name text not null,
  father_occupation text,
  mother_name text not null,
  mother_occupation text,
  siblings_summary text,
  family_background text,
  gotra_id uuid references public.gotra_records (id) on delete set null,
  about_me text,
  photo_url text,
  phone_hidden boolean not null default true,
  photo_visibility text not null default 'accepted_only' check (photo_visibility in ('verified_matrimonial', 'accepted_only', 'hidden')),
  profile_visibility text not null default 'verified_matrimonial' check (profile_visibility in ('verified_matrimonial', 'hidden')),
  status public.matrimonial_status not null default 'pending',
  verified_by uuid references public.users (id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.matrimonial_preferences (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique not null references public.matrimonial_profiles (id) on delete cascade,
  min_age smallint check (min_age >= 18),
  max_age smallint check (max_age <= 75),
  preferred_education text,
  preferred_profession text,
  preferred_locations text[],
  other_preferences text,
  updated_at timestamptz not null default now()
);

create table public.matrimonial_interests (
  id uuid primary key default gen_random_uuid(),
  sender_profile_id uuid not null references public.matrimonial_profiles (id) on delete cascade,
  target_profile_id uuid not null references public.matrimonial_profiles (id) on delete cascade,
  status public.interest_status not null default 'pending',
  sender_share_contact boolean not null default false,
  target_share_contact boolean not null default false,
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sender_profile_id <> target_profile_id),
  unique (sender_profile_id, target_profile_id)
);

create table public.matrimonial_shortlists (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.matrimonial_profiles (id) on delete cascade,
  saved_profile_id uuid not null references public.matrimonial_profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (profile_id, saved_profile_id)
);

create table public.matrimonial_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid not null references public.users (id) on delete cascade,
  reported_profile_id uuid not null references public.matrimonial_profiles (id) on delete cascade,
  reason text not null,
  status public.content_status not null default 'pending',
  reviewed_by uuid references public.users (id) on delete set null,
  resolution_note text,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 7. NEWS, EVENTS, GALLERIES, DOWNLOADS, ORGANIZATION
-- ==============================================================================
create table public.news_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_gu text not null,
  sort_order smallint not null default 0
);

create table public.news_articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category_id uuid references public.news_categories (id) on delete set null,
  title_en text not null,
  title_gu text,
  summary_en text,
  summary_gu text,
  body_en text,
  body_gu text,
  cover_image_url text,
  video_url text,
  tags text[] default '{}',
  is_featured boolean not null default false,
  author_name text,
  author_id uuid references public.users (id) on delete set null,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null,
  title_gu text,
  category text not null check (category in ('religious', 'educational', 'community_meeting', 'youth', 'social', 'cultural')),
  description_en text,
  description_gu text,
  image_url text,
  event_date date not null,
  start_time time,
  end_time time,
  venue text not null,
  city text,
  maps_url text,
  organizer text,
  contact_info text,
  registration_enabled boolean not null default true,
  max_capacity integer,
  status public.content_status not null default 'published',
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  attendee_count smallint not null default 1 check (attendee_count between 1 and 20),
  rsvp_status text not null default 'confirmed' check (rsvp_status in ('confirmed', 'waitlisted', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create table public.organization_details (
  id uuid primary key default gen_random_uuid(),
  org_type text not null default 'affiliated_trust' check (org_type in ('main_panch', 'affiliated_trust', 'joint_institution', 'youth_forum', 'women_forum', 'hostel', 'temple', 'dharamshala')),
  name_en text not null,
  name_gu text not null,
  city text,
  description_en text,
  description_gu text,
  bank_details_encrypted jsonb, -- Gated; NEVER public unless approved toggle = true
  bank_details_public boolean not null default false,
  contact_info text,
  sort_order smallint not null default 0,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.committees (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organization_details (id) on delete cascade,
  member_name_en text not null,
  member_name_gu text,
  designation_en text not null,
  designation_gu text,
  zone_id uuid references public.zones (id) on delete set null,
  tenure_label text,
  photo_url text,
  phone_public text, -- Only if committee approves public contact
  sort_order smallint not null default 0,
  is_active boolean not null default true
);

create table public.galleries (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null,
  title_gu text,
  event_id uuid references public.events (id) on delete set null,
  cover_image_url text,
  album_date date,
  visibility public.visibility_scope not null default 'public',
  created_at timestamptz not null default now()
);

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references public.galleries (id) on delete cascade,
  media_url text not null,
  caption_en text,
  caption_gu text,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_gu text,
  category text not null check (category in ('samaj_documents', 'bandharan', 'family_forms', 'membership_forms', 'scholarship_forms', 'jivan_surbhi', 'kutumb_suraksha', 'utkarsh_fund', 'sahay_forms', 'meeting_documents', 'balance_sheets', 'publications', 'other')),
  description_en text,
  description_gu text,
  file_url text not null,
  version_label text not null default 'v1.0',
  published_date date,
  access_level public.visibility_scope not null default 'public',
  uploaded_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 8. EDUCATION & SCHOLARSHIPS
-- ==============================================================================
create table public.scholarships (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null,
  title_gu text,
  provider_type text not null check (provider_type in ('samaj_trust', 'affiliated_fund', 'external_jain', 'government')),
  organization_id uuid references public.organization_details (id) on delete set null,
  eligibility_en text,
  eligibility_gu text,
  deadline date,
  external_url text,
  form_document_id uuid references public.documents (id) on delete set null,
  accepts_online_application boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  scholarship_id uuid not null references public.scholarships (id) on delete cascade,
  applicant_member_id uuid not null references public.member_profiles (id) on delete cascade,
  submitted_by_user_id uuid not null references public.users (id) on delete cascade,
  academic_year text not null,
  institution_name text not null,
  course_name text not null,
  percentage_or_cgpa text,
  statement text,
  document_paths text[] default '{}', -- Paths inside private 'application-docs' bucket
  status public.application_status not null default 'submitted',
  reviewer_note text,
  reviewed_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- 9. NOTIFICATIONS, AUDIT LOGS, IMPORT STAGING & DPDP DATA REQUESTS
-- ==============================================================================
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  category text not null check (category in ('invitation', 'announcement', 'death_notice', 'event', 'matrimonial', 'family_update', 'application', 'system')),
  title_en text not null,
  title_gu text,
  body_en text not null,
  body_gu text,
  action_url text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.notification_preferences (
  user_id uuid primary key references public.users (id) on delete cascade,
  email_enabled boolean not null default true,
  in_app_enabled boolean not null default true,
  whatsapp_opt_in boolean not null default false,
  sms_opt_in boolean not null default false,
  categories jsonb not null default '{"invitation": true, "announcement": true, "death_notice": true, "event": true, "matrimonial": true, "family_update": true, "application": true}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_user_id uuid references public.users (id) on delete set null,
  actor_role text,
  action text not null,
  target_table text not null,
  target_id text not null,
  summary text,
  diff_redacted jsonb,
  created_at timestamptz not null default now()
);

create table public.import_staging_rows (
  id uuid primary key default gen_random_uuid(),
  batch_label text not null,
  raw_payload jsonb not null,
  detected_duplicate_member_id uuid references public.member_profiles (id) on delete set null,
  confidence_score numeric(4,2),
  import_status text not null default 'pending' check (import_status in ('pending', 'approved', 'duplicate_skipped', 'error')),
  error_message text,
  uploaded_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.data_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  request_type text not null check (request_type in ('correction', 'export', 'deletion')),
  details text not null,
  status public.content_status not null default 'pending',
  handled_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ==============================================================================
-- PERFORMANCE INDEXES (FKs, Search Trigrams, Partial Filters)
-- ==============================================================================
create index idx_families_zone_id on public.families (zone_id);
create index idx_families_gotra_id on public.families (gotra_id);
create index idx_families_status on public.families (verification_status) where verification_status = 'verified';
create index idx_member_profiles_family_id on public.member_profiles (family_id);
create index idx_member_profiles_user_id on public.member_profiles (user_id);
create index idx_member_profiles_gotra_id on public.member_profiles (gotra_id);
create index idx_member_profiles_mobile_hash on public.member_profiles (mobile_hash);
create index idx_member_profiles_name_trgm on public.member_profiles using gin (full_name_en gin_trgm_ops);
create index idx_family_members_family_id on public.family_members (family_id);
create index idx_family_members_member_id on public.family_members (member_id);
create index idx_family_rel_person_a on public.family_relationships (person_a_id);
create index idx_family_rel_person_b on public.family_relationships (person_b_id);
create index idx_role_assign_user_id on public.user_role_assignments (user_id);
create index idx_invitations_status_date on public.invitations (status, event_date desc);
create index idx_death_announcements_status on public.death_announcements (status, date_of_passing desc);
create index idx_matrimonial_search on public.matrimonial_profiles (status, gender, current_city) where status = 'verified';
create index idx_matrimonial_interests_target on public.matrimonial_interests (target_profile_id, status);
create index idx_news_published on public.news_articles (status, published_at desc) where status = 'published';
create index idx_events_date on public.events (status, event_date asc) where status = 'published';
create index idx_notifications_user_unread on public.notifications (user_id, created_at desc) where is_read = false;
create index idx_audit_logs_created on public.audit_logs (created_at desc);

-- ==============================================================================
-- UPDATED_AT TRIGGER
-- ==============================================================================
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_users_updated before update on public.users for each row execute function private.set_updated_at();
create trigger trg_families_updated before update on public.families for each row execute function private.set_updated_at();
create trigger trg_members_updated before update on public.member_profiles for each row execute function private.set_updated_at();
create trigger trg_invitations_updated before update on public.invitations for each row execute function private.set_updated_at();
create trigger trg_matrimonial_updated before update on public.matrimonial_profiles for each row execute function private.set_updated_at();
create trigger trg_news_updated before update on public.news_articles for each row execute function private.set_updated_at();
create trigger trg_applications_updated before update on public.applications for each row execute function private.set_updated_at();
