import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  AppRole,
  AuditLogEntry,
  AuthSession,
  ContactInquiry,
  DataRequestItem,
  FamilyRecord,
  FamilyRelationship,
  Invitation,
  Lang,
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
} from '@/lib/types';
import {
  createExplicitSandboxFixtures,
  loadPersistedState,
  persistState,
  probeSupabaseSchema,
  type PlatformState,
} from '@/lib/store';
import { supabase } from '@/lib/supabase';

interface ToastMsg {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  seniorFont: boolean;
  toggleSeniorFont: () => void;
  state: PlatformState;
  toasts: ToastMsg[];
  notify: (text: string, tone?: ToastMsg['tone']) => void;
  loginSandbox: (role: AppRole, email?: string, fullName?: string) => void;
  loginWithSupabase: (email: string, password: string) => Promise<{ ok: boolean; message: string; role?: AppRole }>;
  loginWithGoogle: () => Promise<{ ok: boolean; message: string }>;
  registerWithSupabase: (
    email: string,
    password: string,
    fullName: string,
    meta?: Record<string, string | boolean | undefined>
  ) => Promise<{ ok: boolean; message: string; needsEmailConfirm?: boolean }>;
  resetPassword: (email: string) => Promise<{ ok: boolean; message: string }>;
  registerMember: (data: {
    fullName: string;
    email: string;
    mobile: string;
    dob: string;
    gender: 'male' | 'female' | 'other';
    fatherName: string;
    motherName: string;
    nativeVillage: string;
    currentCity: string;
    zoneSlug: string;
    gotra: string;
    familyCode: string;
    address: string;
    areaName?: string;
    stateName?: string;
    pincode?: string;
    countryName?: string;
    dpdpConsent: boolean;
    isMinor: boolean;
    guardianConsent: boolean;
  }) => void;
  logout: (globalScope?: boolean) => Promise<void>;
  refreshSession: () => Promise<void>;
  loadSandboxPreviewData: () => void;
  clearSandboxPreviewData: () => void;
  updateMemberStatus: (id: string, status: MemberProfile['status']) => void;
  deleteMember: (id: string, deleteEmptyFamily?: boolean) => Promise<{ ok: boolean; message: string }>;
  approveRelationship: (id: string) => void;
  addRelationship: (personA: string, personB: string, relation: 'parent_child' | 'spouse' | 'adoptive_parent' | 'guardian', marriageDate?: string) => void;
  submitInvitation: (inv: Omit<Invitation, 'id' | 'status' | 'created_at' | 'rsvps' | 'submitted_by'>) => void;
  updateInvitationStatus: (id: string, status: Invitation['status']) => void;
  rsvpInvitation: (id: string, rsvp: { guest_name: string; attending: boolean; guest_count: number; note?: string }) => void;
  submitShok: (item: Omit<ShokSandesh, 'id' | 'status' | 'created_at' | 'submitted_by'>) => void;
  updateShokStatus: (id: string, status: ShokSandesh['status']) => void;
  submitMatrimonial: (p: Omit<MatrimonialProfile, 'id' | 'profile_code' | 'status' | 'created_at'>) => void;
  updateMatrimonialStatus: (id: string, status: MatrimonialProfile['status']) => void;
  reportMatrimonialProfile: (profileId: string, profileCode: string, reason: string) => void;
  toggleShortlist: (profileId: string) => void;
  expressInterest: (senderId: string, targetId: string, message: string, shareContact: boolean) => void;
  respondInterest: (interestId: string, status: MatrimonialInterest['status'], shareContact: boolean) => void;
  addEvent: (ev: Omit<SamajEvent, 'id' | 'registered_user_ids'>) => void;
  deleteEvent: (id: string) => void;
  toggleEventRsvp: (eventId: string) => void;
  submitScholarshipApp: (app: Omit<ScholarshipApplication, 'id' | 'status' | 'created_at'>) => void;
  updateScholarshipStatus: (id: string, status: ScholarshipApplication['status'], note?: string) => void;
  addNewsArticle: (article: Omit<NewsArticle, 'id'>) => void;
  deleteNewsArticle: (id: string) => void;
  importBulkMembers: (rows: MemberProfile[], newFamilies: FamilyRecord[], newRelationships?: FamilyRelationship[]) => number;
  togglePublicBankDetails: () => void;
  updateUserSettings: (patch: Partial<UserSettingsState>) => void;
  submitContactInquiry: (inquiry: Omit<ContactInquiry, 'id' | 'created_at'>) => void;
  submitDataRequest: (type: DataRequestItem['request_type'], details: string) => void;
  resolveDataRequest: (id: string, status: 'approved' | 'rejected') => void;
  resolveMatrimonialReport: (id: string, action: 'dismiss' | 'suspend') => void;
  addAudit: (action: string, target: string, summary: string) => void;
  markNotificationRead: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

// Paginate PostgREST queries cleanly past Supabase's default 1,000-row cap
async function fetchAllRows<T>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
  pageSize = 1000
): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await fetchPage(from, from + pageSize - 1);
    if (error) {
      console.error('Supabase directory page fetch error:', error);
      throw error;
    }
    if (!data || data.length === 0) break;
    all.push(...data);
    if (data.length < pageSize) break;
  }
  return all;
}

