export type Lang = 'en' | 'gu';

export type AppRole =
  | 'super_admin'
  | 'main_admin'
  | 'committee_admin'
  | 'family_rep'
  | 'content_editor'
  | 'matrimonial_member'
  | 'verified_member'
  | 'pending_member';

export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended' | 'deceased';
export type ContentStatus = 'draft' | 'pending' | 'scheduled' | 'approved' | 'published' | 'rejected' | 'archived';
export type VisibilityScope = 'public' | 'members_only' | 'selected_groups' | 'private';

export interface Zone {
  id: string;
  slug: string;
  name_en: string;
  name_gu: string;
  historical_2022_families: number;
  historical_2022_members: number;
}

export interface AffiliatedOrg {
  id: string;
  org_type: 'main_panch' | 'affiliated_trust' | 'joint_institution' | 'youth_forum' | 'women_forum' | 'hostel' | 'temple' | 'dharamshala';
  name_en: string;
  name_gu: string;
  city: string;
  bank_details_public: boolean;
  is_verified: boolean;
}

export interface PrivacySettings {
  phone: 'private' | 'members_only' | 'public';
  email: 'private' | 'members_only' | 'public';
  address: 'private' | 'members_only' | 'public';
  photo: 'private' | 'members_only' | 'public';
  blood_group: 'private' | 'members_only' | 'public';
}

export interface MemberProfile {
  id: string;
  member_code: string;
  family_id: string;
  family_code: string;
  full_name_en: string;
  full_name_gu?: string;
  gender: 'male' | 'female' | 'other';
  dob?: string;
  dob_precision: 'full' | 'month_year' | 'year';
  father_name: string;
  mother_name: string;
  spouse_name?: string;
  relation_to_head: string;
  marital_status: 'single' | 'engaged' | 'married' | 'widowed' | 'divorced';
  blood_group: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'unknown';
  education?: string;
  occupation_type?: string;
  business_name?: string;
  business_address?: string;
  native_village: string;
  current_city: string;
  sub_area?: string;
  current_state?: string;
  pincode?: string;
  zone_slug: string;
  gotra: string;
  sasara_details?: string;
  mobile_number?: string;
  email?: string;
  residential_address?: string;
  is_minor?: boolean;
  guardian_consent_verified?: boolean;
  privacy_settings: PrivacySettings;
  status: VerificationStatus;
  created_at: string;
}

export interface FamilyRecord {
  id: string;
  family_code: string;
  head_name_en: string;
  head_name_gu?: string;
  zone_slug: string;
  sub_area: string;
  native_village: string;
  gotra: string;
  sasara_full_name?: string;
  sasara_gotra?: string;
  sasara_village?: string;
  current_city: string;
  current_state?: string;
  pincode?: string;
  family_phone?: string;
  residential_address?: string;
  qr_token: string;
  verification_status: VerificationStatus;
  created_at: string;
}

export interface FamilyRelationship {
  id: string;
  person_a_id: string;
  person_b_id: string;
  relation: 'parent_child' | 'spouse' | 'adoptive_parent' | 'guardian';
  marriage_date?: string;
  approval_status: ContentStatus;
}

export interface Invitation {
  id: string;
  slug: string;
  title_en: string;
  title_gu?: string;
  category: 'marriage' | 'engagement' | 'birthday' | 'baby_shower' | 'anniversary' | 'religious' | 'housewarming' | 'community_gathering' | 'other';
  host_name: string;
  family_code?: string;
  description_en: string;
  description_gu?: string;
  event_date: string;
  event_time?: string;
  venue: string;
  city: string;
  maps_url?: string;
  contact_person: string;
  contact_phone: string;
  visibility: VisibilityScope;
  status: ContentStatus;
  created_at: string;
  rsvps: { id: string; guest_name: string; attending: boolean; guest_count: number; note?: string }[];
}

export interface ShokSandesh {
  id: string;
  slug: string;
  deceased_name_en: string;
  deceased_name_gu?: string;
  father_name?: string;
  spouse_name?: string;
  family_name: string;
  native_village?: string;
  current_residence?: string;
  date_of_passing: string;
  besna_date?: string;
  besna_time?: string;
  besna_venue?: string;
  maps_url?: string;
  contact_person: string;
  contact_phone: string;
  message_en: string;
  message_gu?: string;
  visibility: VisibilityScope;
  status: ContentStatus;
  created_at: string;
}

