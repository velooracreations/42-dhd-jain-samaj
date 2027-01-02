import type {
  AffiliatedOrg,
  AuditLogEntry,
  AuthSession,
  ContactInquiry,
  DataRequestItem,
  DownloadDoc,
  FamilyRecord,
  FamilyRelationship,
  Invitation,
  MatrimonialInterest,
  MatrimonialProfile,
  MatrimonialReport,
  MemberProfile,
  NewsArticle,
  NotificationItem,
  SamajEvent,
  ScholarshipApplication,
  ShokSandesh,
  UserSettingsState,
} from './types';
import { AFFILIATED_ORGS, DOWNLOAD_CATALOG } from './verifiedData';
import { supabase, isSupabaseConfigured } from './supabase';

const STORAGE_KEY = '42dhd_samaj_state_v1';

export interface PlatformState {
  session: AuthSession | null;
  dbStatus: 'checking' | 'live' | 'schema_pending' | 'offline';
  families: FamilyRecord[];
  members: MemberProfile[];
  relationships: FamilyRelationship[];
  invitations: Invitation[];
  shokSandesh: ShokSandesh[];
  matrimonialProfiles: MatrimonialProfile[];
  matrimonialInterests: MatrimonialInterest[];
  matrimonialShortlist: string[];
  news: NewsArticle[];
  events: SamajEvent[];
  applications: ScholarshipApplication[];
  downloads: DownloadDoc[];
  orgs: AffiliatedOrg[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  dataRequests: DataRequestItem[];
  contactInquiries: ContactInquiry[];
  matrimonialReports: MatrimonialReport[];
  userSettings: UserSettingsState;
  publicBankDetailsEnabled: boolean;
}

// Initial state contains ONLY verified public metadata and institutional announcements.
// ZERO fake member phone numbers, ZERO fabricated committee names, ZERO fake community statistics!
const INITIAL_NEWS: NewsArticle[] = [
  {
    id: 'news-platform-launch',
    slug: 'digital-samaj-platform-launch',
    category: 'Important Announcements',
    title_en: 'Next-Generation Digital Samaj Platform & E-Vastipatrak Architecture',
    title_gu: 'નવી પેઢીનું ડિજિટલ સમાજ પ્લેટફોર્મ અને ઈ-વસ્તીપત્રક',
    summary_en:
      'Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj is transitioning to a secure, bilingual (Gujarati & English) community platform integrating E-Vastipatrak, family trees, verified invitations, Shok Sandesh, and private matrimonial services.',
    summary_gu:
      '૪૨ દશા હુમ્મડ જૈન ચોખલા પંચ હવે સુરક્ષિત, દ્વિભાષી (ગુજરાતી અને અંગ્રેજી) ડિજિટલ પ્લેટફોર્મ તરફ આગળ વધી રહ્યું છે.',
    body_en:
      'Designed in alignment with Shree Betalis Dasha Hummad Digamber Jain Chokhla Panch Mumukshu Samaj Trust principles of Unity, Cooperation, and Growth, this platform replaces fragmented lists with committee-verified records, strict member privacy controls, and DPDP-compliant consent workflows.\n\nNo personal records from the printed Vastipatrak PDFs are published publicly. Families will verify and update their own records through authorized login or approved Family Representatives.',
    body_gu:
      'એકતા, સહકાર અને વિકાસના સિદ્ધાંતો અનુસાર આ પ્લેટફોર્મ ચકાસાયેલ રેકોર્ડ, કડક ગોપનીયતા નિયંત્રણો અને DPDP સંમતિ પ્રક્રિયા સાથે તૈયાર કરવામાં આવ્યું છે.\n\nમુદ્રિત વસ્તીપત્રકમાંથી કોઈપણ અંગત વિગતો જાહેર કરવામાં આવશે નહીં. પરિવારો અધિકૃત લૉગિન દ્વારા પોતાની વિગતોની ચકાસણી અને અપડેટ કરી શકશે.',
    cover_image_url: '/images/community-gathering.webp',
    author_name: 'Digital Platform Office',
    is_featured: true,
    status: 'published',
    published_at: '2026-12-20',
  },
  {
    id: 'news-scholarship-hub',
    slug: 'education-and-scholarship-portal-info',
    category: 'Educational Updates',
    title_en: 'Centralized Access to Samaj Scholarships & External Schemes',
    title_gu: 'સમાજ શિષ્યવૃત્તિ અને શૈક્ષણિક સહાય માટે કેન્દ્રીય માહિતી',
    summary_en:
      'Explore Jain Kelvani Mandal, Talod Scholarship Funds, Stree Kelavni Fund, and referenced external schemes including JITO, MYSY, and NMMS in one organized resource center.',
    summary_gu:
      'જૈન કેળવણી મંડળ, તલોદ સ્કોલરશીપ ફંડ, સ્ત્રી કેળવણી ફંડ તથા JITO, MYSY અને NMMS જેવી યોજનાઓની એક જ સ્થળે માહિતી.',
    body_en:
      'All educational assistance notices, Shield Puraskar forms, and renewal guidelines are organized inside our Education & Scholarships section. Verified students will be able to submit supporting documents privately to authorized trustees once approved PDF cycles are uploaded.',
    body_gu:
      'તમામ શૈક્ષણિક સહાય સૂચનાઓ અને શીલ્ડ પુરસ્કાર ફોર્મની વિગતો શિક્ષણ અને શિષ્યવૃત્તિ વિભાગમાં વ્યવસ્થિત કરવામાં આવી છે.',
    cover_image_url: '/images/education-heritage.webp',
    author_name: 'Education & Welfare Desk',
    is_featured: false,
    status: 'published',
    published_at: '2026-12-15',
  },
];

export const defaultPlatformState: PlatformState = {
  session: null,
  dbStatus: isSupabaseConfigured ? 'checking' : 'offline',
  families: [],
  members: [],
  relationships: [],
  invitations: [],
  shokSandesh: [],
  matrimonialProfiles: [],
  matrimonialInterests: [],
  matrimonialShortlist: [],
  news: INITIAL_NEWS,
  events: [],
  applications: [],
  downloads: DOWNLOAD_CATALOG,
  orgs: AFFILIATED_ORGS,
  notifications: [],
  auditLogs: [],
  dataRequests: [],
  contactInquiries: [],
  matrimonialReports: [],
  userSettings: {
    phoneVisibility: 'private',
    addressVisibility: 'members_only',
    bloodGroupVisibility: 'members_only',
    notificationCategories: {
      invitations: true,
      announcements: true,
      shokSandesh: true,
      events: true,
      matrimonial: true,
      scholarships: true,
    },
  },
  publicBankDetailsEnabled: false,
};

export function loadPersistedState(): PlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultPlatformState;
    const parsed = JSON.parse(raw) as Partial<PlatformState>;
    // Drop any retired dummy/sandbox session or legacy demo audit entries
    const cleanSession = parsed.session && parsed.session.is_sandbox ? null : parsed.session ?? null;
    const cleanAuditLogs = (parsed.auditLogs || []).filter(
      (log) =>
        log.action !== 'SANDBOX_LOAD' &&
        !String(log.actor_email || '').endsWith('@demo.42dhd.local') &&
        !String(log.summary || '').includes('(Sandbox)')
    );
    return {
      ...defaultPlatformState,
      ...parsed,
      session: cleanSession,
      auditLogs: cleanAuditLogs,
      downloads: parsed.downloads?.length ? parsed.downloads : DOWNLOAD_CATALOG,
      orgs: parsed.orgs?.length ? parsed.orgs : AFFILIATED_ORGS,
      news: parsed.news?.length ? parsed.news : INITIAL_NEWS,
    };
  } catch {
    return defaultPlatformState;
  }
}