async function fetchLiveDirectoryFromSupabase(): Promise<{
  families: FamilyRecord[];
  members: MemberProfile[];
  relationships: FamilyRelationship[];
} | null> {
  if (!supabase) return null;
  const client = supabase;
  try {
    const [zonesRes, gotrasRes, rawFamilies, rawMembers, rawLinks, rawRels] = await Promise.all([
      client.from('zones').select('id, slug'),
      client.from('gotra_records').select('id, name_en'),
      fetchAllRows<Record<string, unknown>>((a, b) =>
        client
          .from('families')
          .select(
            'id, family_code, head_name_en, head_name_gu, zone_id, sub_area, native_village_en, current_city, current_state, pincode, family_phone, residential_address, qr_token, verification_status, created_at'
          )
          .order('family_code', { ascending: true })
          .range(a, b)
      ),
      fetchAllRows<Record<string, unknown>>((a, b) =>
        client.rpc('get_masked_directory').order('member_code', { ascending: true }).range(a, b)
      ),
      fetchAllRows<Record<string, unknown>>((a, b) =>
        client
          .from('family_members')
          .select('family_id, member_id, relation_to_head_en, is_head')
          .order('member_id', { ascending: true })
          .range(a, b)
      ),
      fetchAllRows<Record<string, unknown>>((a, b) =>
        client
          .from('family_relationships')
          .select('id, person_a_id, person_b_id, relation, marriage_date, approval_status')
          .order('id', { ascending: true })
          .range(a, b)
      ),
    ]);

    const zoneSlugById = new Map<string, string>(
      ((zonesRes.data || []) as { id: string; slug: string }[]).map((z) => [z.id, z.slug])
    );
    const gotraNameById = new Map<string, string>(
      ((gotrasRes.data || []) as { id: string; name_en: string }[]).map((g) => [g.id, g.name_en])
    );
    const familyById = new Map<string, Record<string, unknown>>();
    const families: FamilyRecord[] = rawFamilies.map((f) => {
      familyById.set(String(f.id), f);
      return {
        id: String(f.id),
        family_code: String(f.family_code || ''),
        head_name_en: String(f.head_name_en || ''),
        head_name_gu: f.head_name_gu ? String(f.head_name_gu) : undefined,
        zone_slug: zoneSlugById.get(String(f.zone_id || '')) || 'others-zone',
        sub_area: String(f.sub_area || ''),
        native_village: String(f.native_village_en || ''),
        gotra: '',
        current_city: String(f.current_city || ''),
        current_state: f.current_state ? String(f.current_state) : undefined,
        pincode: f.pincode ? String(f.pincode) : undefined,
        family_phone: f.family_phone ? String(f.family_phone) : undefined,
        residential_address: f.residential_address ? String(f.residential_address) : undefined,
        qr_token: String(f.qr_token || ''),
        verification_status: (f.verification_status as MemberProfile['status']) || 'pending',
        created_at: String(f.created_at || new Date().toISOString()),
      };
    });

    const relToHeadByMember = new Map<string, string>();
    rawLinks.forEach((lk) => {
      if (lk.member_id && lk.relation_to_head_en) {
        relToHeadByMember.set(String(lk.member_id), String(lk.relation_to_head_en));
      }
    });

    const members: MemberProfile[] = rawMembers.map((mp) => {
      const fam = familyById.get(String(mp.family_id || ''));
      const mobileDisplay = mp.mobile_display ? String(mp.mobile_display) : undefined;
      const emailDisplay = mp.email_display ? String(mp.email_display) : undefined;
      const addressDisplay = mp.address_display ? String(mp.address_display) : undefined;
      const bloodRaw = String(mp.blood_group || 'unknown');
      const bloodHidden = bloodRaw === 'hidden';
      const resolvedAddress =
        addressDisplay && addressDisplay !== 'hidden'
          ? addressDisplay
          : addressDisplay === 'hidden'
          ? undefined
          : fam?.residential_address
          ? String(fam.residential_address)
          : undefined;
      return {
        id: String(mp.id),
        member_code: String(mp.member_code || ''),
        family_id: String(mp.family_id || ''),
        family_code: fam ? String(fam.family_code || '') : '',
        full_name_en: String(mp.full_name_en || ''),
        full_name_gu: mp.full_name_gu ? String(mp.full_name_gu) : undefined,
        gender: (mp.gender as MemberProfile['gender']) || 'other',
        dob_precision: 'year',
        father_name: '',
        mother_name: '',
        relation_to_head: relToHeadByMember.get(String(mp.id)) || 'Head',
        marital_status: (mp.marital_status as MemberProfile['marital_status']) || 'married',
        blood_group: (bloodHidden ? 'unknown' : bloodRaw) as MemberProfile['blood_group'],
        education: mp.education ? String(mp.education) : undefined,
        occupation_type: mp.occupation_type ? String(mp.occupation_type) : undefined,
        business_name: mp.business_name ? String(mp.business_name) : undefined,
        native_village: String(mp.native_village || fam?.native_village_en || ''),
        current_city: String(mp.current_city || fam?.current_city || ''),
        sub_area: fam?.sub_area ? String(fam.sub_area) : undefined,
        current_state: fam?.current_state ? String(fam.current_state) : undefined,
        pincode: fam?.pincode ? String(fam.pincode) : undefined,
        zone_slug: zoneSlugById.get(String(fam?.zone_id || '')) || 'others-zone',
        gotra: gotraNameById.get(String(mp.gotra_id || '')) || '',
        mobile_number: mobileDisplay && mobileDisplay !== 'hidden' ? mobileDisplay : undefined,
        email: emailDisplay && emailDisplay !== 'hidden' ? emailDisplay : undefined,
        residential_address: resolvedAddress,
        privacy_settings: {
          phone: mobileDisplay === 'hidden' ? 'private' : 'members_only',
          email: emailDisplay === 'hidden' ? 'private' : 'members_only',
          address: addressDisplay === 'hidden' ? 'private' : 'members_only',
          photo: 'members_only',
          blood_group: bloodHidden ? 'private' : 'members_only',
        },
        status: (mp.status as MemberProfile['status']) || 'verified',
        created_at: new Date().toISOString(),
      };
    });

    const relationships: FamilyRelationship[] = rawRels.map((r) => ({
      id: String(r.id),
      person_a_id: String(r.person_a_id),
      person_b_id: String(r.person_b_id),
      relation: (r.relation as FamilyRelationship['relation']) || 'parent_child',
      marriage_date: r.marriage_date ? String(r.marriage_date) : undefined,
      approval_status: (r.approval_status as FamilyRelationship['approval_status']) || 'approved',
    }));

    return { families, members, relationships };
  } catch (err) {
    console.error('fetchLiveDirectoryFromSupabase failed:', err);
    return null;
  }
}