export interface MatrimonialProfile {
  id: string;
  profile_code: string;
  owner_user_id: string;
  full_name: string;
  gender: 'bride' | 'groom';
  dob: string;
  height_cm: number;
  marital_status: 'single' | 'divorced' | 'widowed';
  native_village: string;
  current_city: string;
  gotra: string;
  qualification: string;
  university?: string;
  occupation: string;
  company?: string;
  annual_income_band?: string;
  father_name: string;
  father_occupation?: string;
  mother_name: string;
  mother_occupation?: string;
  siblings_summary?: string;
  family_background?: string;
  about_me?: string;
  preferred_age_min: number;
  preferred_age_max: number;
  preferred_education?: string;
  preferred_location?: string;
  contact_phone: string;
  phone_hidden: boolean;
  photo_visibility: 'verified_matrimonial' | 'accepted_only' | 'hidden';
  profile_visibility: 'verified_matrimonial' | 'hidden';
  status: 'pending' | 'verified' | 'paused' | 'suspended' | 'deactivated';
  created_at: string;
}

export interface MatrimonialInterest {
  id: string;
  sender_profile_id: string;
  target_profile_id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  sender_share_contact: boolean;
  target_share_contact: boolean;
  message?: string;
  created_at: string;
}

export interface NewsArticle {
  id: string;
  slug: string;
  category: string;
  title_en: string;
  title_gu: string;
  summary_en: string;
  summary_gu: string;
  body_en: string;
  body_gu: string;
  cover_image_url?: string;
  author_name: string;
  is_featured?: boolean;
  status: ContentStatus;
  published_at: string;
}

export interface SamajEvent {
  id: string;
  slug: string;
  title_en: string;
  title_gu: string;
  category: 'religious' | 'educational' | 'community_meeting' | 'youth' | 'social' | 'cultural';
  description_en: string;
  description_gu: string;
  image_url?: string;
  event_date: string;
  start_time: string;
  venue: string;
  city: string;
  organizer: string;
  contact_info: string;
  maps_url?: string;
  status: ContentStatus;
  registered_user_ids: string[];
}

export interface ScholarshipItem {
  id: string;
  slug: string;
  title_en: string;
  title_gu: string;
  provider_type: 'samaj_trust' | 'affiliated_fund' | 'external_jain' | 'government';
  eligibility_en: string;
  eligibility_gu: string;
  deadline?: string;
  external_url?: string;
  accepts_online_application: boolean;
}

export interface ScholarshipApplication {
  id: string;
  scholarship_id: string;
  scholarship_title: string;
  applicant_name: string;
  academic_year: string;
  institution_name: string;
  course_name: string;
  percentage_or_cgpa: string;
  statement: string;
  attachment_name?: string;
  status: 'submitted' | 'under_review' | 'needs_info' | 'approved' | 'rejected';
  reviewer_note?: string;
  submitted_by_user_id: string;
  created_at: string;
}

export interface DownloadDoc {
  id: string;
  title_en: string;
  title_gu: string;
  category:
    | 'samaj_documents'
    | 'bandharan'
    | 'family_forms'
    | 'membership_forms'
    | 'scholarship_forms'
    | 'jivan_surbhi'
    | 'kutumb_suraksha'
    | 'utkarsh_fund'
    | 'sahay_forms'
    | 'meeting_documents'
    | 'balance_sheets'
    | 'publications';
  description_en: string;
  description_gu: string;
  version_label: string;
  published_date: string;
  access_level: VisibilityScope;
  external_source_url?: string;
}

export interface AuditLogEntry {
  id: string;
  actor_email: string;
  actor_role: AppRole;
  action: string;
  target: string;
  summary: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  category: 'invitation' | 'announcement' | 'death_notice' | 'event' | 'matrimonial' | 'family_update' | 'application' | 'system';
  title_en: string;
  title_gu: string;
  body_en: string;
  body_gu: string;
  action_url?: string;
  is_read: boolean;
  created_at: string;
}

export interface AuthSession {
  user_id: string;
  email: string;
  full_name: string;
  role: AppRole;
  family_code?: string;
  member_status: VerificationStatus;
  matrimonial_eligible: boolean;
  is_sandbox: boolean;
}

export interface DataRequestItem {
  id: string;
  user_id: string;
  request_type: 'correction' | 'export' | 'deletion';
  details: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  contact: string;
  message: string;
  created_at: string;
}

export interface MatrimonialReport {
  id: string;
  reporter_user_id: string;
  reported_profile_id: string;
  reported_profile_code: string;
  reason: string;
  status: 'pending' | 'resolved';
  created_at: string;
}

export interface UserSettingsState {
  phoneVisibility: 'private' | 'members_only';
  addressVisibility: 'private' | 'members_only';
  bloodGroupVisibility: 'private' | 'members_only';
  notificationCategories: Record<string, boolean>;
}