export function persistState(state: PlatformState): void {
  try {
    // Never cache live Supabase member/family PII inside browser localStorage
    const isLiveAuth = Boolean(state.session && !state.session.is_sandbox && state.dbStatus === 'live');
    const toStore: PlatformState = isLiveAuth
      ? { ...state, families: [], members: [], relationships: [] }
      : state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
  } catch {
    // Ignore storage quota issues safely
  }
}

// Explicit probe to verify whether the Supabase tables have been deployed to gjldldvmhhfjprxfayti yet
export async function probeSupabaseSchema(): Promise<'live' | 'schema_pending' | 'offline'> {
  if (!supabase) return 'offline';
  try {
    const { error } = await supabase.from('zones').select('id').limit(1);
    if (error) {
      // PGRST205 / 42P01 means table not yet created in SQL Editor
      return 'schema_pending';
    }
    return 'live';
  } catch {
    return 'offline';
  }
}

// Optional explicit Verification Sandbox records ONLY when a reviewer intentionally loads test records in Sandbox Mode.
// Clearly stamped "[TEST]" so zero fabricated data ever looks like real community members!
export function createExplicitSandboxFixtures(): Pick<
  PlatformState,
  'families' | 'members' | 'relationships' | 'invitations' | 'shokSandesh' | 'matrimonialProfiles' | 'events'
