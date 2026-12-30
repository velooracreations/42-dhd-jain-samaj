import React, { useState } from 'react';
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
  Shield,
  Users,
  Upload,
  Check,
  X,
  Database,
  FileText,
  Lock,
  Trash2,
  CalendarPlus,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { OFFICIAL_ZONES } from '@/lib/verifiedData';
import { computeDuplicateScore, slugify } from '@/lib/utils';
import type { FamilyRecord, MemberProfile, SamajEvent } from '@/lib/types';
import { Badge, Button, Card, Input, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

interface StagedRow {
  fullName: string;
  familyCode: string;
  nativeVillage: string;
  currentCity: string;
  zoneSlug: string;
  gotra: string;
  bloodGroup: string;
  mobile: string;
  dupScore: number;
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

  const [tab, setTab] = useState<'overview' | 'approvals' | 'import' | 'cms' | 'audit'>(canApprove ? 'overview' : 'cms');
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

  const chartData = OFFICIAL_ZONES.map((z) => ({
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
          const cand = {
            fullName: r.full_name || r.name || r['Full Name'] || 'Unnamed',
            familyCode: r.family_code || r['Family ID'] || `IMP-${Math.floor(Math.random() * 9000 + 1000)}`,
            nativeVillage: r.native_village || r['Native Village'] || '',
            currentCity: r.current_city || r['City'] || '',
            zoneSlug: r.zone_slug || 'ahmedabad',
            gotra: r.gotra || 'Uttareshwar',
            bloodGroup: r.blood_group || 'unknown',
            mobile: r.mobile || r['Phone'] || '',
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
        notify(`Parsed ${mapped.length} CSV rows with duplicate detection.`);
      },
    });
  };

  const commitImport = () => {
    const nonDup = staged.filter((s) => s.dupScore < 0.7);
    const famMap = new Map<string, FamilyRecord>();
    const created: MemberProfile[] = nonDup.map((s, idx) => {
      if (!famMap.has(s.familyCode)) {
        famMap.set(s.familyCode, {
          id: `fam-${s.familyCode}`,
          family_code: s.familyCode,
          head_name_en: s.fullName,
          zone_slug: s.zoneSlug,
          sub_area: s.currentCity || 'Pending',
          native_village: s.nativeVillage || 'Pending',
          gotra: s.gotra,
          current_city: s.currentCity || 'Pending',
          qr_token: `qr-${s.familyCode}-${Date.now().toString(36)}`,
          verification_status: 'pending',
          created_at: new Date().toISOString(),
        });
      }
      return {
        id: `imp-${Date.now()}-${idx}`,
        member_code: `IMP-${Date.now().toString().slice(-4)}-${idx}`,
        family_id: `fam-${s.familyCode}`,
        family_code: s.familyCode,
        full_name_en: s.fullName,
        gender: 'other',
        dob_precision: 'year',
        father_name: 'To be verified',
        mother_name: 'To be verified',
        relation_to_head: 'Member',
        marital_status: 'single',
        blood_group: (['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].includes(s.bloodGroup)
          ? s.bloodGroup
          : 'unknown') as MemberProfile['blood_group'],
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
    importBulkMembers(created, Array.from(famMap.values()));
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

  const totalPending =
    pendingMembers.length +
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
        {canImportOrBank && (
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
        <button type="button" onClick={() => setTab('overview')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'overview' ? 'bg-[#1E3A8A] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#0F172A]'}`}>
          Overview & Setup
        </button>
        {canApprove && (
          <button type="button" onClick={() => setTab('approvals')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'approvals' ? 'bg-[#1E3A8A] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#0F172A]'}`}>
            Approvals ({totalPending})
          </button>
        )}
        {canImportOrBank && (
          <button type="button" onClick={() => setTab('import')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'import' ? 'bg-[#1E3A8A] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#0F172A]'}`}>
            CSV Importer
          </button>
        )}
        {canCms && (
          <button type="button" onClick={() => setTab('cms')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'cms' ? 'bg-[#1E3A8A] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#0F172A]'}`}>
            CMS & Events
          </button>
        )}
        {canImportOrBank && (
          <button type="button" onClick={() => setTab('audit')} className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium cursor-pointer min-h-[40px] ${tab === 'audit' ? 'bg-[#1E3A8A] text-[#FFFFFF]' : 'bg-white border border-[#E2E8F0] text-[#0F172A]'}`}>
            Audit & Inquiries ({state.auditLogs.length})
          </button>
        )}
      </div>

      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Members', val: state.members.length },
              { label: 'Families', val: state.families.length },
              { label: 'Pending Reg', val: pendingMembers.length },
              { label: 'Pending Invitations', val: pendingInv.length },
              { label: 'Pending Shok', val: pendingShok.length },
              { label: 'Flagged Profiles', val: pendingReports.length },
            ].map((k) => (
              <Card key={k.label} className="p-3.5 sm:p-4">
                <p className="text-[11px] text-[#475569]">{k.label}</p>
                <p className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-[#1E3A8A]">{k.val}</p>
              </Card>
            ))}
          </div>

          <Card className="p-4 sm:p-5 bg-[#F8FAFC] border-[#C28E36]/45 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#1E3A8A] flex items-center gap-2">
                <Shield className="h-5 w-5" /> Supabase Production Database Checklist
              </h2>
              <Badge tone={state.dbStatus === 'live' ? 'green' : 'amber'}>
                {state.dbStatus === 'live' ? 'Live Connected' : 'SQL Migration Pending'}
              </Badge>
            </div>
            <ol className="list-decimal list-inside text-sm text-[#0F172A] space-y-1.5">
              <li>Open Supabase SQL Editor for project <code>gjldldvmhhfjprxfayti</code> (<code>42jainsetu@gmail.com</code>).</li>
              <li>Run <code>supabase/schema.sql</code> (39 relational tables + enums + trigram/FK indexes).</li>
              <li>Run <code>supabase/rls.sql</code> (hardened RLS policies, guard triggers, masked directory RPC & Storage buckets).</li>
              <li>Run <code>supabase/seed_public_metadata.sql</code> (10 zones, 22 affiliated trusts, roles, news categories — zero private data).</li>
              <li>Assign the initial <code>super_admin</code> role inside <code>public.user_role_assignments</code> for the verified trust administrator.</li>
            </ol>
          </Card>

          <Card className="p-4 sm:p-5">
            <h2 className="font-display text-lg font-semibold text-[#1E3A8A]">
              Historical 2022 Printed Vastipatrak Distribution (Families by Zone)
            </h2>
            <p className="text-xs text-[#475569] mb-5">
              Reference data from Aug 2022 Supplement Page 7 (1,001 total families). Not live DB member counts.
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="zone" tick={{ fontSize: 12, fill: '#0F172A' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#0F172A' }} />
                  <Tooltip />
                  <Bar dataKey="families" fill="#1E3A8A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {tab === 'approvals' && canApprove && (
        <div className="space-y-6">
          <Card className="p-4 sm:p-5 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#1E3A8A] flex items-center gap-2"><Users className="h-5 w-5" /> Pending Members ({pendingMembers.length})</h2>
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

          <Card className="p-4 sm:p-5 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#1E3A8A]">Invitations ({pendingInv.length}) & Shok Sandesh ({pendingShok.length})</h2>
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
            <h2 className="font-display text-lg font-semibold text-[#1E3A8A]">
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
            <Upload className="h-6 w-6 text-[#1E3A8A] mt-1" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1E3A8A]">Vastipatrak CSV Staging Importer</h2>
              <p className="text-sm text-[#475569]">
                Upload verified CSV exports extracted offline from the 334-page Vastipatrak PDF. Automatically creates
                matching family records and flags duplicates before committing as <strong>Pending</strong>.
              </p>
            </div>
          </div>
          <input type="file" accept=".csv" onChange={handleCsvUpload} aria-label="Upload Vastipatrak CSV" className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#1E3A8A] file:text-white cursor-pointer" />
          {staged.length > 0 && (
            <div className="space-y-3">
              <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F8FAFC] text-[#0F172A]">
                    <tr>
                      <th className="p-2.5">Name</th>
                      <th className="p-2.5">Family ID</th>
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
                        <td className="p-2.5">{s.nativeVillage}</td>
                        <td className="p-2.5">{s.gotra}</td>
                        <td className="p-2.5">{s.dupScore >= 0.7 ? <Badge tone="red">{Math.round(s.dupScore * 100)}% Skip</Badge> : `${Math.round(s.dupScore * 100)}%`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button onClick={commitImport}>Import Non-Duplicate Rows as Pending</Button>
            </div>
          )}
        </Card>
      )}

      {tab === 'cms' && canCms && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-4 sm:p-5">
              <h2 className="font-display text-lg font-semibold text-[#1E3A8A] mb-4 flex items-center gap-2"><FileText className="h-5 w-5" /> Publish Bilingual News</h2>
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
              <h2 className="font-display text-lg font-semibold text-[#1E3A8A] mb-4 flex items-center gap-2"><CalendarPlus className="h-5 w-5" /> Publish Community Event</h2>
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
              <h3 className="font-display text-base sm:text-lg font-semibold text-[#1E3A8A]">Published Articles ({state.news.length})</h3>
              {state.news.map((n) => (
                <div key={n.id} className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 text-sm">
                  <span className="truncate">{n.title_en}</span>
                  <Button size="sm" variant="ghost" className="text-red-700" onClick={() => deleteNewsArticle(n.id)}>Delete</Button>
                </div>
              ))}
            </Card>
            <Card className="p-4 sm:p-5 space-y-3">
              <h3 className="font-display text-base sm:text-lg font-semibold text-[#1E3A8A]">Published Events ({state.events.length})</h3>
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
              <h2 className="font-display text-lg font-semibold text-[#1E3A8A] flex items-center gap-2"><Lock className="h-5 w-5" /> Trust Governance Settings</h2>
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

      {tab === 'audit' && canImportOrBank && (
        <div className="space-y-6">
          <Card className="p-4 sm:p-5 overflow-x-auto">
            <h2 className="font-display text-lg font-semibold text-[#1E3A8A] mb-4">Contact Inquiries ({state.contactInquiries.length})</h2>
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
            <h2 className="font-display text-lg font-semibold text-[#1E3A8A] mb-4">Immutable Audit Log</h2>
            {state.auditLogs.length === 0 ? (
              <p className="text-sm text-[#475569]">No audit events recorded yet.</p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F8FAFC]">
                  <tr>
                    <th className="p-2.5">Timestamp</th>
                    <th className="p-2.5">Actor</th>
                    <th className="p-2.5">Action</th>
                    <th className="p-2.5">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {state.auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="p-2.5 font-mono">{new Date(log.created_at).toLocaleString()}</td>
                      <td className="p-2.5">{log.actor_email} ({log.actor_role})</td>
                      <td className="p-2.5"><Badge tone="burgundy">{log.action}</Badge></td>
                      <td className="p-2.5">{log.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
