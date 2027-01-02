import React, { useEffect, useState } from 'react';
import Papa from 'papaparse';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Users,
  Upload,
  Check,
  X,
  Database,
  FileText,
  Lock,
  Trash2,
  CalendarPlus,
  Link2,
  Search,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { OFFICIAL_ZONES } from '@/lib/verifiedData';
import { computeDuplicateScore, slugify } from '@/lib/utils';
import type { AppRole, FamilyRecord, FamilyRelationship, MemberProfile, SamajEvent } from '@/lib/types';
import { Badge, Button, Card, Input, Modal, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

interface OnboardingStats {
  total_portal_users: number;
  approved_portal_users: number;
  pending_approvals: number;
  rejected_members: number;
  email_unconfirmed_users: number;
  verified_directory_members: number;
  verified_families: number;
  male_members?: number;
  female_members?: number;
  gender_unspecified_members?: number;
  dir_linked_users?: number;
  reg_only_users?: number;
}

interface DirMatchCandidate {
  target_member_id: string;
  member_code: string;
  family_id: string;
  family_code: string;
  full_name_en: string;
  mobile_number: string;
  current_city: string;
  native_village: string;
  already_linked: boolean;
  match_score: number;
  match_reason: string;
}

interface PortalRegistration {
  member_id: string;
  user_id: string | null;
  member_code: string;
  family_code: string;
  full_name_en: string;
  email: string;
  mobile_number: string;
  native_village: string;
  current_city: string;
  father_name: string;
  status: 'pending' | 'verified' | 'rejected' | 'suspended' | 'deceased';
  role_code: string;
  email_confirmed: boolean;
  created_at: string;
}

interface StagedRow {
  fullName: string;
  fullNameGu: string;
  familyCode: string;
  subArea: string;
  relationGu: string;
  relationRole: string;
  gender: 'male' | 'female' | 'other';
  dob: string;
  education: string;
  maritalStatus: MemberProfile['marital_status'];
  occupation: string;
  businessAddress: string;
  residentialAddress: string;
  email: string;
  sasaraDetails: string;
  nativeVillage: string;
  currentCity: string;
  zoneSlug: string;
  gotra: string;
  bloodGroup: string;
  mobile: string;
  dupScore: number;
}

function inferRelationRole(rawRole: string, rawGu: string): string {
  const r = (rawRole || '').trim().toLowerCase();
  if (['head', 'spouse', 'father', 'mother', 'son', 'daughter', 'daughter_in_law', 'son_in_law', 'grandson', 'granddaughter', 'brother', 'sister'].includes(r)) {
    return r;
  }
  const g = (rawGu || '').trim();
  if (g.includes('પોતે') || r === 'self') return 'head';
  if (g.includes('પત્ની') || g.includes('પતિ')) return 'spouse';
  if (g.includes('પિતા')) return 'father';
  if (g.includes('માતા')) return 'mother';
  if (g.includes('પુત્રવધૂ')) return 'daughter_in_law';
  if (g.includes('પૌત્ર') && !g.includes('પૌત્રી')) return 'grandson';
  if (g.includes('પૌત્રી')) return 'granddaughter';
  if (g.includes('પુત્ર') && !g.includes('પુત્રી')) return 'son';
  if (g.includes('પુત્રી')) return 'daughter';
  if (g.includes('ભાઈ')) return 'brother';
  if (g.includes('બહેન')) return 'sister';
  return 'other';
}

function normalizeMarital(raw: string): MemberProfile['marital_status'] {
  const s = (raw || '').toLowerCase();
  if (s.includes('married') || s.includes('પરિણીત') || s.includes('વિવાહિત')) return 'married';
  if (s.includes('engaged') || s.includes('સગાઈ')) return 'engaged';
  if (s.includes('widow') || s.includes('વિધવા') || s.includes('વિધુર')) return 'widowed';
  if (s.includes('divorc') || s.includes('છૂટાછેડા')) return 'divorced';
  return 'single';
}

export function AdminDashboardPage() {
  const {
    lang,
    state,
    updateMemberStatus,
    approveRelationship,
    updateInvitationStatus,
    updateShokStatus,
    updateMatrimonialStatus,
    updateScholarshipStatus,
    addNewsArticle,
    deleteNewsArticle,
    addEvent,
    deleteEvent,
    resolveDataRequest,
    resolveMatrimonialReport,
    importBulkMembers,
    togglePublicBankDetails,
    loadSandboxPreviewData,
    clearSandboxPreviewData,
    notify,
  } = useApp();

  const role = state.session?.role || 'pending_member';
  const canApprove = ['super_admin', 'main_admin', 'committee_admin'].includes(role);
  const canImportOrBank = ['super_admin', 'main_admin'].includes(role);
  const canCms = ['super_admin', 'main_admin', 'committee_admin', 'content_editor'].includes(role);

  const [tab, setTab] = useState<'overview' | 'approvals' | 'roles' | 'import' | 'cms' | 'audit'>(canApprove ? 'overview' : 'cms');
  const [portalUsers, setPortalUsers] = useState<
    {
      user_id: string;
      email: string;
      full_name: string;
      member_code: string;
      role_code: AppRole;
      member_status: string;
      is_active: boolean;
      created_at: string;
    }[]
  >([]);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, AppRole>>({});
  const [rolesLoading, setRolesLoading] = useState(false);
  const [rolesError, setRolesError] = useState('');
  const [savingRoleId, setSavingRoleId] = useState<string | null>(null);
  const [liveAuditLogs, setLiveAuditLogs] = useState<
    {
      id: string;
      actor_email: string;
      actor_role: string;
      action: string;
      summary: string;
      created_at: string;
    }[]
  >([]);
  const [auditLoading, setAuditLoading] = useState(false);

  const [onboardingStats, setOnboardingStats] = useState<OnboardingStats | null>(null);
  const [registrations, setRegistrations] = useState<PortalRegistration[]>([]);
  const [regFilter, setRegFilter] = useState<'pending' | 'verified' | 'rejected' | 'all'>('pending');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [actingMemberId, setActingMemberId] = useState<string | null>(null);
  const [confirmingUserId, setConfirmingUserId] = useState<string | null>(null);
  const [deletingRegId, setDeletingRegId] = useState<string | null>(null);
  const [pendingDeleteRegId, setPendingDeleteRegId] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'dir' | 'reg'>('all');
  const [linkModalReg, setLinkModalReg] = useState<PortalRegistration | null>(null);
  const [dirSearch, setDirSearch] = useState('');
  const [dirMatches, setDirMatches] = useState<DirMatchCandidate[]>([]);
  const [dirMatchLoading, setDirMatchLoading] = useState(false);
  const [dirMatchError, setDirMatchError] = useState('');
  const [linkingTargetId, setLinkingTargetId] = useState<string | null>(null);
  const [joinRelation, setJoinRelation] = useState('Spouse');

  const loadDirectoryMatches = async (regMemberId: string, searchText?: string) => {
    if (!supabase) return;
    setDirMatchLoading(true);
    setDirMatchError('');
    try {
      const { data, error } = await supabase.rpc('admin_find_directory_matches', {
        p_member_id: regMemberId,
        p_search: searchText && searchText.trim() ? searchText.trim() : null,
      });
      if (error) {
        setDirMatchError(
          lang === 'gu'
            ? `${error.message} (કૃપા કરીને supabase/standard_onboarding_pipeline.sql ફરી એકવાર ચલાવો.)`
            : `${error.message} (Re-run supabase/standard_onboarding_pipeline.sql once in Supabase SQL Editor.)`
        );
        setDirMatches([]);
      } else {
        setDirMatches((Array.isArray(data) ? data : []) as DirMatchCandidate[]);
      }
    } finally {
      setDirMatchLoading(false);
    }
  };

  const openLinkModal = (reg: PortalRegistration) => {
    setLinkModalReg(reg);
    setDirSearch('');
    void loadDirectoryMatches(reg.member_id);
  };

  const handleLinkToDirectory = async (
    candidate: DirMatchCandidate,
    mode: 'link_member' | 'join_family'
  ) => {
    if (!supabase || !linkModalReg) return;
    setLinkingTargetId(`${candidate.target_member_id}:${mode}`);
    try {
      const { data, error } = await supabase.rpc('admin_link_registration_to_directory', {
        p_reg_member_id: linkModalReg.member_id,
        p_target_member_id: mode === 'link_member' ? candidate.target_member_id : null,
        p_target_family_id: mode === 'join_family' ? candidate.family_id : null,
        p_mode: mode,
        p_relation: mode === 'join_family' ? joinRelation : 'Head',
      });
      if (error) {
        notify(error.message || 'Unable to link registration.', 'error');
      } else {
        const assignedCode =
          data && typeof data === 'object' && 'member_code' in data
            ? String((data as { member_code?: string }).member_code || candidate.member_code)
            : candidate.member_code;
        notify(
          mode === 'link_member'
            ? lang === 'gu'
              ? `${linkModalReg.full_name_en} ને ${assignedCode} સાથે જોડી દેવામાં આવ્યા.`
              : `Merged ${linkModalReg.full_name_en} into ${assignedCode} (REG ID removed).`
            : lang === 'gu'
            ? `${linkModalReg.full_name_en} ને કાયમી ID ${assignedCode} સાથે પરિવાર ${candidate.family_code} માં જોડવામાં આવ્યા.`
            : `Assigned ${assignedCode} (REG ID removed) and joined family ${candidate.family_code}.`
        );
        setLinkModalReg(null);
        await loadOnboardingData();
        if (canImportOrBank) {
          void loadPortalUsers();
          void loadLiveAuditLogs();
        }
      }
    } finally {
      setLinkingTargetId(null);
    }
  };

  const loadOnboardingData = async () => {
    if (!supabase || !canApprove || !state.session || state.session.is_sandbox) return;
    setRegLoading(true);
    setRegError('');
    try {
      const [statsRes, listRes] = await Promise.all([
        supabase.rpc('admin_get_onboarding_stats'),
        supabase.rpc('admin_list_member_registrations'),
      ]);
      if (!statsRes.error && statsRes.data && typeof statsRes.data === 'object') {
        const d = statsRes.data as Record<string, unknown>;
        setOnboardingStats({
          total_portal_users: Number(d.total_portal_users ?? 0),
          approved_portal_users: Number(d.approved_portal_users ?? 0),
          pending_approvals: Number(d.pending_approvals ?? 0),
          rejected_members: Number(d.rejected_members ?? 0),
          email_unconfirmed_users: Number(d.email_unconfirmed_users ?? 0),
          verified_directory_members: Number(d.verified_directory_members ?? 0),
          verified_families: Number(d.verified_families ?? 0),
          male_members: Number(d.male_members ?? 0),
          female_members: Number(d.female_members ?? 0),
          gender_unspecified_members: Number(d.gender_unspecified_members ?? 0),
          dir_linked_users: Number(d.dir_linked_users ?? 0),
          reg_only_users: Number(d.reg_only_users ?? 0),
        });
      }
      if (listRes.error) {
        setRegError(
          lang === 'gu'
            ? 'સ્ટાન્ડર્ડ ઓનબોર્ડિંગ RPC મળ્યો નથી. કૃપા કરીને એકવાર Supabase SQL Editor માં supabase/standard_onboarding_pipeline.sql ચલાવો.'
            : `${listRes.error.message} — Run supabase/standard_onboarding_pipeline.sql once in Supabase SQL Editor to enable automated onboarding.`
        );
        setRegistrations([]);
      } else {
        setRegistrations((Array.isArray(listRes.data) ? listRes.data : []) as PortalRegistration[]);
      }
    } catch (e) {
      setRegError(e instanceof Error ? e.message : 'Unable to load registration queue.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleRegistrationDecision = async (
    memberId: string,
    fullName: string,
    decision: 'approve' | 'reject'
  ) => {
    if (!supabase) return;
    setActingMemberId(memberId);
    try {
      const { data, error } = await supabase.rpc('admin_approve_or_reject_member', {
        p_member_id: memberId,
        p_decision: decision,
      });
      if (error) {
        notify(error.message || 'Unable to update registration status.', 'error');
      } else {
        const assignedCode =
          data && typeof data === 'object' && 'member_code' in data
            ? String((data as { member_code?: string }).member_code || '')
            : '';
        notify(
          decision === 'approve'
            ? lang === 'gu'
              ? `${fullName} મંજૂર થયા${assignedCode ? ` (કાયમી ID: ${assignedCode})` : ''} અને ઈમેઈલ કન્ફર્મ થઈ ગયો.`
              : `Approved ${fullName}${assignedCode ? ` — assigned permanent ID ${assignedCode} (REG ID removed)` : ''}.`
            : lang === 'gu'
            ? `${fullName} ની નોંધણી નામંજૂર કરવામાં આવી.`
            : `Rejected registration for ${fullName}.`
        );
        await loadOnboardingData();
        if (canImportOrBank) {
          void loadPortalUsers();
          void loadLiveAuditLogs();
        }
      }
    } finally {
      setActingMemberId(null);
    }
  };

  const handleConfirmEmail = async (userId: string, email: string) => {
    if (!supabase) return;
    setConfirmingUserId(userId);
    try {
      const { error } = await supabase.rpc('admin_confirm_user_email', {
        p_user_id: userId,
      });
      if (error) {
        notify(error.message || 'Unable to confirm email.', 'error');
      } else {
        notify(
          lang === 'gu'
            ? `${email} નો ઈમેઈલ કન્ફર્મ થયો. હવે તેઓ લૉગિન કરી શકે છે.`
            : `Confirmed email for ${email}. They can now sign in.`
        );
        await loadOnboardingData();
      }
    } finally {
      setConfirmingUserId(null);
    }
  };

  const handleDeleteRegistration = async (memberId: string, fullName: string, email: string) => {
    if (!supabase) return;
    setDeletingRegId(memberId);
    try {
      const { error } = await supabase.rpc('admin_delete_portal_registration', {
        p_member_id: memberId,
      });
      if (error) {
        notify(
          lang === 'gu'
            ? `${error.message} (કૃપા કરીને supabase/standard_onboarding_pipeline.sql ફરી એકવાર ચલાવો.)`
            : `${error.message} (Re-run supabase/standard_onboarding_pipeline.sql once if this function is not installed yet.)`,
          'error'
        );
      } else {
        notify(
          lang === 'gu'
            ? `${fullName} (${email || '—'}) નું ખાતું કાયમી ધોરણે દૂર કરવામાં આવ્યું.`
            : `Permanently removed ${fullName} (${email || '—'}).`
        );
        setPendingDeleteRegId(null);
        await loadOnboardingData();
        if (canImportOrBank) {
          void loadPortalUsers();
          void loadLiveAuditLogs();
        }
      }
    } finally {
      setDeletingRegId(null);
    }
  };

  const loadLiveAuditLogs = async () => {
    if (!supabase || !state.session || state.session.is_sandbox) return;
    setAuditLoading(true);
    try {
      const [logsRes, usersRes] = await Promise.all([
        supabase
          .from('audit_logs')
          .select('id, actor_user_id, actor_role, action, target_table, target_id, summary, created_at')
          .order('created_at', { ascending: false })
          .limit(200),
        supabase.from('users').select('id, email'),
      ]);
      if (!logsRes.error && Array.isArray(logsRes.data)) {
        const emailById = new Map<string, string>(
          ((usersRes.data || []) as { id: string; email: string }[]).map((u) => [u.id, u.email])
        );
        setLiveAuditLogs(
          (logsRes.data as Record<string, unknown>[]).map((row) => ({
            id: `db-${String(row.id)}`,
            actor_email: emailById.get(String(row.actor_user_id || '')) || String(row.actor_user_id || 'system'),
            actor_role: String(row.actor_role || 'system'),
            action: String(row.action || ''),
            summary: String(row.summary || `${String(row.target_table || '')} (${String(row.target_id || '')})`),
            created_at: String(row.created_at || new Date().toISOString()),
          }))
        );
      }
    } finally {
      setAuditLoading(false);
    }
  };

  const loadPortalUsers = async () => {
    if (!supabase || !state.session || state.session.is_sandbox) return;
    setRolesLoading(true);
    setRolesError('');
    try {
      const { data, error } = await supabase.rpc('admin_list_portal_users');
      if (error) {
        setRolesError(
          lang === 'gu'
            ? 'રોલ મેનેજમેન્ટ RPC મળ્યો નથી. કૃપા કરીને Supabase SQL Editor માં supabase/admin_role_management.sql ચલાવો.'
            : `${error.message} (Run supabase/admin_role_management.sql in Supabase SQL Editor if not yet created.)`
        );
        setPortalUsers([]);
      } else {
        const rows = (Array.isArray(data) ? data : []) as typeof portalUsers;
        setPortalUsers(rows);
        const drafts: Record<string, AppRole> = {};
        rows.forEach((r) => { drafts[r.user_id] = r.role_code; });
        setRoleDrafts(drafts);
      }
    } catch (e) {
      setRolesError(e instanceof Error ? e.message : 'Unable to load portal users.');
    } finally {
      setRolesLoading(false);
    }
  };

  useEffect(() => {
    if (canApprove && state.session && !state.session.is_sandbox) {
      void loadOnboardingData();
    }
  }, [canApprove, state.session?.user_id, state.session?.is_sandbox]);

  useEffect(() => {
    if (tab === 'approvals' && canApprove && state.session && !state.session.is_sandbox) {
      if (!onboardingStats && registrations.length === 0) void loadOnboardingData();
    }
    if (tab === 'roles' && canImportOrBank && portalUsers.length === 0) {
      void loadPortalUsers();
    }
    if (tab === 'audit' && canImportOrBank && liveAuditLogs.length === 0) {
      void loadLiveAuditLogs();
    }
  }, [tab, canApprove, canImportOrBank, state.session?.is_sandbox]);

  const handleSaveRole = async (targetUserId: string, targetEmail: string) => {
    const nextRole = roleDrafts[targetUserId];
    if (!nextRole || !supabase) return;
    setSavingRoleId(targetUserId);
    try {
      const { error } = await supabase.rpc('admin_set_user_role', {
        p_target_user_id: targetUserId,
        p_role_code: nextRole,
      });
      if (error) {
        notify(error.message || 'Unable to update role.', 'error');
      } else {
        notify(
          lang === 'gu'
            ? `${targetEmail} નો રોલ અપડેટ થયો (${nextRole.replace('_', ' ')}).`
            : `Updated role for ${targetEmail} to ${nextRole.replace('_', ' ')}.`
        );
        await loadPortalUsers();
      }
    } finally {
      setSavingRoleId(null);
    }
  };
  const [staged, setStaged] = useState<StagedRow[]>([]);
  const [newsForm, setNewsForm] = useState({
    title_en: '',
    title_gu: '',
    category: 'Samaj News',
    summary_en: '',
    body_en: '',
  });
  const [eventForm, setEventForm] = useState({
    title_en: '',
    title_gu: '',
    category: 'social' as SamajEvent['category'],
    description_en: '',
    event_date: '',
    start_time: '10:00',
    venue: '',
    city: 'Ahmedabad',
    organizer: 'Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj',
    contact_info: '42jainsetu@gmail.com',
  });

  const pendingMembers = state.members.filter((m) => m.status === 'pending');
  const pendingRels = state.relationships.filter((r) => r.approval_status === 'pending');
  const pendingInv = state.invitations.filter((i) => i.status === 'pending');
  const pendingShok = state.shokSandesh.filter((s) => s.status === 'pending');
  const pendingMat = state.matrimonialProfiles.filter((m) => m.status === 'pending');
  const pendingApps = state.applications.filter((a) => a.status === 'submitted');
  const pendingDpdp = state.dataRequests.filter((d) => d.status === 'pending');
  const pendingReports = state.matrimonialReports.filter((r) => r.status === 'pending');

  const [liveCounts, setLiveCounts] = useState<{
    families: number;
    members: number;
    zones?: { zone: string; families: number }[];
  } | null>(null);

  useEffect(() => {
    let active = true;
    if (!supabase) return () => { active = false; };
    const client = supabase;
    (async () => {
      try {
        const [statsRes, zonesRes] = await Promise.all([
          client.rpc('get_verified_public_stats'),
          client.rpc('get_public_zone_counts'),
        ]);
        if (!active) return;
        const s = (statsRes.data && typeof statsRes.data === 'object'
          ? (statsRes.data as Record<string, number>)
          : null);
        const z =
          Array.isArray(zonesRes.data) && !zonesRes.error && zonesRes.data.length > 0
            ? (zonesRes.data as { name_en: string; live_families: number }[]).map((row) => ({
                zone: row.name_en.replace('Dehgam-Rakhiyal', 'Dehgam').replace('Others Zone', 'Others'),
                families: Number(row.live_families ?? 0),
              }))
            : undefined;
        if (s) {
          setLiveCounts({
            families: Number(s.registered_families ?? 0),
            members: Number(s.registered_members ?? 0),
            zones: z && z.some((row) => row.families > 0) ? z : undefined,
          });
        }
      } catch {
        // Keep local fallback if offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const hasLiveZones = Boolean(liveCounts?.zones && liveCounts.zones.length > 0);
  const chartData = hasLiveZones
    ? liveCounts!.zones!
    : OFFICIAL_ZONES.map((z) => ({
        zone: z.name_en.replace('Dehgam-Rakhiyal', 'Dehgam').replace('Others Zone', 'Others'),
        families: z.historical_2022_families,
      }));

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const mapped: StagedRow[] = results.data.map((r) => {
          const fullNameGu = r.full_name_gu || r['કુટુંબના સભ્યોના નામ'] || '';
          const fullName = r.full_name_en || r.full_name || r.name || r['Full Name'] || fullNameGu || 'Unnamed';
          const relationGu = r.relation_gu || r['સંબંધ'] || '';
          const relationRole = inferRelationRole(r.relation_role || r.relation || r['Relation'] || '', relationGu);
          const rawGender = (r.gender || '').toLowerCase();
          const gender: 'male' | 'female' | 'other' =
            rawGender === 'male' || rawGender === 'female'
              ? rawGender
              : ['head', 'father', 'son', 'grandson', 'brother'].includes(relationRole)
              ? 'male'
              : ['spouse', 'mother', 'daughter', 'daughter_in_law', 'granddaughter', 'sister'].includes(relationRole)
              ? 'female'
              : 'other';
          const cand = {
            fullName,
            fullNameGu,
            familyCode: r.family_code || r['Family ID'] || r['કુટુંબ ક્રમ'] || `IMP-${Math.floor(Math.random() * 9000 + 1000)}`,
            subArea: r.sub_area || '',
            relationGu,
            relationRole,
            gender,
            dob: r.dob || r['જન્મ તારીખ'] || '',
            education: r.education || r['અભ્યાસ'] || '',
            maritalStatus: normalizeMarital(r.marital_status || r['વૈવાહિક દરજ્જો'] || ''),
            occupation: r.occupation || r['વ્યવસાય'] || '',
            businessAddress: r.business_address || r['વ્યવસાયનું સરનામું'] || '',
            residentialAddress: r.residential_address || r['રહેઠાણ'] || '',
            email: r.email || '',
            sasaraDetails: r.sasara_details || r['સસરાનું પૂરું નામ / ગોત્ર / વતન'] || '',
            nativeVillage: r.native_village || r['Native Village'] || r['મૂળ વતન'] || '',
            currentCity: r.current_city || r['City'] || r.sub_area || '',
            zoneSlug: r.zone_slug || 'ahmedabad',
            gotra: r.gotra || r['ગોત્ર'] || 'Uttareshwar',
            bloodGroup: r.blood_group || r['બ્લડ ગ્રુપ'] || 'unknown',
            mobile: r.mobile || r['Phone'] || r['ફોન નં.'] || '',
          };
          const maxScore = state.members.reduce(
            (mx, existing) =>
              Math.max(
                mx,
                computeDuplicateScore(cand, {
                  fullName: existing.full_name_en,
                  nativeVillage: existing.native_village,
                  mobile: existing.mobile_number,
                  familyCode: existing.family_code,
                })
              ),
            0
          );
          return { ...cand, dupScore: maxScore };
        });
        setStaged(mapped);
        notify(`Parsed ${mapped.length} CSV rows with relation inference & duplicate detection.`);
      },
    });
  };

  const commitImport = () => {
    const nonDup = staged.filter((s) => s.dupScore < 0.7);
    const famMap = new Map<string, FamilyRecord>();
    const ts = Date.now();
    const byFamily = new Map<string, { role: string; memberId: string }[]>();

    const created: MemberProfile[] = nonDup.map((s, idx) => {
      const mId = `imp-${ts}-${idx}`;
      if (!famMap.has(s.familyCode)) {
        famMap.set(s.familyCode, {
          id: `fam-${s.familyCode}`,
          family_code: s.familyCode,
          head_name_en: s.fullName,
          head_name_gu: s.fullNameGu || undefined,
          zone_slug: s.zoneSlug,
          sub_area: s.subArea || s.currentCity || 'Pending',
          native_village: s.nativeVillage || 'Pending',
          gotra: s.gotra,
          sasara_full_name: s.sasaraDetails || undefined,
          current_city: s.currentCity || 'Pending',
          residential_address: s.residentialAddress || undefined,
          qr_token: `qr-${s.familyCode}-${ts.toString(36)}`,
          verification_status: 'pending',
          created_at: new Date().toISOString(),
        });
      }
      const list = byFamily.get(s.familyCode) || [];
      list.push({ role: s.relationRole, memberId: mId });
      byFamily.set(s.familyCode, list);

      return {
        id: mId,
        member_code: `IMP-${ts.toString().slice(-4)}-${idx}`,
        family_id: `fam-${s.familyCode}`,
        family_code: s.familyCode,
        full_name_en: s.fullName,
        full_name_gu: s.fullNameGu || undefined,
        gender: s.gender,
        dob: s.dob || undefined,
        dob_precision: 'month_year',
        father_name: 'To be verified',
        mother_name: 'To be verified',
        relation_to_head: s.relationGu || s.relationRole || 'Member',
        marital_status: s.maritalStatus,
        blood_group: (['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].includes(s.bloodGroup)
          ? s.bloodGroup
          : 'unknown') as MemberProfile['blood_group'],
        education: s.education || undefined,
        occupation_type: s.occupation || undefined,
        business_address: s.businessAddress || undefined,
        residential_address: s.residentialAddress || undefined,
        sasara_details: s.sasaraDetails || undefined,
        email: s.email || undefined,
        native_village: s.nativeVillage || 'Pending',
        current_city: s.currentCity || 'Pending',
        zone_slug: s.zoneSlug,
        gotra: s.gotra,
        mobile_number: s.mobile || undefined,
        privacy_settings: { phone: 'private', email: 'members_only', address: 'members_only', photo: 'members_only', blood_group: 'members_only' },
        status: 'pending',
        created_at: new Date().toISOString(),
      };
    });

    // Auto-build accurate multi-generation (up to 4-gen!) Family Tree edges per family group (staged as pending!)
    const inferredEdges: FamilyRelationship[] = [];
    const seenEdges = new Set<string>();
    byFamily.forEach((group, famCode) => {
      const head = group.find((g) => g.role === 'head') || group[0];
      if (!head) return;

      const pushEdge = (a: string, b: string, relation: FamilyRelationship['relation']) => {
        if (!a || !b || a === b) return;
        const k = `${a}|${b}|${relation}`;
        if (seenEdges.has(k)) return;
        seenEdges.add(k);
        inferredEdges.push({
          id: `rel-imp-${famCode}-${inferredEdges.length}-${ts.toString(36)}`,
          person_a_id: a,
          person_b_id: b,
          relation,
          approval_status: 'pending',
        });
      };

      const spouses = group.filter((g) => g.role === 'spouse');
      const primarySpouse = spouses[0];
      spouses.forEach((sp) => pushEdge(head.memberId, sp.memberId, 'spouse'));

      let lastSon = '';
      let lastSonSpouse = '';
      let lastGrandson = '';
      let lastGrandsonSpouse = '';

      group.forEach((g, idx) => {
        if (g.role === 'father' || g.role === 'mother') {
          pushEdge(g.memberId, head.memberId, 'parent_child');
        } else if (g.role === 'son' || g.role === 'daughter') {
          pushEdge(head.memberId, g.memberId, 'parent_child');
          if (primarySpouse) pushEdge(primarySpouse.memberId, g.memberId, 'parent_child');
          if (g.role === 'son') {
            lastSon = g.memberId;
            lastSonSpouse = '';
          }
        } else if (g.role === 'daughter_in_law') {
          const prev = idx > 0 ? group[idx - 1] : undefined;
          if (prev?.role === 'grandson') {
            pushEdge(prev.memberId, g.memberId, 'spouse');
            lastGrandson = prev.memberId;
            lastGrandsonSpouse = g.memberId;
          } else if (prev?.role === 'son') {
            pushEdge(prev.memberId, g.memberId, 'spouse');
            lastSon = prev.memberId;
            lastSonSpouse = g.memberId;
          } else if (lastGrandson && !lastGrandsonSpouse) {
            pushEdge(lastGrandson, g.memberId, 'spouse');
            lastGrandsonSpouse = g.memberId;
          } else if (lastSon) {
            pushEdge(lastSon, g.memberId, 'spouse');
            lastSonSpouse = g.memberId;
          }
        } else if (g.role === 'grandson' || g.role === 'granddaughter') {
          if (lastGrandson && lastGrandsonSpouse) {
            pushEdge(lastGrandson, g.memberId, 'parent_child');
            pushEdge(lastGrandsonSpouse, g.memberId, 'parent_child');
          } else if (lastSon) {
            pushEdge(lastSon, g.memberId, 'parent_child');
            if (lastSonSpouse) pushEdge(lastSonSpouse, g.memberId, 'parent_child');
          }
          if (g.role === 'grandson') {
            lastGrandson = g.memberId;
            lastGrandsonSpouse = '';
          }
        }
      });
    });

    importBulkMembers(created, Array.from(famMap.values()), inferredEdges);
    setStaged([]);
  };

  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    addNewsArticle({
      slug: `${slugify(newsForm.title_en)}-${Date.now().toString(36).slice(-4)}`,
      category: newsForm.category,
      title_en: newsForm.title_en,
      title_gu: newsForm.title_gu || newsForm.title_en,
      summary_en: newsForm.summary_en,
      summary_gu: newsForm.summary_en,
      body_en: newsForm.body_en,
      body_gu: newsForm.body_en,
      author_name: state.session?.full_name || 'Admin',
      status: 'published',
      published_at: new Date().toISOString().slice(0, 10),
    });
    setNewsForm({ title_en: '', title_gu: '', category: 'Samaj News', summary_en: '', body_en: '' });
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    addEvent({
      slug: `${slugify(eventForm.title_en)}-${Date.now().toString(36).slice(-4)}`,
      title_en: eventForm.title_en,
      title_gu: eventForm.title_gu || eventForm.title_en,
      category: eventForm.category,
      description_en: eventForm.description_en,
      description_gu: eventForm.description_en,
      image_url: '/images/community-gathering.webp',
      event_date: eventForm.event_date,
      start_time: eventForm.start_time,
      venue: eventForm.venue,
      city: eventForm.city,
      organizer: eventForm.organizer,
      contact_info: eventForm.contact_info,
      status: 'published',
    });
    setEventForm({ ...eventForm, title_en: '', title_gu: '', description_en: '', event_date: '', venue: '' });
  };

  const isLiveSession = Boolean(supabase && state.session && !state.session.is_sandbox);
  const filteredRegistrations = registrations.filter((r) => {
    const statusOk = regFilter === 'all' ? true : r.status === regFilter;
    const isDirRecord =
      r.member_code.startsWith('DIR-') ||
      r.family_code.startsWith('FAM-') ||
      r.family_code.startsWith('DIR-');
    const sourceOk =
      sourceFilter === 'all' ? true : sourceFilter === 'dir' ? isDirRecord : !isDirRecord;
    return statusOk && sourceOk;
  });
  const effectivePendingMembersCount = onboardingStats
    ? onboardingStats.pending_approvals
    : pendingMembers.length;

  const totalPending =
    effectivePendingMembersCount +
    pendingRels.length +
    pendingInv.length +
    pendingShok.length +
    pendingMat.length +
    pendingApps.length +
    pendingDpdp.length +
    pendingReports.length;

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SectionHeading
          as="h1"
          align="left"
          eyebrow={`Owner: 42jainsetu@gmail.com · Role: ${role.replace('_', ' ')} · DB: ${state.dbStatus.toUpperCase()}`}
          title={lang === 'gu' ? 'એડમિનિસ્ટ્રેટર કંટ્રોલ પેનલ' : 'Administrator Control Panel'}
        />
        {canImportOrBank && state.session?.is_sandbox && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="gold" onClick={loadSandboxPreviewData}>
              <Database className="h-4 w-4" /> Load [TEST] Data
            </Button>
            <Button size="sm" variant="secondary" onClick={clearSandboxPreviewData}>
              <Trash2 className="h-4 w-4" /> Clear Test Data
            </Button>
          </div>
        )}
      </div>

      {/* Role-gated Tabs (smooth horizontal scroll on narrow mobile/tablet screens) */}
      <div className="flex flex-nowrap overflow-x-auto gap-2 border-b border-[#E2E8F0] pb-3 -mx-1 px-1">
        <button type="button" onClick={() => setTab('overview')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'overview' ? 'bg-[#263B8C] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#334155]'}`}>
          Overview & Setup
        </button>
        {canApprove && (
          <button type="button" onClick={() => setTab('approvals')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'approvals' ? 'bg-[#263B8C] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#334155]'}`}>
            Approvals ({totalPending})
          </button>
        )}
        {canImportOrBank && (
          <button type="button" onClick={() => setTab('roles')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'roles' ? 'bg-[#263B8C] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#334155]'}`}>
            {lang === 'gu' ? 'રોલ અને એડમિન' : 'Roles & Admins'}
          </button>
        )}
        {canImportOrBank && (
          <button type="button" onClick={() => setTab('import')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'import' ? 'bg-[#263B8C] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#334155]'}`}>
            CSV Importer
          </button>
        )}
        {canCms && (
          <button type="button" onClick={() => setTab('cms')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'cms' ? 'bg-[#263B8C] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#334155]'}`}>
            CMS & Events
          </button>
        )}
        {canImportOrBank && (
          <button type="button" onClick={() => setTab('audit')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'audit' ? 'bg-[#263B8C] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#334155]'}`}>
            Audit & Inquiries ({liveAuditLogs.length > 0 ? liveAuditLogs.length : state.auditLogs.length})
          </button>
        )}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: lang === 'gu' ? 'કુલ સભ્યો (લાઇવ)' : liveCounts || onboardingStats ? 'Members (Live)' : 'Members',
                val: (onboardingStats?.verified_directory_members ?? liveCounts?.members ?? state.members.length).toLocaleString(),
                tone: 'text-[#263B8C]',
              },
              {
                label: lang === 'gu' ? 'કુલ પરિવારો (લાઇવ)' : liveCounts || onboardingStats ? 'Families (Live)' : 'Families',
                val: (onboardingStats?.verified_families ?? liveCounts?.families ?? state.families.length).toLocaleString(),
                tone: 'text-[#263B8C]',
              },
              {
                label: lang === 'gu' ? 'મંજૂરી બાકી' : 'Pending Approvals',
                val: effectivePendingMembersCount.toLocaleString(),
                tone: effectivePendingMembersCount > 0 ? 'text-[#B45309]' : 'text-[#263B8C]',
                onClick: canApprove
                  ? () => {
                      setRegFilter('pending');
                      setTab('approvals');
                    }
                  : undefined,
              },
              {
                label: lang === 'gu' ? 'મંજૂર પોર્ટલ યુઝર્સ' : 'Approved Portal Users',
                val: onboardingStats ? onboardingStats.approved_portal_users.toLocaleString() : '—',
                tone: 'text-[#166534]',
                onClick: canApprove
                  ? () => {
                      setRegFilter('verified');
                      setTab('approvals');
                    }
                  : undefined,
              },
              {
                label: lang === 'gu' ? 'ઈમેઈલ અકન્ફર્મ' : 'Email Unconfirmed',
                val: onboardingStats ? onboardingStats.email_unconfirmed_users.toLocaleString() : '—',
                tone: onboardingStats && onboardingStats.email_unconfirmed_users > 0 ? 'text-[#B45309]' : 'text-[#334155]',
                onClick: canApprove
                  ? () => {
                      setRegFilter('all');
                      setTab('approvals');
                    }
                  : undefined,
              },
              {
                label: lang === 'gu' ? 'આમંત્રણ બાકી' : 'Pending Invitations',
                val: pendingInv.length,
                tone: 'text-[#263B8C]',
              },
              {
                label: lang === 'gu' ? 'શોક સંદેશ બાકી' : 'Pending Shok',
                val: pendingShok.length,
                tone: 'text-[#263B8C]',
              },
              {
                label: lang === 'gu' ? 'ફ્લેગ કરેલ પ્રોફાઇલ' : 'Flagged Profiles',
                val: pendingReports.length,
                tone: pendingReports.length > 0 ? 'text-[#B91C1C]' : 'text-[#263B8C]',
              },
            ].map((k) => (
              <Card
                key={k.label}
                className={`p-3.5 sm:p-4 ${k.onClick ? 'cursor-pointer hover:border-[#263B8C]/40 transition-colors' : ''}`}
                onClick={k.onClick}
              >
                <p className="text-[11px] text-[#475569]">{k.label}</p>
                <p className={`mt-0.5 font-display text-xl sm:text-2xl font-bold ${k.tone}`}>{k.val}</p>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                label: lang === 'gu' ? 'પુરુષ સભ્યો (DIR-M-)' : 'Male Members (DIR-M-)',
                val: onboardingStats ? (onboardingStats.male_members ?? 0).toLocaleString() : '—',
                tone: 'text-[#263B8C]',
                sub: lang === 'gu' ? 'ચકાસાયેલ પુરુષ રેકોર્ડ' : 'Verified male records',
              },
              {
                label: lang === 'gu' ? 'સ્ત્રી સભ્યો (DIR-F-)' : 'Female Members (DIR-F-)',
                val: onboardingStats ? (onboardingStats.female_members ?? 0).toLocaleString() : '—',
                tone: 'text-[#92400E]',
                sub: lang === 'gu' ? 'ચકાસાયેલ સ્ત્રી રેકોર્ડ' : 'Verified female records',
              },
              {
                label: lang === 'gu' ? 'જાતિ બાકી (DIR-U-)' : 'Gender Pending (DIR-U-)',
                val: onboardingStats ? (onboardingStats.gender_unspecified_members ?? 0).toLocaleString() : '—',
                tone: 'text-[#475569]',
                sub: lang === 'gu' ? 'જાતિ સેટ થતા DIR-M/F થશે' : 'Upgrades to DIR-M/F when gender is set',
              },
            ].map((g) => (
              <Card key={g.label} className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-[#475569]">{g.label}</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">{g.sub}</p>
                </div>
                <p className={`font-display text-2xl font-bold shrink-0 ${g.tone}`}>{g.val}</p>
              </Card>
            ))}
          </div>

          {state.session?.is_sandbox && liveCounts && (
            <p className="text-xs text-[#92400E] bg-[#FEF3C7]/60 border border-[#C28E36]/35 rounded-lg px-3.5 py-2.5">
              Showing live aggregate totals from Supabase ({liveCounts.families.toLocaleString()} families ·{' '}
              {liveCounts.members.toLocaleString()} members). To view individual names, phone numbers, or addresses in{' '}
              <strong>E-Vastipatrak</strong>, sign in with a real verified Supabase Admin account — sandbox demo login
              does not bypass Row-Level Security.
            </p>
          )}

          <Card className="p-4 sm:p-5">
            <h2 className="font-display text-lg font-semibold text-[#263B8C]">
              {hasLiveZones
                ? 'Live Families by Zone (Supabase Database)'
                : 'Historical 2022 Printed Vastipatrak Distribution (Families by Zone)'}
            </h2>
            <p className="text-xs text-[#475569] mb-5">
              {hasLiveZones
                ? `Verified live counts across ${chartData.length} official zones (${liveCounts!.families.toLocaleString()} total families).`
                : 'Reference data from Aug 2022 Supplement Page 7 (1,001 total families). Run supabase/public_zone_counts.sql to switch this chart to live zone counts.'}
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="zone" tick={{ fontSize: 12, fill: '#334155' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#334155' }} />
                  <Tooltip />
                  <Bar dataKey="families" fill="#263B8C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {tab === 'approvals' && canApprove && (
        <div className="space-y-6">
          {isLiveSession && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  key: 'pending' as const,
                  label: lang === 'gu' ? 'મંજૂરી બાકી' : 'Pending Approval',
                  val: onboardingStats?.pending_approvals ?? 0,
                  tone: 'text-[#B45309]',
                  ring: regFilter === 'pending' ? 'ring-2 ring-[#263B8C]' : '',
                },
                {
                  key: 'verified' as const,
                  label: lang === 'gu' ? 'મંજૂર પોર્ટલ યુઝર્સ' : 'Approved Portal Users',
                  val: onboardingStats?.approved_portal_users ?? 0,
                  tone: 'text-[#166534]',
                  ring: regFilter === 'verified' ? 'ring-2 ring-[#263B8C]' : '',
                },
                {
                  key: 'all' as const,
                  label: lang === 'gu' ? 'ઈમેઈલ અકન્ફર્મ' : 'Email Unconfirmed',
                  val: onboardingStats?.email_unconfirmed_users ?? 0,
                  tone: (onboardingStats?.email_unconfirmed_users ?? 0) > 0 ? 'text-[#B45309]' : 'text-[#334155]',
                  ring: regFilter === 'all' ? 'ring-2 ring-[#263B8C]' : '',
                },
                {
                  key: 'rejected' as const,
                  label: lang === 'gu' ? 'નામંજૂર' : 'Rejected',
                  val: onboardingStats?.rejected_members ?? 0,
                  tone: 'text-[#B91C1C]',
                  ring: regFilter === 'rejected' ? 'ring-2 ring-[#263B8C]' : '',
                },
              ].map((stat) => (
                <Card
                  key={stat.label}
                  className={`p-3.5 sm:p-4 cursor-pointer transition-all hover:border-[#263B8C]/40 ${stat.ring}`}
                  onClick={() => setRegFilter(stat.key)}
                >
                  <p className="text-[11px] text-[#475569]">{stat.label}</p>
                  <p className={`mt-0.5 font-display text-xl sm:text-2xl font-bold ${stat.tone}`}>
                    {stat.val.toLocaleString()}
                  </p>
                </Card>
              ))}
            </div>
          )}

          {isLiveSession ? (
            <Card className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    {lang === 'gu' ? 'લાઇવ સભ્ય નોંધણી અને મંજૂરી યાદી' : 'Live Member Registrations'}
                  </h2>
                  <p className="text-xs text-[#475569] mt-0.5">
                    {lang === 'gu'
                      ? 'નવા સભ્યની નોંધણી આપમેળે અહીં દેખાશે. Approve ક્લિક કરતા ઈમેઈલ કન્ફર્મ અને વેરિફાઈડ એક્સેસ તરત ચાલુ થશે.'
                      : 'Every new /register signup appears here automatically. Clicking Approve auto-confirms email, creates/links their family record, and upgrades access.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      ['pending', lang === 'gu' ? 'બાકી' : 'Pending'],
                      ['verified', lang === 'gu' ? 'મંજૂર' : 'Approved'],
                      ['rejected', lang === 'gu' ? 'નામંજૂર' : 'Rejected'],
                      ['all', lang === 'gu' ? 'બધા' : 'All'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setRegFilter(val)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border transition-colors ${
                        regFilter === val
                          ? 'bg-[#263B8C] text-white border-[#263B8C]'
                          : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                  <Button size="sm" variant="outline" onClick={() => void loadOnboardingData()} disabled={regLoading}>
                    {regLoading ? (lang === 'gu' ? 'લોડ...' : 'Refreshing...') : lang === 'gu' ? 'રીફ્રેશ' : 'Refresh'}
                  </Button>
                </div>
              </div>

              {/* Source Bifurcation Strip: DIR (Excel Directory) vs REG (Portal Signup) */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2 text-[#475569]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] text-[#263B8C] px-2 py-0.5 font-semibold">
                    DIR
                  </span>
                  <span>{lang === 'gu' ? 'કાયમી સભ્ય ID (મંજૂર / મર્જ થયેલ)' : 'Official Verified Member (Approved / Linked)'}</span>
                  <span className="text-[#CBD5E1]">|</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 font-semibold">
                    REG
                  </span>
                  <span>{lang === 'gu' ? 'અસ્થાયી નોંધણી (મંજૂરી બાકી)' : 'Temporary Pending Signup (removed on approval/merge)'}</span>
                </div>
                <div className="inline-flex items-center rounded-lg bg-white p-0.5 border border-[#CBD5E1]">
                  {(
                    [
                      ['all', lang === 'gu' ? 'બધા' : 'All Sources'],
                      ['dir', 'DIR'],
                      ['reg', 'REG'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSourceFilter(val)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                        sourceFilter === val
                          ? 'bg-[#263B8C] text-white'
                          : 'text-[#475569] hover:text-[#334155]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {regError && (
                <p className="text-xs text-[#92400E] bg-[#FEF3C7]/60 border border-[#C28E36]/40 rounded-lg px-3.5 py-2.5">
                  {regError}
                </p>
              )}

              {!regError && filteredRegistrations.length === 0 ? (
                <p className="text-sm text-[#475569]">
                  {regLoading
                    ? lang === 'gu' ? 'નોંધણી યાદી લોડ થઈ રહી છે...' : 'Loading registrations...'
                    : regFilter === 'pending'
                    ? lang === 'gu' ? 'કોઈ મંજૂરી બાકી નથી.' : 'All clear — no pending registrations.'
                    : lang === 'gu' ? 'આ ફિલ્ટરમાં કોઈ સભ્ય મળ્યા નથી.' : 'No registrations found for this filter.'}
                </p>
              ) : filteredRegistrations.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-[#475569]">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">{lang === 'gu' ? 'સભ્ય' : 'Member'}</th>
                        <th className="py-2.5 px-3 font-semibold">{lang === 'gu' ? 'ઈમેઈલ' : 'Email'}</th>
                        <th className="py-2.5 px-3 font-semibold">{lang === 'gu' ? 'વતન / શહેર / મોબાઇલ' : 'Village / City / Mobile'}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{lang === 'gu' ? 'રોલ' : 'Role'}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{lang === 'gu' ? 'સ્થિતિ' : 'Status'}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{lang === 'gu' ? 'તારીખ' : 'Registered'}</th>
                        <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">{lang === 'gu' ? 'ક્રિયા' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {filteredRegistrations.map((r) => (
                        <tr key={r.member_id} className="hover:bg-[#F8FAFC] align-top">
                          <td className="py-2.5 px-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-semibold text-[#334155]">{r.full_name_en}</p>
                              {r.member_code.startsWith('DIR-') ? (
                                <span className="rounded-full bg-[#DBEAFE] text-[#263B8C] px-1.5 py-0.5 text-[10px] font-semibold">
                                  {r.member_code.startsWith('DIR-F-') ? 'DIR-F' : r.member_code.startsWith('DIR-M-') ? 'DIR-M' : 'DIR'}
                                </span>
                              ) : r.family_code.startsWith('FAM-') || r.family_code.startsWith('DIR-') ? (
                                <span className="rounded-full bg-[#DBEAFE] text-[#263B8C] px-1.5 py-0.5 text-[10px] font-semibold">
                                  REG → FAM
                                </span>
                              ) : (
                                <span className="rounded-full bg-[#FEF3C7] text-[#92400E] px-1.5 py-0.5 text-[10px] font-semibold">
                                  REG
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#64748B]">
                              {r.member_code}
                              {r.family_code ? ` · ${r.family_code}` : ''}
                              {r.father_name ? ` · S/D of ${r.father_name}` : ''}
                            </p>
                          </td>
                          <td className="py-2.5 px-3">
                            <p className="font-mono text-xs text-[#334155] break-all">{r.email || '—'}</p>
                            {r.user_id && (
                              <span
                                className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                  r.email_confirmed
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {r.email_confirmed
                                  ? lang === 'gu' ? 'ઈમેઈલ કન્ફર્મ' : 'Confirmed'
                                  : lang === 'gu' ? 'ઈમેઈલ બાકી' : 'Unconfirmed'}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-[#475569]">
                            <p>{[r.native_village, r.current_city].filter(Boolean).join(' → ') || '—'}</p>
                            {r.mobile_number && <p className="font-mono text-[11px] text-[#64748B]">{r.mobile_number}</p>}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <Badge tone={['super_admin', 'main_admin'].includes(r.role_code) ? 'burgundy' : r.role_code === 'committee_admin' ? 'gold' : 'neutral'}>
                              {r.role_code.replace('_', ' ')}
                            </Badge>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <Badge tone={r.status === 'verified' ? 'green' : r.status === 'rejected' ? 'red' : 'amber'}>
                              {r.status}
                            </Badge>
                          </td>
                          <td className="py-2.5 px-3 text-xs font-mono text-[#64748B] whitespace-nowrap">
                            {new Date(r.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex flex-wrap justify-end gap-1.5">
                              {!r.member_code.startsWith('DIR-') && !r.family_code.startsWith('FAM-') && !r.family_code.startsWith('DIR-') && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openLinkModal(r)}
                                  title={lang === 'gu' ? 'એક્સેલ DIR સભ્ય સાથે જોડો' : 'Match & link with Excel Directory (DIR-*)'}
                                >
                                  <Link2 className="h-3.5 w-3.5" />
                                  {lang === 'gu' ? 'DIR જોડો' : 'Link DIR'}
                                </Button>
                              )}
                              {r.status !== 'verified' && (
                                <Button
                                  size="sm"
                                  disabled={actingMemberId === r.member_id}
                                  onClick={() => void handleRegistrationDecision(r.member_id, r.full_name_en, 'approve')}
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  {actingMemberId === r.member_id ? '...' : lang === 'gu' ? 'મંજૂર' : 'Approve'}
                                </Button>
                              )}
                              {r.user_id && !r.email_confirmed && canImportOrBank && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={confirmingUserId === r.user_id}
                                  onClick={() => void handleConfirmEmail(r.user_id!, r.email)}
                                >
                                  {confirmingUserId === r.user_id ? '...' : lang === 'gu' ? 'ઈમેઈલ કન્ફર્મ' : 'Confirm Email'}
                                </Button>
                              )}
                              {r.status === 'pending' && (
                                <Button
                                  size="sm"
                                  variant="danger"
                                  disabled={actingMemberId === r.member_id}
                                  onClick={() => void handleRegistrationDecision(r.member_id, r.full_name_en, 'reject')}
                                >
                                  <X className="h-3.5 w-3.5" />
                                  {lang === 'gu' ? 'નામંજૂર' : 'Reject'}
                                </Button>
                              )}
                              {canImportOrBank &&
                                r.role_code !== 'super_admin' &&
                                r.user_id !== state.session?.user_id &&
                                (pendingDeleteRegId === r.member_id ? (
                                  <div className="inline-flex items-center gap-1">
                                    <Button
                                      size="sm"
                                      variant="danger"
                                      disabled={deletingRegId === r.member_id}
                                      onClick={() => void handleDeleteRegistration(r.member_id, r.full_name_en, r.email)}
                                    >
                                      {deletingRegId === r.member_id ? '...' : lang === 'gu' ? 'કાઢી નાખો' : 'Confirm Delete'}
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      disabled={deletingRegId === r.member_id}
                                      onClick={() => setPendingDeleteRegId(null)}
                                    >
                                      {lang === 'gu' ? 'રદ' : 'Cancel'}
                                    </Button>
                                  </div>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-red-700 hover:bg-red-50"
                                    aria-label={`Delete ${r.full_name_en}`}
                                    title={lang === 'gu' ? 'ખાતું કાયમ માટે દૂર કરો' : 'Permanently delete registration'}
                                    onClick={() => setPendingDeleteRegId(r.member_id)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </Card>
          ) : (
            <Card className="p-4 sm:p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2"><Users className="h-5 w-5" /> Pending Members ({pendingMembers.length})</h2>
              {pendingMembers.length === 0 ? <p className="text-sm text-[#475569]">All clear.</p> : pendingMembers.map((m) => (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-sm">
                  <div><strong>{m.full_name_en}</strong> · {m.native_village} → {m.current_city}</div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => updateMemberStatus(m.id, 'verified')}><Check className="h-4 w-4" /> Approve</Button>
                    <Button size="sm" variant="danger" onClick={() => updateMemberStatus(m.id, 'rejected')}><X className="h-4 w-4" /> Reject</Button>
                  </div>
                </div>
              ))}
            </Card>
          )}

          <Card className="p-4 sm:p-5 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#263B8C]">Invitations ({pendingInv.length}) & Shok Sandesh ({pendingShok.length})</h2>
            {pendingInv.map((inv) => (
              <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-sm">
                <div><Badge tone="gold">Invitation</Badge> <strong>{inv.title_en}</strong> · {inv.host_name}</div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => updateInvitationStatus(inv.id, 'approved')}>Approve</Button>
                  <Button size="sm" variant="danger" onClick={() => updateInvitationStatus(inv.id, 'rejected')}>Reject</Button>
                </div>
              </div>
            ))}
            {pendingShok.map((sh) => (
              <div key={sh.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-sm">
                <div><Badge tone="shok">Shok Sandesh</Badge> <strong>{sh.deceased_name_en}</strong> · {sh.family_name}</div>
                <div className="flex gap-2">
                  <Button size="sm" variant="shok" onClick={() => updateShokStatus(sh.id, 'approved')}>Verify & Publish</Button>
                  <Button size="sm" variant="danger" onClick={() => updateShokStatus(sh.id, 'rejected')}>Reject</Button>
                </div>
              </div>
            ))}
            {pendingInv.length === 0 && pendingShok.length === 0 && <p className="text-sm text-[#475569]">All clear.</p>}
          </Card>

          <Card className="p-4 sm:p-5 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#263B8C]">
              Matrimonial ({pendingMat.length}), Reports ({pendingReports.length}), Tree ({pendingRels.length}), Scholarships ({pendingApps.length}), DPDP ({pendingDpdp.length})
            </h2>
            {pendingReports.map((rep) => (
              <div key={rep.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-sm">
                <div><Badge tone="red">Flagged Profile</Badge> <strong>{rep.reported_profile_code}</strong> — {rep.reason}</div>
                <div className="flex gap-2">
                  <Button size="sm" variant="danger" onClick={() => resolveMatrimonialReport(rep.id, 'suspend')}>Suspend Profile</Button>
                  <Button size="sm" variant="secondary" onClick={() => resolveMatrimonialReport(rep.id, 'dismiss')}>Dismiss</Button>
                </div>
              </div>
            ))}
            {pendingMat.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-sm">
                <div><Badge tone="burgundy">Matrimonial</Badge> <strong>{p.full_name}</strong> ({p.profile_code})</div>
                <Button size="sm" onClick={() => updateMatrimonialStatus(p.id, 'verified')}>Verify</Button>
              </div>
            ))}
            {pendingRels.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-sm">
                <div><Badge tone="gold">Tree Edge</Badge> {r.relation}</div>
                <Button size="sm" onClick={() => approveRelationship(r.id)}>Approve Edge</Button>
              </div>
            ))}
            {pendingApps.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-sm">
                <div><Badge tone="neutral">Scholarship</Badge> <strong>{a.applicant_name}</strong> · {a.scholarship_title}</div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => updateScholarshipStatus(a.id, 'approved')}>Approve</Button>
                  <Button size="sm" variant="danger" onClick={() => updateScholarshipStatus(a.id, 'rejected')}>Reject</Button>
                </div>
              </div>
            ))}
            {pendingDpdp.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3 text-sm">
                <div><Badge tone="amber">DPDP {d.request_type}</Badge> {d.details}</div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => resolveDataRequest(d.id, 'approved')}>Approve</Button>
                  <Button size="sm" variant="danger" onClick={() => resolveDataRequest(d.id, 'rejected')}>Reject</Button>
                </div>
              </div>
            ))}
            {pendingMat.length === 0 && pendingReports.length === 0 && pendingRels.length === 0 && pendingApps.length === 0 && pendingDpdp.length === 0 && (
              <p className="text-sm text-[#475569]">All clear.</p>
            )}
          </Card>
        </div>
      )}

      {tab === 'import' && canImportOrBank && (
        <Card className="p-4 sm:p-5 space-y-5">
          <div className="flex items-start gap-3">
            <Upload className="h-6 w-6 text-[#263B8C] mt-1" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#263B8C]">Vastipatrak CSV Staging Importer</h2>
              <p className="text-sm text-[#475569]">
                Upload verified CSV exports extracted offline from the 334-page Vastipatrak PDF. Automatically creates
                matching family records and flags duplicates before committing as <strong>Pending</strong>.
              </p>
            </div>
          </div>
          <input type="file" accept=".csv" onChange={handleCsvUpload} aria-label="Upload Vastipatrak CSV" className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#263B8C] file:text-white cursor-pointer" />
          {staged.length > 0 && (
            <div className="space-y-3">
              <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F8FAFC] text-[#334155]">
                    <tr>
                      <th className="p-2.5">Name</th>
                      <th className="p-2.5">Family ID</th>
                      <th className="p-2.5">Relation</th>
                      <th className="p-2.5">Village</th>
                      <th className="p-2.5">Gotra</th>
                      <th className="p-2.5">Duplicate Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {staged.map((s, idx) => (
                      <tr key={idx} className={s.dupScore >= 0.7 ? 'bg-red-50' : ''}>
                        <td className="p-2.5 font-medium">{s.fullName}</td>
                        <td className="p-2.5">{s.familyCode}</td>
                        <td className="p-2.5">{s.relationGu || s.relationRole}</td>
                        <td className="p-2.5">{s.nativeVillage}</td>
                        <td className="p-2.5">{s.gotra}</td>
                        <td className="p-2.5">{s.dupScore >= 0.7 ? <Badge tone="red">{Math.round(s.dupScore * 100)}% Skip</Badge> : `${Math.round(s.dupScore * 100)}%`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button onClick={commitImport}>Import Non-Duplicate Rows & Auto-Build Tree Edges</Button>
            </div>
          )}
        </Card>
      )}

      {tab === 'cms' && canCms && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-4 sm:p-5">
              <h2 className="font-display text-lg font-semibold text-[#263B8C] mb-4 flex items-center gap-2"><FileText className="h-5 w-5" /> Publish Bilingual News</h2>
              <form onSubmit={handleAddNews} className="space-y-3">
                <Input label="Title (English)" value={newsForm.title_en} onChange={(e) => setNewsForm({ ...newsForm, title_en: e.target.value })} required />
                <Input label="Title (Gujarati)" value={newsForm.title_gu} onChange={(e) => setNewsForm({ ...newsForm, title_gu: e.target.value })} />
                <Select label="Category" value={newsForm.category} onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}>
                  <option>Samaj News</option>
                  <option>Religious Activities</option>
                  <option>Educational Updates</option>
                  <option>Social Activities</option>
                  <option>Youth Forum</option>
                  <option>Important Announcements</option>
                </Select>
                <Input label="Summary" value={newsForm.summary_en} onChange={(e) => setNewsForm({ ...newsForm, summary_en: e.target.value })} required />
                <Textarea label="Full Body" value={newsForm.body_en} onChange={(e) => setNewsForm({ ...newsForm, body_en: e.target.value })} required />
                <Button type="submit">Publish Article</Button>
              </form>
            </Card>

            <Card className="p-4 sm:p-5">
              <h2 className="font-display text-lg font-semibold text-[#263B8C] mb-4 flex items-center gap-2"><CalendarPlus className="h-5 w-5" /> Publish Community Event</h2>
              <form onSubmit={handleAddEvent} className="space-y-3">
                <Input label="Event Title (EN)" value={eventForm.title_en} onChange={(e) => setEventForm({ ...eventForm, title_en: e.target.value })} required />
                <Input label="Event Title (GU)" value={eventForm.title_gu} onChange={(e) => setEventForm({ ...eventForm, title_gu: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Date" type="date" value={eventForm.event_date} onChange={(e) => setEventForm({ ...eventForm, event_date: e.target.value })} required />
                  <Input label="Start Time" type="time" value={eventForm.start_time} onChange={(e) => setEventForm({ ...eventForm, start_time: e.target.value })} required />
                </div>
                <Input label="Venue" value={eventForm.venue} onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })} required />
                <Textarea label="Description" value={eventForm.description_en} onChange={(e) => setEventForm({ ...eventForm, description_en: e.target.value })} required />
                <Button type="submit">Publish Event</Button>
              </form>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-4 sm:p-5 space-y-3">
              <h3 className="font-display text-base sm:text-lg font-semibold text-[#263B8C]">Published Articles ({state.news.length})</h3>
              {state.news.map((n) => (
                <div key={n.id} className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 text-sm">
                  <span className="truncate">{n.title_en}</span>
                  <Button size="sm" variant="ghost" className="text-red-700" onClick={() => deleteNewsArticle(n.id)}>Delete</Button>
                </div>
              ))}
            </Card>
            <Card className="p-4 sm:p-5 space-y-3">
              <h3 className="font-display text-base sm:text-lg font-semibold text-[#263B8C]">Published Events ({state.events.length})</h3>
              {state.events.length === 0 ? <p className="text-sm text-[#475569]">No events published.</p> : state.events.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 text-sm">
                  <span className="truncate">{ev.title_en}</span>
                  <Button size="sm" variant="ghost" className="text-red-700" onClick={() => deleteEvent(ev.id)}>Delete</Button>
                </div>
              ))}
            </Card>
          </div>

          {canImportOrBank && (
            <Card className="p-4 sm:p-5 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2"><Lock className="h-5 w-5" /> Trust Governance Settings</h2>
              <div className="rounded-xl bg-[#F8FAFC] p-4 flex flex-wrap items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold">Public Affiliated Trust Bank Details</p>
                  <p className="text-xs text-[#475569]">Keep OFF until the committee formally approves online display of Aug 2022 supplement bank account numbers.</p>
                </div>
                <Button size="sm" variant={state.publicBankDetailsEnabled ? 'primary' : 'outline'} onClick={togglePublicBankDetails}>
                  {state.publicBankDetailsEnabled ? 'Enabled' : 'Gated OFF'}
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'roles' && canImportOrBank && (
        <Card className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#263B8C]">
                {lang === 'gu' ? 'રોલ અને એડમિન અધિકારો' : 'Portal Users & Admin Role Management'}
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {lang === 'gu'
                  ? 'સુપર એડમિન અને મુખ્ય એડમિન અન્ય સભ્યોને એડમિન/કમિટી અધિકારો આપી શકે છે. ફક્ત સુપર એડમિન જ સુપર એડમિન બનાવી શકે છે.'
                  : 'Super Admins and Main Admins can assign admin/committee roles to registered users. Only a Super Admin can grant or modify the Super Admin role.'}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => void loadPortalUsers()} disabled={rolesLoading}>
              {rolesLoading ? (lang === 'gu' ? 'લોડ થઈ રહ્યું છે...' : 'Refreshing...') : lang === 'gu' ? 'રીફ્રેશ' : 'Refresh'}
            </Button>
          </div>

          {rolesError && (
            <p className="text-xs text-[#92400E] bg-[#FEF3C7]/60 border border-[#C28E36]/40 rounded-lg px-3.5 py-2.5">
              {rolesError}
            </p>
          )}

          {portalUsers.length === 0 && !rolesLoading && !rolesError ? (
            <p className="text-sm text-[#475569]">
              {lang === 'gu' ? 'કોઈ નોંધાયેલ પોર્ટલ યુઝર મળ્યો નથી.' : 'No registered portal users found yet.'}
            </p>
          ) : portalUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-[#475569]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">{lang === 'gu' ? 'નામ' : 'Name'}</th>
                    <th className="py-2.5 px-3 font-semibold">{lang === 'gu' ? 'ઈમેઈલ' : 'Email'}</th>
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{lang === 'gu' ? 'હાલનો રોલ' : 'Current Role'}</th>
                    <th className="py-2.5 px-3 font-semibold min-w-[200px]">{lang === 'gu' ? 'નવો રોલ' : 'Assign Role'}</th>
                    <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">{lang === 'gu' ? 'ક્રિયા' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {portalUsers.map((u) => {
                    const isSelf = u.user_id === state.session?.user_id;
                    const targetIsSuper = u.role_code === 'super_admin';
                    const lockedForMainAdmin = targetIsSuper && role !== 'super_admin';
                    const draftRole = roleDrafts[u.user_id] ?? u.role_code;
                    const changed = draftRole !== u.role_code;
                    return (
                      <tr key={u.user_id} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 px-3 font-semibold text-[#334155]">
                          {u.full_name}
                          {isSelf && <span className="ml-1.5 text-[11px] font-normal text-[#64748B]">({lang === 'gu' ? 'તમે' : 'You'})</span>}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs text-[#475569]">{u.email}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <Badge tone={u.role_code === 'super_admin' || u.role_code === 'main_admin' ? 'burgundy' : u.role_code === 'committee_admin' ? 'gold' : 'neutral'}>
                            {u.role_code.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            value={draftRole}
                            disabled={lockedForMainAdmin || savingRoleId === u.user_id}
                            onChange={(e) => setRoleDrafts((prev) => ({ ...prev, [u.user_id]: e.target.value as AppRole }))}
                            className="w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs bg-white disabled:opacity-60"
                          >
                            {(role === 'super_admin' || targetIsSuper) && (
                              <option value="super_admin">Super Admin</option>
                            )}
                            <option value="main_admin">Main Admin</option>
                            <option value="committee_admin">Committee Admin</option>
                            <option value="content_editor">Content Editor</option>
                            <option value="family_rep">Family Representative</option>
                            <option value="matrimonial_member">Matrimonial Member</option>
                            <option value="verified_member">Verified Member</option>
                            <option value="pending_member">Pending Member</option>
                          </select>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <Button
                            size="sm"
                            disabled={!changed || lockedForMainAdmin || savingRoleId === u.user_id || (isSelf && !['super_admin', 'main_admin'].includes(draftRole))}
                            onClick={() => void handleSaveRole(u.user_id, u.email)}
                          >
                            {savingRoleId === u.user_id
                              ? lang === 'gu' ? 'સાચવાઈ રહ્યું છે...' : 'Saving...'
                              : lang === 'gu' ? 'સાચવો' : 'Save Role'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : null}
        </Card>
      )}

      {tab === 'audit' && canImportOrBank && (
        <div className="space-y-6">
          <Card className="p-4 sm:p-5 overflow-x-auto">
            <h2 className="font-display text-lg font-semibold text-[#263B8C] mb-4">Contact Inquiries ({state.contactInquiries.length})</h2>
            {state.contactInquiries.length === 0 ? <p className="text-sm text-[#475569]">No inquiries submitted yet.</p> : (
              <div className="divide-y divide-[#E2E8F0] text-sm">
                {state.contactInquiries.map((inq) => (
                  <div key={inq.id} className="py-3">
                    <strong>{inq.name}</strong> ({inq.contact}) — {inq.message}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-4 sm:p-5 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#263B8C]">
                  {lang === 'gu' ? 'ઓડિટ લોગ (લાઇવ Supabase)' : 'Immutable Audit Log'}
                </h2>
                <p className="text-xs text-[#475569]">
                  {liveAuditLogs.length > 0
                    ? lang === 'gu'
                      ? `${liveAuditLogs.length} લાઇવ સુરક્ષિત ઘટનાઓ.`
                      : `Showing ${liveAuditLogs.length} live database audit events.`
                    : lang === 'gu'
                    ? 'જુના સેન્ડબોક્સ લોગ્સ દૂર કરવામાં આવ્યા છે.'
                    : 'Only real portal & database actions are shown (retired sandbox logs cleared).'}
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={() => void loadLiveAuditLogs()} disabled={auditLoading}>
                {auditLoading ? (lang === 'gu' ? 'લોડ થઈ રહ્યું છે...' : 'Refreshing...') : lang === 'gu' ? 'રીફ્રેશ' : 'Refresh'}
              </Button>
            </div>
            {(liveAuditLogs.length > 0 ? liveAuditLogs : state.auditLogs).length === 0 ? (
              <p className="text-sm text-[#475569]">
                {lang === 'gu' ? 'હજી કોઈ લાઇવ ઓડિટ ઘટના નોંધાઈ નથી.' : 'No live audit events recorded yet.'}
              </p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="p-2.5">{lang === 'gu' ? 'સમય' : 'Timestamp'}</th>
                    <th className="p-2.5">{lang === 'gu' ? 'યુઝર' : 'Actor'}</th>
                    <th className="p-2.5">{lang === 'gu' ? 'ક્રિયા' : 'Action'}</th>
                    <th className="p-2.5">{lang === 'gu' ? 'વિગત' : 'Summary'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {(liveAuditLogs.length > 0 ? liveAuditLogs : state.auditLogs).map((log) => (
                    <tr key={log.id} className="hover:bg-[#F8FAFC]">
                      <td className="p-2.5 font-mono whitespace-nowrap">{new Date(log.created_at).toLocaleString()}</td>
                      <td className="p-2.5">{log.actor_email} ({log.actor_role})</td>
                      <td className="p-2.5 whitespace-nowrap"><Badge tone="burgundy">{log.action}</Badge></td>
                      <td className="p-2.5">{log.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      )}
      {/* Match & Link REG-* Registration to Existing DIR-* Excel Record */}
      <Modal
        open={Boolean(linkModalReg)}
        onClose={() => setLinkModalReg(null)}
        title={
          lang === 'gu'
            ? 'એક્સેલ ડિરેક્ટરી (DIR) સાથે જોડો'
            : 'Link Registration to Excel Directory (DIR)'
        }
      >
        {linkModalReg && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#334155]">{linkModalReg.full_name_en}</span>
                <span className="rounded-full bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 text-[10px] font-semibold">
                  {linkModalReg.member_code}
                </span>
              </div>
              <p className="text-[#475569] font-mono text-[11px]">{linkModalReg.email || '—'}</p>
              <p className="text-[#64748B]">
                {[linkModalReg.mobile_number, linkModalReg.native_village, linkModalReg.current_city]
                  .filter(Boolean)
                  .join(' · ') || 'No phone/city provided yet'}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void loadDirectoryMatches(linkModalReg.member_id, dirSearch);
              }}
              className="space-y-2.5"
            >
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="h-3.5 w-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={dirSearch}
                    onChange={(e) => setDirSearch(e.target.value)}
                    placeholder={lang === 'gu' ? 'નામ, DIR-M/F/U ID, FAM ID, મોબાઇલ...' : 'Search DIR name, DIR-M/F/U, FAM ID, mobile...'}
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#CBD5E1] text-xs outline-none focus:border-[#263B8C]"
                  />
                </div>
                <Button type="submit" size="sm" variant="outline" disabled={dirMatchLoading}>
                  {lang === 'gu' ? 'શોધો' : 'Search'}
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#475569] font-medium">
                  {lang === 'gu' ? 'પરિવારમાં જોડતી વખતે સંબંધ:' : 'Relation when joining family:'}
                </span>
                <select
                  value={joinRelation}
                  onChange={(e) => setJoinRelation(e.target.value)}
                  className="rounded-lg border border-[#CBD5E1] px-2.5 py-1 text-xs bg-white outline-none focus:border-[#263B8C]"
                >
                  <option value="Self">{lang === 'gu' ? 'સ્વયં (Self)' : 'Self'}</option>
                  <option value="Spouse">{lang === 'gu' ? 'જીવનસાથી' : 'Spouse'}</option>
                  <option value="Son">{lang === 'gu' ? 'પુત્ર' : 'Son'}</option>
                  <option value="Daughter">{lang === 'gu' ? 'પુત્રી' : 'Daughter'}</option>
                  <option value="Father">{lang === 'gu' ? 'પિતા' : 'Father'}</option>
                  <option value="Mother">{lang === 'gu' ? 'માતા' : 'Mother'}</option>
                  <option value="Daughter-in-law">{lang === 'gu' ? 'પુત્રવધૂ' : 'Daughter-in-law'}</option>
                  <option value="Son-in-law">{lang === 'gu' ? 'જમાઈ' : 'Son-in-law'}</option>
                  <option value="Brother">{lang === 'gu' ? 'ભાઈ' : 'Brother'}</option>
                  <option value="Sister">{lang === 'gu' ? 'બહેન' : 'Sister'}</option>
                  <option value="Grandson">{lang === 'gu' ? 'પૌત્ર' : 'Grandson'}</option>
                  <option value="Granddaughter">{lang === 'gu' ? 'પૌત્રી' : 'Granddaughter'}</option>
                  <option value="Family Member">{lang === 'gu' ? 'પરિવાર સભ્ય' : 'Family Member'}</option>
                </select>
              </div>
            </form>

            {dirMatchError && (
              <p className="text-xs text-[#92400E] bg-[#FEF3C7]/60 border border-[#C28E36]/40 rounded-lg px-3 py-2">
                {dirMatchError}
              </p>
            )}

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {dirMatchLoading ? (
                <p className="text-xs text-[#475569] py-4 text-center">
                  {lang === 'gu' ? 'DIR રેકોર્ડ શોધાઈ રહ્યા છે...' : 'Searching directory records...'}
                </p>
              ) : dirMatches.length === 0 ? (
                <p className="text-xs text-[#475569] py-4 text-center">
                  {lang === 'gu'
                    ? 'કોઈ મેળ ખાતો DIR રેકોર્ડ મળ્યો નથી. ઉપરથી જાતે શોધો અથવા સામાન્ય Approve વાપરો.'
                    : 'No automatic DIR matches found. Try manual search above, or use regular Approve for a new household.'}
                </p>
              ) : (
                dirMatches.map((c) => (
                  <div
                    key={c.target_member_id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-xs text-[#334155]">{c.full_name_en}</span>
                          <span className="rounded-full bg-[#DBEAFE] text-[#263B8C] px-1.5 py-0.5 text-[10px] font-semibold">
                            {c.member_code}
                          </span>
                          {c.family_code && (
                            <span className="text-[10px] font-mono text-[#64748B]">{c.family_code}</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          {[c.mobile_number, c.current_city, c.native_village].filter(Boolean).join(' · ') || '—'}
                        </p>
                      </div>
                      <Badge tone={c.match_score >= 95 ? 'green' : c.match_score >= 85 ? 'gold' : 'neutral'}>
                        {c.match_reason}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#F1F5F9]">
                      {c.already_linked ? (
                        <Badge tone="neutral">{lang === 'gu' ? 'પહેલેથી જોડાયેલ' : 'Already Linked'}</Badge>
                      ) : (
                        <Button
                          size="sm"
                          disabled={linkingTargetId !== null}
                          onClick={() => void handleLinkToDirectory(c, 'link_member')}
                        >
                          {linkingTargetId === `${c.target_member_id}:link_member`
                            ? '...'
                            : lang === 'gu'
                            ? 'આ જ વ્યક્તિ (મર્જ)'
                            : 'Link Same Person'}
                        </Button>
                      )}
                      {c.family_id && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={linkingTargetId !== null}
                          onClick={() => void handleLinkToDirectory(c, 'join_family')}
                        >
                          {linkingTargetId === `${c.target_member_id}:join_family`
                            ? '...'
                            : lang === 'gu'
                            ? `પરિવાર ${c.family_code} માં જોડો`
                            : `Join Family ${c.family_code}`}
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
            <p className="text-[11px] text-[#64748B]">
              <strong>{lang === 'gu' ? 'આ જ વ્યક્તિ:' : 'Link Same Person:'}</strong>{' '}
              {lang === 'gu'
                ? 'REG રેકોર્ડ દૂર કરી DIR-M સાથે લૉગિન જોડે છે (કોઈ ડુપ્લિકેટ નહીં).'
                : 'Merges login into the permanent DIR-M record and removes the temporary REG row (zero duplicates).'}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