> {
  const f1: FamilyRecord = {
    id: 'fam-test-1',
    family_code: 'TEST-F001',
    head_name_en: '[TEST] Sample Head A',
    head_name_gu: '[પરીક્ષણ] નમૂના મુખ્ય સભ્ય A',
    zone_slug: 'ahmedabad',
    sub_area: 'Dhanap (Sandbox)',
    native_village: 'Mahiyal',
    gotra: 'Uttareshwar',
    sasara_full_name: '[TEST] Sample In-Laws Family',
    sasara_gotra: 'Budheshwar',
    sasara_village: 'Talod',
    current_city: 'Ahmedabad',
    residential_address: 'Sandbox Verification Address Only',
    qr_token: 'test-qr-001',
    verification_status: 'verified',
    created_at: '2026-12-20T00:00:00Z',
  };
  const m1: MemberProfile = {
    id: 'mem-test-1',
    member_code: 'TEST-M001',
    family_id: f1.id,
    family_code: f1.family_code,
    full_name_en: '[TEST] Grandparent Record (Gen 1)',
    full_name_gu: '[પરીક્ષણ] દાદા (પેઢી ૧)',
    gender: 'male',
    dob: '1948-05-10',
    dob_precision: 'year',
    father_name: '[TEST] Ancestor',
    mother_name: '[TEST] Ancestor Mother',
    spouse_name: '[TEST] Grandmother Record',
    relation_to_head: 'Head',
    marital_status: 'married',
    blood_group: 'O+',
    education: 'B.Com',
    occupation_type: 'Retired',
    native_village: 'Mahiyal',
    current_city: 'Ahmedabad',
    zone_slug: 'ahmedabad',
    gotra: 'Uttareshwar',
    mobile_number: '+91 00000 00001',
    email: 'sandbox-a@example.invalid',
    privacy_settings: { phone: 'private', email: 'members_only', address: 'members_only', photo: 'members_only', blood_group: 'members_only' },
    status: 'verified',
    created_at: '2026-12-20T00:00:00Z',
  };
  const m2: MemberProfile = {
    id: 'mem-test-2',
    member_code: 'TEST-M002',
    family_id: f1.id,
    family_code: f1.family_code,
    full_name_en: '[TEST] Grandmother Record (Gen 1)',
    full_name_gu: '[પરીક્ષણ] દાદી (પેઢી ૧)',
    gender: 'female',
    dob: '1952-08-01',
    dob_precision: 'year',
    father_name: '[TEST] Maternal Father',
    mother_name: '[TEST] Maternal Mother',
    spouse_name: '[TEST] Grandparent Record (Gen 1)',
    relation_to_head: 'Spouse',
    marital_status: 'married',
    blood_group: 'A+',
    education: 'Graduate',
    occupation_type: 'Homemaker',
    native_village: 'Talod',
    current_city: 'Ahmedabad',
    zone_slug: 'ahmedabad',
    gotra: 'Uttareshwar',
    privacy_settings: { phone: 'private', email: 'private', address: 'members_only', photo: 'members_only', blood_group: 'members_only' },
    status: 'verified',
    created_at: '2026-12-20T00:00:00Z',
  };
  const m3: MemberProfile = {
    id: 'mem-test-3',
    member_code: 'TEST-M003',
    family_id: f1.id,
    family_code: f1.family_code,
    full_name_en: '[TEST] Son Record (Gen 2)',
    full_name_gu: '[પરીક્ષણ] પુત્ર (પેઢી ૨)',
    gender: 'male',
    dob: '1976-03-14',
    dob_precision: 'full',
    father_name: '[TEST] Grandparent Record (Gen 1)',
    mother_name: '[TEST] Grandmother Record (Gen 1)',
    spouse_name: '[TEST] Daughter-in-law Record (Gen 2)',
    relation_to_head: 'Son',
    marital_status: 'married',
    blood_group: 'B+',
    education: 'CA',
    occupation_type: 'Professional',
    business_name: '[TEST] Sandbox Advisory',
    business_address: 'Ahmedabad',
    native_village: 'Mahiyal',
    current_city: 'Ahmedabad',
    zone_slug: 'ahmedabad',
    gotra: 'Uttareshwar',
    mobile_number: '+91 00000 00003',
    privacy_settings: { phone: 'members_only', email: 'members_only', address: 'members_only', photo: 'members_only', blood_group: 'members_only' },
    status: 'verified',
    created_at: '2026-12-20T00:00:00Z',
  };
  const m4: MemberProfile = {
    id: 'mem-test-4',
    member_code: 'TEST-M004',
    family_id: f1.id,
    family_code: f1.family_code,
    full_name_en: '[TEST] Daughter-in-law Record (Gen 2)',
    full_name_gu: '[પરીક્ષણ] પુત્રવધૂ (પેઢી ૨)',
    gender: 'female',
    dob: '1979-11-22',
    dob_precision: 'full',
    father_name: '[TEST] Father',
    mother_name: '[TEST] Mother',
    spouse_name: '[TEST] Son Record (Gen 2)',
    relation_to_head: 'Daughter-in-law',
    marital_status: 'married',
    blood_group: 'AB+',
    education: 'M.Sc',
    occupation_type: 'Service',
    native_village: 'Ujediya',
    current_city: 'Ahmedabad',
    zone_slug: 'ahmedabad',
    gotra: 'Uttareshwar',
    privacy_settings: { phone: 'private', email: 'private', address: 'members_only', photo: 'members_only', blood_group: 'members_only' },
    status: 'verified',
    created_at: '2026-12-20T00:00:00Z',
  };
  const m5: MemberProfile = {
    id: 'mem-test-5',
    member_code: 'TEST-M005',
    family_id: f1.id,
    family_code: f1.family_code,
    full_name_en: '[TEST] Grandchild Record (Gen 3)',
    full_name_gu: '[પરીક્ષણ] પૌત્રી (પેઢી ૩)',
    gender: 'female',
    dob: '2004-06-18',
    dob_precision: 'full',
    father_name: '[TEST] Son Record (Gen 2)',
    mother_name: '[TEST] Daughter-in-law Record (Gen 2)',
    relation_to_head: 'Granddaughter',
    marital_status: 'single',
    blood_group: 'O+',
    education: 'B.Tech',
    occupation_type: 'Student',
    native_village: 'Mahiyal',
    current_city: 'Mumbai',
    zone_slug: 'mumbai',
    gotra: 'Uttareshwar',
    privacy_settings: { phone: 'private', email: 'private', address: 'private', photo: 'members_only', blood_group: 'members_only' },
    status: 'verified',
    created_at: '2026-12-20T00:00:00Z',
  };
  return {
    families: [f1],
    members: [m1, m2, m3, m4, m5],
    relationships: [
      { id: 'rel-1', person_a_id: m1.id, person_b_id: m2.id, relation: 'spouse', marriage_date: '1973-02-10', approval_status: 'approved' },
      { id: 'rel-2', person_a_id: m1.id, person_b_id: m3.id, relation: 'parent_child', approval_status: 'approved' },
      { id: 'rel-3', person_a_id: m2.id, person_b_id: m3.id, relation: 'parent_child', approval_status: 'approved' },
      { id: 'rel-4', person_a_id: m3.id, person_b_id: m4.id, relation: 'spouse', marriage_date: '2001-12-05', approval_status: 'approved' },
      { id: 'rel-5', person_a_id: m3.id, person_b_id: m5.id, relation: 'parent_child', approval_status: 'approved' },
    ],
    invitations: [
      {
        id: 'inv-test-1',
        slug: 'test-community-gathering-preview',
        title_en: '[TEST PREVIEW] Sample Religious Gathering Invitation',
        title_gu: '[પરીક્ષણ] નમૂના ધાર્મિક મેળાવડો આમંત્રણ',
        category: 'religious',
        host_name: '[TEST] Sandbox Host Family',
        family_code: 'TEST-F001',
        description_en: 'This preview card verifies the invitation detail URL, countdown timer, RSVP modal, printable card, and WhatsApp sharing formatter.',
        description_gu: 'આ પરીક્ષણ આમંત્રણ RSVP, કાઉન્ટડાઉન અને WhatsApp શેરિંગ ચકાસવા માટે છે.',
        event_date: '2027-02-14',
        event_time: '10:30',
        venue: 'Sample Heritage Hall, Gandhinagar (Preview)',
        city: 'Gandhinagar',
        maps_url: 'https://www.google.com/maps/search/?api=1&query=Chaitanyadham+Dhanap+Gandhinagar',
        contact_person: '[TEST] Coordinator',
        contact_phone: '+91 00000 00000',
        visibility: 'public',
        status: 'approved',
        created_at: '2026-12-21T00:00:00Z',
        rsvps: [],
      },
    ],
    shokSandesh: [
      {
        id: 'shok-test-1',
        slug: 'test-shok-sandesh-workflow',
        deceased_name_en: '[TEST PREVIEW] Shok Sandesh Format Verification',
        deceased_name_gu: '[પરીક્ષણ] શોક સંદેશ નમૂના ચકાસણી',
        family_name: '[TEST] Sandbox Family',
        native_village: 'Mahiyal',
        current_residence: 'Ahmedabad (Sandbox)',
        date_of_passing: '2026-12-18',
        besna_date: '2026-12-21',
        besna_time: '4:00 PM to 5:30 PM',
        besna_venue: 'Sample Prayer Hall (Preview Only)',
        contact_person: '[TEST] Family Contact',
        contact_phone: '+91 00000 00000',
        message_en: 'This dignified monochrome notice is strictly a workflow preview verifying Besna layout, print styles, and respectful WhatsApp formatting with zero ads or animations.',
        message_gu: 'આ સાદગીપૂર્ણ નમૂનો માત્ર શોક સંદેશ ડિઝાઇન અને પ્રિન્ટ વ્યવસ્થા ચકાસવા માટે છે.',
        visibility: 'public',
        status: 'approved',
        created_at: '2026-12-18T00:00:00Z',
      },
    ],
    matrimonialProfiles: [
      {
        id: 'mat-test-1',
        profile_code: 'TEST-MAT-01',
        owner_user_id: 'sandbox-other-1',
        full_name: '[TEST] Sample Bride Profile',
        gender: 'bride',
        dob: '1997-04-12',
        height_cm: 162,
        marital_status: 'single',
        native_village: 'Talod',
        current_city: 'Ahmedabad',
        gotra: 'Budheshwar',
        qualification: 'MBA (Finance)',
        university: 'Gujarat University',
        occupation: 'Financial Analyst',
        company: 'Sandbox Corp',
        father_name: '[TEST] Father A',
        mother_name: '[TEST] Mother A',
        siblings_summary: '1 younger brother (Preview)',
        family_background: 'Sandbox verification profile demonstrating default hidden phone and mutual-consent reveal.',
        preferred_age_min: 27,
        preferred_age_max: 32,
        preferred_education: 'Graduate / Post-Graduate',
        preferred_location: 'Ahmedabad, Mumbai',
        contact_phone: '+91 00000 99991',
        phone_hidden: true,
        photo_visibility: 'accepted_only',
        profile_visibility: 'verified_matrimonial',
        status: 'verified',
        created_at: '2026-12-19T00:00:00Z',
      },
      {
        id: 'mat-test-2',
        profile_code: 'TEST-MAT-02',
        owner_user_id: 'sandbox-other-2',
        full_name: '[TEST] Sample Groom Profile',
        gender: 'groom',
        dob: '1995-09-20',
        height_cm: 175,
        marital_status: 'single',
        native_village: 'Mahiyal',
        current_city: 'Mumbai',
        gotra: 'Uttareshwar',
        qualification: 'Chartered Accountant',
        university: 'ICAI',
        occupation: 'Senior Consultant',
        company: 'Sandbox Advisory',
        father_name: '[TEST] Father B',
        mother_name: '[TEST] Mother B',
        siblings_summary: '1 sister married (Preview)',
        family_background: 'Sandbox verification profile.',
        preferred_age_min: 25,
        preferred_age_max: 30,
        preferred_education: 'Any Graduate',
        preferred_location: 'Mumbai, Ahmedabad, Pune',
        contact_phone: '+91 00000 99992',
        phone_hidden: true,
        photo_visibility: 'accepted_only',
        profile_visibility: 'verified_matrimonial',
        status: 'verified',
        created_at: '2026-12-19T00:00:00Z',
      },
    ],
    events: [
      {
        id: 'evt-test-1',
        slug: 'test-annual-samaj-sammelan',
        title_en: '[TEST PREVIEW] Annual Samaj Family Sammelan',
        title_gu: '[પરીક્ષણ] વાર્ષિક સમાજ પરિવાર સંમેલન',
        category: 'social',
        description_en: 'Preview event testing RSVP registration, Google Calendar export, and bilingual card presentation.',
        description_gu: 'RSVP નોંધણી અને Google Calendar એક્સપોર્ટ ચકાસવા માટેનો પરીક્ષણ કાર્યક્રમ.',
        image_url: '/images/community-gathering.webp',
        event_date: '2027-03-07',
        start_time: '09:30',
        venue: 'Chaitanyadham Campus, Dhanap (Preview)',
        city: 'Gandhinagar',
        organizer: 'Sandbox Event Desk',
        contact_info: '42jainsetu@gmail.com',
        maps_url: 'https://www.google.com/maps/search/?api=1&query=Chaitanyadham+Dhanap+Gandhinagar',
        status: 'published',
        registered_user_ids: [],
      },
    ],
  };
}