async function hydrateSupabaseSession(userId: string, email: string, fallbackName: string): Promise<AuthSession> {
  if (!supabase) {
    return {
      user_id: userId,
      email,
      full_name: fallbackName,
      role: 'pending_member',
      member_status: 'pending',
      matrimonial_eligible: false,
      is_sandbox: false,
    };
  }
  let role: AppRole = 'pending_member';
  let memberStatus: MemberProfile['status'] = 'pending';
  let familyCode: string | undefined;
  let fullName = fallbackName;

  try {
    const [{ data: roleRows }, { data: mp }] = await Promise.all([
      supabase.from('user_role_assignments').select('role_code').eq('user_id', userId),
      supabase.from('member_profiles').select('full_name_en, status, family_id').eq('user_id', userId).maybeSingle(),
    ]);
    const assigned = (roleRows || []).map((r) => r.role_code as AppRole);
    const priority: AppRole[] = [
      'super_admin',
      'main_admin',
      'committee_admin',
      'content_editor',
      'family_rep',
      'matrimonial_member',
      'verified_member',
      'pending_member',
    ];
    role = priority.find((p) => assigned.includes(p)) || (mp?.status === 'verified' ? 'verified_member' : 'pending_member');
    if (mp) {
      fullName = mp.full_name_en || fullName;
      memberStatus = (mp.status as MemberProfile['status']) || memberStatus;
      if (mp.family_id) {
        const { data: fam } = await supabase.from('families').select('family_code').eq('id', mp.family_id).maybeSingle();
        if (fam?.family_code) familyCode = fam.family_code;
      }
    }
    if (['super_admin', 'main_admin', 'committee_admin'].includes(role)) {
      memberStatus = 'verified';
    }
  } catch {
    // Keep restrictive fallback role if tables not ready
  }

  return {
    user_id: userId,
    email,
    full_name: fullName,
    role,
    family_code: familyCode,
    member_status: memberStatus,
    matrimonial_eligible: ['super_admin', 'main_admin', 'matrimonial_member'].includes(role),
    is_sandbox: false,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('42dhd_lang') === 'gu' ? 'gu' : 'en'));
  const [seniorFont, setSeniorFont] = useState<boolean>(() => localStorage.getItem('42dhd_senior_font') === '1');
  const [state, setState] = useState<PlatformState>(() => loadPersistedState());
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const notify = useCallback((text: string, tone: ToastMsg['tone'] = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('42dhd_lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('senior-font', seniorFont);
    localStorage.setItem('42dhd_senior_font', seniorFont ? '1' : '0');
  }, [seniorFont]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      persistState(state);
    }, 300);
    return () => window.clearTimeout(t);
  }, [state]);

  // Live schema probe + Supabase auth state listener
  useEffect(() => {
    let active = true;
    let lastHydratedUid: string | null = null;
    probeSupabaseSchema().then((status) => {
      if (active) setState((prev) => ({ ...prev, dbStatus: status }));
    });

    if (!supabase) return () => { active = false; };
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, supaSession) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        lastHydratedUid = null;
        setState((prev) =>
          prev.session && !prev.session.is_sandbox
            ? { ...prev, session: null, families: [], members: [], relationships: [] }
            : prev
        );
        return;
      }
      // Avoid redundant DB round-trips on token refresh / tab refocus for same user
      if (event === 'TOKEN_REFRESHED') return;
      if (supaSession?.user) {
        if (event === 'SIGNED_IN' && lastHydratedUid === supaSession.user.id) return;
        lastHydratedUid = supaSession.user.id;
        const hydrated = await hydrateSupabaseSession(
          supaSession.user.id,
          supaSession.user.email || '',
          (supaSession.user.user_metadata?.full_name as string) || 'Samaj Member'
        );
        if (active) setState((prev) => ({ ...prev, session: hydrated }));
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Automatically fetch RLS-protected directory rows when a real verified user logs in
  const liveSessionId = state.session && !state.session.is_sandbox ? state.session.user_id : null;
  const liveSessionVerified = Boolean(
    liveSessionId &&
      (state.session?.member_status === 'verified' ||
        ['super_admin', 'main_admin', 'committee_admin'].includes(state.session?.role || ''))
  );
  const fetchedDirUidRef = React.useRef<string | null>(null);
  useEffect(() => {
    if (!liveSessionId) {
      fetchedDirUidRef.current = null;
      return;
    }
    if (state.dbStatus !== 'live' || !liveSessionVerified) return;
    if (fetchedDirUidRef.current === liveSessionId) return;
    fetchedDirUidRef.current = liveSessionId;
    let active = true;
    fetchLiveDirectoryFromSupabase().then((data) => {
      if (!active) return;
      if (!data) {
        fetchedDirUidRef.current = null;
        return;
      }
      setState((prev) => ({
        ...prev,
        families: data.families,
        members: data.members,
        relationships: data.relationships,
      }));
    });
    return () => {
      active = false;
    };
  }, [state.dbStatus, liveSessionId, liveSessionVerified]);

  const pushAudit = (prev: PlatformState, action: string, target: string, summary: string): AuditLogEntry[] => [
    {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      actor_email: prev.session?.email || 'system',
      actor_role: prev.session?.role || 'pending_member',
      action,
      target,
      summary,
      created_at: new Date().toISOString(),
    },
    ...prev.auditLogs.slice(0, 199),
  ];

  const pushNotif = (
    prev: PlatformState,
    userId: string,
    category: NotificationItem['category'],
    title_en: string,
    title_gu: string,
    body_en: string,
    body_gu: string,
    action_url?: string
  ): NotificationItem[] => [
    {
      id: `nt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      user_id: userId,
      category,
      title_en,
      title_gu,
      body_en,
      body_gu,
      action_url,
      is_read: false,
      created_at: new Date().toISOString(),
    },
    ...prev.notifications.slice(0, 49),
  ];

  const setLang = (l: Lang) => setLangState(l);
  const toggleSeniorFont = () => setSeniorFont((v) => !v);

  const loginSandbox = (role: AppRole, email?: string, fullName?: string) => {
    const session: AuthSession = {
      user_id: role === 'super_admin' ? 'sandbox-admin' : `sandbox-${role}`,
      email: email || (role === 'super_admin' ? '42jainsetu@gmail.com' : `${role}@sandbox.local`),
      full_name:
        fullName ||
        (role === 'super_admin'
          ? 'Platform Administrator (Sandbox)'
          : role === 'family_rep'
          ? 'Family Representative (Sandbox)'
          : 'Verified Member (Sandbox)'),
      role,
      family_code: 'TEST-F001',
      member_status: role === 'pending_member' ? 'pending' : 'verified',
      matrimonial_eligible: ['super_admin', 'main_admin', 'matrimonial_member', 'verified_member'].includes(role),
      is_sandbox: true,
    };
    setState((prev) => ({
      ...prev,
      session,
      auditLogs: pushAudit({ ...prev, session }, 'AUTH_LOGIN', 'session', `Signed in as ${role} (Sandbox)`),
    }));
    notify(lang === 'gu' ? 'સફળતાપૂર્વક લૉગિન થયું.' : `Signed in as ${role.replace('_', ' ')} (Sandbox).`);
  };

  const loginWithSupabase = async (email: string, password: string) => {
    if (!supabase) return { ok: false, message: 'Supabase client is not configured.' };
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return { ok: false, message: error?.message || 'Invalid email or password.' };
      }
      const hydrated = await hydrateSupabaseSession(
        data.user.id,
        data.user.email || email,
        (data.user.user_metadata?.full_name as string) || email.split('@')[0]
      );
      setState((prev) => ({
        ...prev,
        session: hydrated,
        families: [],
        members: [],
        relationships: [],
      }));
      notify(lang === 'gu' ? 'લૉગિન સફળ થયું.' : 'Signed in successfully.');
      return { ok: true, message: 'Signed in', role: hydrated.role };
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : 'Login error.' };
    }
  };

  const loginWithGoogle = async () => {
    if (!supabase) return { ok: false, message: 'Authentication service is not configured.' };
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (error) return { ok: false, message: error.message };
      return { ok: true, message: 'Redirecting to Google...' };
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : 'Google sign-in error.' };
    }
  };

  const registerWithSupabase: AppContextValue['registerWithSupabase'] = async (email, password, fullName, meta) => {
    if (!supabase) return { ok: false, message: 'Supabase client is not configured.' };
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, ...(meta || {}) },
          emailRedirectTo: `${window.location.origin}/verify`,
        },
      });
      if (error) return { ok: false, message: error.message };
      const needsEmailConfirm = !data.session;
      return {
        ok: true,
        needsEmailConfirm,
        message: needsEmailConfirm
          ? 'Account created! Please check your email inbox to confirm your address before signing in.'
          : 'Account created and signed in.',
      };
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : 'Registration error.' };
    }
  };

  const resetPassword = async (email: string) => {
    if (supabase && state.dbStatus === 'live') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) return { ok: false, message: error.message };
      return { ok: true, message: 'Password recovery link sent to your email.' };
    }
    return {
      ok: true,
      message: 'Sandbox mode: Password reset emails route through Supabase Auth once SQL migrations are live.',
    };
  };

  const registerMember: AppContextValue['registerMember'] = (data) => {
    const newMember: MemberProfile = {
      id: `mem-${Date.now()}`,
      member_code: `M-${String(state.members.length + 1).padStart(5, '0')}`,
      family_id: data.familyCode || `fam-${Date.now()}`,
      family_code: data.familyCode || 'PENDING-FAM',
      full_name_en: data.fullName,
      gender: data.gender,
      dob: data.dob,
      dob_precision: 'full',
      father_name: data.fatherName,
      mother_name: data.motherName,
      relation_to_head: 'Member',
      marital_status: 'single',
      blood_group: 'unknown',
      native_village: data.nativeVillage,
      current_city: data.currentCity,
      sub_area: data.areaName?.trim() || undefined,
      current_state:
        data.stateName?.trim()
          ? data.countryName && data.countryName.toLowerCase() !== 'india'
            ? `${data.stateName.trim()}, ${data.countryName.trim()}`
            : data.stateName.trim()
          : undefined,
      pincode: data.pincode?.trim() || undefined,
      zone_slug: data.zoneSlug || 'ahmedabad',
      gotra: data.gotra || 'Uttareshwar',
      mobile_number: data.mobile,
      email: data.email,
      residential_address: data.address,
      is_minor: data.isMinor,
      guardian_consent_verified: data.isMinor ? data.guardianConsent : true,
      privacy_settings: { phone: 'private', email: 'members_only', address: 'members_only', photo: 'members_only', blood_group: 'members_only' },
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      members: [newMember, ...prev.members],
      auditLogs: pushAudit(prev, 'MEMBER_REGISTER', newMember.member_code, `New pending registration for ${data.fullName}`),
    }));
    notify(
      lang === 'gu'
        ? 'નોંધણી સબમિટ થઈ. સમિતિની મંજૂરી બાદ એકાઉન્ટ સક્રિય થશે.'
        : 'Registration submitted! Your account stays pending until Admin verifies your details.'
    );
  };

  const logout = async (globalScope = false) => {
    if (supabase && state.session && !state.session.is_sandbox) {
      await supabase.auth.signOut({ scope: globalScope ? 'global' : 'local' }).catch(() => undefined);
    }
    setState((prev) => ({
      ...prev,
      session: null,
      auditLogs: globalScope ? pushAudit(prev, 'AUTH_LOGOUT_ALL', 'session', 'Signed out of all devices') : prev.auditLogs,
    }));
    notify(
      globalScope
        ? (lang === 'gu' ? 'તમામ ઉપકરણોમાંથી લૉગઆઉટ થયું.' : 'Signed out across all active sessions.')
        : (lang === 'gu' ? 'તમે લૉગઆઉટ થયા છો.' : 'Logged out from this session.'),
      'info'
    );
  };

  const loadSandboxPreviewData = () => {
    const fx = createExplicitSandboxFixtures();
    setState((prev) => ({
      ...prev,
      ...fx,
      auditLogs: pushAudit(prev, 'SANDBOX_LOAD', 'fixtures', 'Loaded clearly labeled [TEST] verification fixtures'),
    }));
    notify('Loaded [TEST] workflow preview records (not real community data).', 'info');
  };

  const clearSandboxPreviewData = () => {
    setState((prev) => ({
      ...prev,
      families: [],
      members: [],
      relationships: [],
      invitations: [],
      shokSandesh: [],
      matrimonialProfiles: [],
      matrimonialInterests: [],
      matrimonialShortlist: [],
      events: [],
    }));
    notify('Cleared sandbox preview records.', 'info');
  };

  const updateMemberStatus = (id: string, status: MemberProfile['status']) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, status } : m)),
      auditLogs: pushAudit(prev, 'MEMBER_STATUS', id, `Changed member status to ${status}`),
    }));
    notify(`Member status updated to ${status}.`);
  };

  const deleteMember: AppContextValue['deleteMember'] = async (id, deleteEmptyFamily = true) => {
    const role = state.session?.role;
    if (!role || !['super_admin', 'main_admin'].includes(role)) {
      const msg =
        lang === 'gu'
          ? 'ફક્ત સુપર એડમિન અથવા મુખ્ય એડમિન જ સભ્યને ડિલીટ કરી શકે છે.'
          : 'Only Super Admin or Main Admin can delete member records.';
      notify(msg, 'error');
      return { ok: false, message: msg };
    }

    const target = state.members.find((m) => m.id === id);
    if (!target) {
      return { ok: false, message: 'Member record not found.' };
    }

    const remainingInFamily = state.members.filter(
      (m) => m.family_id === target.family_id && m.id !== id
    );
    const shouldDeleteFamily = Boolean(deleteEmptyFamily && target.family_id && remainingInFamily.length === 0);

    if (supabase && state.session && !state.session.is_sandbox && state.dbStatus === 'live') {
      const { error: memErr } = await supabase.from('member_profiles').delete().eq('id', id);
      if (memErr) {
        console.error('Supabase member delete error:', memErr);
        notify(memErr.message || 'Unable to delete member record.', 'error');
        return { ok: false, message: memErr.message || 'Delete failed.' };
      }

      if (shouldDeleteFamily) {
        const { error: famErr } = await supabase.from('families').delete().eq('id', target.family_id);
        if (famErr) {
          console.error('Supabase empty family delete error:', famErr);
        }
      }
    }

    setState((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
      families: shouldDeleteFamily ? prev.families.filter((f) => f.id !== target.family_id) : prev.families,
      relationships: prev.relationships.filter((r) => r.person_a_id !== id && r.person_b_id !== id),
      auditLogs: pushAudit(
        prev,
        'MEMBER_DELETE',
        target.member_code,
        `Deleted member ${target.full_name_en}${shouldDeleteFamily ? ` and empty family ${target.family_code}` : ''}`
      ),
    }));

    const okMsg =
      lang === 'gu'
        ? `${target.full_name_gu || target.full_name_en} સફળતાપૂર્વક ડિલીટ થયા.`
        : `Deleted ${target.full_name_en}${shouldDeleteFamily ? ` and family ${target.family_code}` : ''}.`;
    notify(okMsg, 'info');
    return { ok: true, message: okMsg };
  };

  const approveRelationship = (id: string) => {
    setState((prev) => ({
      ...prev,
      relationships: prev.relationships.map((r) => (r.id === id ? { ...r, approval_status: 'approved' } : r)),
      auditLogs: pushAudit(prev, 'TREE_REL_APPROVE', id, 'Approved family tree relationship edge'),
    }));
    notify('Family tree relationship approved.');
  };

  const addRelationship: AppContextValue['addRelationship'] = (personA, personB, relation, marriageDate) => {
    const isAdmin = ['super_admin', 'main_admin', 'committee_admin'].includes(state.session?.role || '');
    const edge = {
      id: `rel-${Date.now()}`,
      person_a_id: personA,
      person_b_id: personB,
      relation,
      marriage_date: marriageDate,
      approval_status: (isAdmin ? 'approved' : 'pending') as 'approved' | 'pending',
    };
    setState((prev) => ({
      ...prev,
      relationships: [...prev.relationships, edge],
      auditLogs: pushAudit(prev, 'TREE_REL_ADD', edge.id, `Added ${relation} edge (${edge.approval_status})`),
    }));
    notify(isAdmin ? 'Relationship added to family tree.' : 'Relationship change submitted for Admin approval.');
  };

  const submitInvitation: AppContextValue['submitInvitation'] = (inv) => {
    const item: Invitation = {
      ...inv,
      id: `inv-${Date.now()}`,
      status: 'pending',
      created_at: new Date().toISOString(),
      rsvps: [],
    };
    setState((prev) => ({
      ...prev,
      invitations: [item, ...prev.invitations],
      auditLogs: pushAudit(prev, 'INVITATION_SUBMIT', item.slug, `Submitted invitation: ${item.title_en}`),
      notifications: pushNotif(
        prev,
        prev.session?.user_id || 'anon',
        'invitation',
        'Invitation Submitted for Review',
        'આમંત્રણ સમીક્ષા માટે મોકલવામાં આવ્યું',
        `"${item.title_en}" will appear once approved by an authorized administrator.`,
        `"${item.title_gu || item.title_en}" એડમિન મંજૂરી બાદ પ્રકાશિત થશે.`,
        '/invitations'
      ),
    }));
    notify('Invitation submitted! Awaiting Admin verification before circulation.');
  };

  const updateInvitationStatus = (id: string, status: Invitation['status']) => {
    let notifiedCount = 0;
    setState((prev) => {
      const target = prev.invitations.find((i) => i.id === id);
      const isFreshApproval = Boolean(target && status === 'approved' && target.status !== 'approved');
      const allowFanout = prev.userSettings.notificationCategories?.invitation !== false;
      const nextNotifications =
        isFreshApproval && target && allowFanout
          ? pushNotif(
              prev,
              prev.session?.user_id || 'broadcast',
              'invitation',
              `New Invitation: ${target.title_en}`,
              `નવું આમંત્રણ: ${target.title_gu || target.title_en}`,
              `From ${target.host_name} · ${target.event_date} · ${target.venue}`,
              `${target.host_name} પરિવાર તરફથી · ${target.event_date} · ${target.venue}`,
              `/invitations/${target.slug}`
            )
          : prev.notifications;
      if (isFreshApproval && allowFanout) notifiedCount = 1;
      return {
        ...prev,
        invitations: prev.invitations.map((i) => (i.id === id ? { ...i, status } : i)),
        notifications: nextNotifications,
        auditLogs: pushAudit(
          prev,
          'INVITATION_STATUS',
          id,
          isFreshApproval
            ? `Invitation approved & fanned out to opted-in in-portal members`
            : `Invitation marked ${status}`
        ),
      };
    });
    notify(
      notifiedCount > 0
        ? 'Invitation approved & in-portal notification fanned out to members.'
        : `Invitation status updated to ${status}.`
    );
  };

  const rsvpInvitation: AppContextValue['rsvpInvitation'] = (id, rsvp) => {
    setState((prev) => ({
      ...prev,
      invitations: prev.invitations.map((inv) =>
        inv.id === id ? { ...inv, rsvps: [...inv.rsvps, { id: `rsvp-${Date.now()}`, ...rsvp }] } : inv
      ),
    }));
    notify('RSVP recorded! Thank you.');
  };

  const submitShok: AppContextValue['submitShok'] = (item) => {
    const entry: ShokSandesh = {
      ...item,
      id: `shok-${Date.now()}`,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      shokSandesh: [entry, ...prev.shokSandesh],
      auditLogs: pushAudit(prev, 'SHOK_SUBMIT', entry.slug, 'Submitted Shok Sandesh pending verification'),
    }));
    notify('Shok Sandesh submitted for urgent Admin verification before publishing.');
  };

  const updateShokStatus = (id: string, status: ShokSandesh['status']) => {
    let fannedOut = false;
    setState((prev) => {
      const target = prev.shokSandesh.find((s) => s.id === id);
      const isFreshApproval = Boolean(target && status === 'approved' && target.status !== 'approved');
      const allowFanout = prev.userSettings.notificationCategories?.death_notice !== false;
      const nextNotifications =
        isFreshApproval && target && allowFanout
          ? pushNotif(
              prev,
              prev.session?.user_id || 'broadcast',
              'death_notice',
              `Shok Sandesh: ${target.deceased_name_en}`,
              `શોક સંદેશ: ${target.deceased_name_gu || target.deceased_name_en}`,
              `${target.family_name} · Passing: ${target.date_of_passing}`,
              `${target.family_name} · દુઃખદ અવસાન: ${target.date_of_passing}`,
              `/shok-sandesh/${target.slug}`
            )
          : prev.notifications;
      if (isFreshApproval && allowFanout) fannedOut = true;
      return {
        ...prev,
        shokSandesh: prev.shokSandesh.map((s) => (s.id === id ? { ...s, status } : s)),
        notifications: nextNotifications,
        auditLogs: pushAudit(
          prev,
          'SHOK_STATUS',
          id,
          isFreshApproval
            ? `Shok Sandesh approved & fanned out to opted-in in-portal members`
            : `Shok Sandesh marked ${status}`
        ),
      };
    });
    notify(
      fannedOut
        ? 'Shok Sandesh verified & dignified in-portal notification sent.'
        : `Shok Sandesh updated to ${status}.`
    );
  };

  const submitMatrimonial: AppContextValue['submitMatrimonial'] = (p) => {
    const entry: MatrimonialProfile = {
      ...p,
      id: `mat-${Date.now()}`,
      profile_code: `MAT-${new Date().getFullYear()}-${String(state.matrimonialProfiles.length + 1).padStart(3, '0')}`,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      matrimonialProfiles: [entry, ...prev.matrimonialProfiles],
      auditLogs: pushAudit(prev, 'MATRIMONIAL_CREATE', entry.profile_code, 'Created matrimonial profile (pending verification)'),
    }));
    notify('Matrimonial profile submitted for Admin verification. Phone remains hidden by default.');
  };

  const updateMatrimonialStatus = (id: string, status: MatrimonialProfile['status']) => {
    setState((prev) => ({
      ...prev,
      matrimonialProfiles: prev.matrimonialProfiles.map((m) => (m.id === id ? { ...m, status } : m)),
      auditLogs: pushAudit(prev, 'MATRIMONIAL_STATUS', id, `Matrimonial profile status -> ${status}`),
    }));
    notify(`Matrimonial profile marked ${status}.`);
  };

  const reportMatrimonialProfile = (profileId: string, profileCode: string, reason: string) => {
    const report: MatrimonialReport = {
      id: `rep-${Date.now()}`,
      reporter_user_id: state.session?.user_id || 'anon',
      reported_profile_id: profileId,
      reported_profile_code: profileCode,
      reason,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      matrimonialReports: [report, ...prev.matrimonialReports],
      auditLogs: pushAudit(prev, 'MATRIMONIAL_REPORT', profileCode, `Reported profile: ${reason}`),
    }));
    notify('Profile reported privately to administrators.', 'info');
  };

  const toggleShortlist = (profileId: string) => {
    setState((prev) => {
      const exists = prev.matrimonialShortlist.includes(profileId);
      return {
        ...prev,
        matrimonialShortlist: exists
          ? prev.matrimonialShortlist.filter((id) => id !== profileId)
          : [...prev.matrimonialShortlist, profileId],
      };
    });
    notify('Shortlist updated.', 'info');
  };

  const expressInterest = (senderId: string, targetId: string, message: string, shareContact: boolean) => {
    const exists = state.matrimonialInterests.find(
      (i) => i.sender_profile_id === senderId && i.target_profile_id === targetId
    );
    if (exists) {
      notify('Interest already sent to this profile.', 'info');
      return;
    }
    const entry: MatrimonialInterest = {
      id: `mint-${Date.now()}`,
      sender_profile_id: senderId,
      target_profile_id: targetId,
      status: 'pending',
      sender_share_contact: shareContact,
      target_share_contact: false,
      message,
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      matrimonialInterests: [entry, ...prev.matrimonialInterests],
      auditLogs: pushAudit(prev, 'MATRIMONIAL_INTEREST', targetId, 'Interest request sent'),
    }));
    notify('Interest expressed privately. Contact details stay hidden until mutual acceptance.');
  };

  const respondInterest = (interestId: string, status: MatrimonialInterest['status'], shareContact: boolean) => {
    setState((prev) => ({
      ...prev,
      matrimonialInterests: prev.matrimonialInterests.map((i) =>
        i.id === interestId ? { ...i, status, target_share_contact: shareContact } : i
      ),
      auditLogs: pushAudit(prev, 'MATRIMONIAL_RESPOND', interestId, `Interest marked ${status}`),
    }));
    notify(`Interest request ${status}.`);
  };

  const addEvent: AppContextValue['addEvent'] = (ev) => {
    const entry: SamajEvent = {
      ...ev,
      id: `evt-${Date.now()}`,
      registered_user_ids: [],
    };
    setState((prev) => {
      const allowFanout =
        entry.status === 'published' && prev.userSettings.notificationCategories?.event !== false;
      return {
        ...prev,
        events: [entry, ...prev.events],
        notifications: allowFanout
          ? pushNotif(
              prev,
              prev.session?.user_id || 'broadcast',
              'event',
              `New Event: ${entry.title_en}`,
              `નવો કાર્યક્રમ: ${entry.title_gu || entry.title_en}`,
              `${entry.event_date} · ${entry.venue}`,
              `${entry.event_date} · ${entry.venue}`,
              '/events'
            )
          : prev.notifications,
        auditLogs: pushAudit(
          prev,
          'EVENT_CREATE',
          entry.slug,
          allowFanout
            ? `Published event & fanned out in-portal notification: ${entry.title_en}`
            : `Created event: ${entry.title_en}`
        ),
      };
    });
    notify('Event published & in-portal notification fanned out to members.');
  };

  const deleteEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
      auditLogs: pushAudit(prev, 'EVENT_DELETE', id, 'Deleted event'),
    }));
    notify('Event removed.', 'info');
  };

  const toggleEventRsvp = (eventId: string) => {
    const uid = state.session?.user_id;
    if (!uid) {
      notify('Please log in to RSVP for events.', 'info');
      return;
    }
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => {
        if (ev.id !== eventId) return ev;
        const already = ev.registered_user_ids.includes(uid);
        return {
          ...ev,
          registered_user_ids: already
            ? ev.registered_user_ids.filter((id) => id !== uid)
            : [...ev.registered_user_ids, uid],
        };
      }),
    }));
    notify('Event registration updated.');
  };

  const submitScholarshipApp: AppContextValue['submitScholarshipApp'] = (app) => {
    const entry: ScholarshipApplication = {
      ...app,
      id: `app-${Date.now()}`,
      status: 'submitted',
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      applications: [entry, ...prev.applications],
      auditLogs: pushAudit(prev, 'SCHOLARSHIP_APPLY', entry.id, `Applied for ${entry.scholarship_title}`),
    }));
    notify('Scholarship application submitted securely for committee review.');
  };

  const updateScholarshipStatus = (id: string, status: ScholarshipApplication['status'], note?: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === id ? { ...a, status, reviewer_note: note } : a)),
      auditLogs: pushAudit(prev, 'SCHOLARSHIP_STATUS', id, `Application -> ${status}`),
    }));
    notify(`Application status updated to ${status}.`);
  };

  const addNewsArticle = (article: Omit<NewsArticle, 'id'>) => {
    setState((prev) => ({
      ...prev,
      news: [{ ...article, id: `news-${Date.now()}` }, ...prev.news],
      auditLogs: pushAudit(prev, 'NEWS_PUBLISH', article.slug, `Published article: ${article.title_en}`),
    }));
    notify('News article published.');
  };

  const deleteNewsArticle = (id: string) => {
    setState((prev) => ({
      ...prev,
      news: prev.news.filter((n) => n.id !== id),
      auditLogs: pushAudit(prev, 'NEWS_DELETE', id, 'Deleted news article'),
    }));
    notify('News article deleted.', 'info');
  };

  const importBulkMembers = (
    rows: MemberProfile[],
    newFamilies: FamilyRecord[],
    newRelationships: FamilyRelationship[] = []
  ) => {
    setState((prev) => {
      const existingCodes = new Set(prev.families.map((f) => f.family_code));
      const toAddFams = newFamilies.filter((f) => !existingCodes.has(f.family_code));
      return {
        ...prev,
        families: [...toAddFams, ...prev.families],
        members: [...rows, ...prev.members],
        relationships: [...newRelationships, ...prev.relationships],
        auditLogs: pushAudit(
          prev,
          'CSV_IMPORT',
          'member_profiles',
          `Imported ${rows.length} members, ${toAddFams.length} new families, and ${newRelationships.length} family-tree links`
        ),
      };
    });
    notify(
      newRelationships.length > 0
        ? `Imported ${rows.length} members & ${newRelationships.length} family-tree edges for review.`
        : `Imported ${rows.length} staged member records for review.`
    );
    return rows.length;
  };

  const togglePublicBankDetails = () => {
    setState((prev) => ({
      ...prev,
      publicBankDetailsEnabled: !prev.publicBankDetailsEnabled,
      auditLogs: pushAudit(prev, 'ORG_BANK_TOGGLE', 'organization_details', `Public bank details toggled to ${!prev.publicBankDetailsEnabled}`),
    }));
    notify('Trust bank visibility toggle updated (audit logged).', 'info');
  };

  const updateUserSettings = (patch: Partial<UserSettingsState>) => {
    setState((prev) => ({
      ...prev,
      userSettings: { ...prev.userSettings, ...patch },
      auditLogs: pushAudit(prev, 'PRIVACY_UPDATE', prev.session?.user_id || 'self', 'Updated visibility or notification preferences'),
    }));
    notify(lang === 'gu' ? 'ગોપનીયતા અને સૂચના સેટિંગ્સ સાચવવામાં આવ્યા.' : 'Privacy & notification preferences saved.');
  };

  const submitContactInquiry = (inquiry: Omit<ContactInquiry, 'id' | 'created_at'>) => {
    const entry: ContactInquiry = {
      ...inquiry,
      id: `inq-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      contactInquiries: [entry, ...prev.contactInquiries],
      auditLogs: pushAudit(prev, 'CONTACT_INQUIRY', entry.id, `Inquiry received from ${inquiry.name}`),
    }));
    notify(lang === 'gu' ? 'આપનો સંદેશ સફળતાપૂર્વક નોંધાયો.' : 'Inquiry saved! HQ desk will respond via email or phone.');
  };

  const submitDataRequest = (type: DataRequestItem['request_type'], details: string) => {
    if (!state.session) return;
    const req: DataRequestItem = {
      id: `dr-${Date.now()}`,
      user_id: state.session.user_id,
      request_type: type,
      details,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      dataRequests: [req, ...prev.dataRequests],
      auditLogs: pushAudit(prev, 'DPDP_REQUEST', req.id, `Submitted ${type} request`),
    }));
    notify(`DPDP ${type} request submitted to Data Protection Officer.`);
  };

  const resolveDataRequest = (id: string, status: 'approved' | 'rejected') => {
    setState((prev) => ({
      ...prev,
      dataRequests: prev.dataRequests.map((r) => (r.id === id ? { ...r, status } : r)),
      auditLogs: pushAudit(prev, 'DPDP_RESOLVE', id, `Marked DPDP request ${status}`),
    }));
    notify(`DPDP request ${status}.`);
  };

  const resolveMatrimonialReport = (id: string, action: 'dismiss' | 'suspend') => {
    setState((prev) => {
      const report = prev.matrimonialReports.find((r) => r.id === id);
      return {
        ...prev,
        matrimonialReports: prev.matrimonialReports.map((r) => (r.id === id ? { ...r, status: 'resolved' } : r)),
        matrimonialProfiles:
          action === 'suspend' && report
            ? prev.matrimonialProfiles.map((p) => (p.id === report.reported_profile_id ? { ...p, status: 'suspended' } : p))
            : prev.matrimonialProfiles,
        auditLogs: pushAudit(
          prev,
          action === 'suspend' ? 'MATRIMONIAL_SUSPEND' : 'MATRIMONIAL_REPORT_DISMISS',
          report?.reported_profile_code || id,
          action === 'suspend' ? 'Suspended reported matrimonial profile' : 'Dismissed matrimonial report'
        ),
      };
    });
    notify(action === 'suspend' ? 'Reported profile suspended and report closed.' : 'Report dismissed.');
  };

  const addAudit = (action: string, target: string, summary: string) => {
    setState((prev) => ({ ...prev, auditLogs: pushAudit(prev, action, target, summary) }));
  };

  const refreshSession = useCallback(async () => {
    if (!supabase || !state.session || state.session.is_sandbox) return;
    try {
      const { data } = await supabase.auth.getUser();
      const user = data?.user;
      if (!user) return;
      const hydrated = await hydrateSupabaseSession(
        user.id,
        user.email || state.session.email,
        (user.user_metadata?.full_name as string) || state.session.full_name
      );
      setState((prev) => ({
        ...prev,
        session: hydrated,
      }));
      if (hydrated.member_status === 'verified') {
        notify(lang === 'gu' ? 'તમારું ખાતું મંજૂર થઈ ગયું છે!' : 'Your account has been verified!');
      } else {
        notify(
          lang === 'gu' ? 'હજી કમિટીની મંજૂરી બાકી છે.' : 'Still awaiting committee approval.',
          'info'
        );
      }
    } catch {
      notify(lang === 'gu' ? 'સ્ટેટસ ચકાસી શકાયું નથી.' : 'Unable to refresh status right now.', 'error');
    }
  }, [state.session, lang, notify]);

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
    }));
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        seniorFont,
        toggleSeniorFont,
        state,
        toasts,
        notify,
        loginSandbox,
        loginWithSupabase,
        loginWithGoogle,
        registerWithSupabase,
        resetPassword,
        registerMember,
        logout,
        refreshSession,
        loadSandboxPreviewData,
        clearSandboxPreviewData,
        updateMemberStatus,
        deleteMember,
        approveRelationship,
        addRelationship,
        submitInvitation,
        updateInvitationStatus,
        rsvpInvitation,
        submitShok,
        updateShokStatus,
        submitMatrimonial,
        updateMatrimonialStatus,
        reportMatrimonialProfile,
        toggleShortlist,
        expressInterest,
        respondInterest,
        addEvent,
        deleteEvent,
        toggleEventRsvp,
        submitScholarshipApp,
        updateScholarshipStatus,
        addNewsArticle,
        deleteNewsArticle,
        importBulkMembers,
        togglePublicBankDetails,
        updateUserSettings,
        submitContactInquiry,
        submitDataRequest,
        resolveDataRequest,
        resolveMatrimonialReport,
        addAudit,
        markNotificationRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
