import { useState } from 'react';
import { Search, Users, Lock, Database } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GOTRA_LIST, OFFICIAL_ZONES } from '@/lib/verifiedData';
import { maskPhone } from '@/lib/utils';
import type { MemberProfile } from '@/lib/types';
import { Badge, Button, Card, EmptyState, Modal, SectionHeading } from '@/components/ui/Primitives';

export function DirectoryPage() {
  const { lang, state, loadSandboxPreviewData } = useApp();
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState('all');
  const [gotra, setGotra] = useState('all');
  const [blood, setBlood] = useState('all');
  const [selected, setSelected] = useState<MemberProfile | null>(null);
  const [visibleCount, setVisibleCount] = useState(30);

  const isAdmin = ['super_admin', 'main_admin', 'committee_admin'].includes(state.session?.role || '');

  const verified = state.members.filter((m) => {
    if (m.status !== 'verified' && !isAdmin) return false;
    if (zone !== 'all' && m.zone_slug !== zone) return false;
    if (gotra !== 'all' && m.gotra !== gotra) return false;
    if (blood !== 'all') {
      if (!isAdmin && m.privacy_settings.blood_group === 'private') return false;
      if (m.blood_group !== blood) return false;
    }
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      m.full_name_en.toLowerCase().includes(q) ||
      (m.full_name_gu || '').toLowerCase().includes(q) ||
      m.native_village.toLowerCase().includes(q) ||
      m.current_city.toLowerCase().includes(q) ||
      m.family_code.toLowerCase().includes(q) ||
      m.gotra.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-4">
      <SectionHeading
        as="h1"
        align="left"
        eyebrow="Protected Member Database · Noindex"
        title={lang === 'gu' ? 'ડિજિટલ ઈ-વસ્તીપત્રક' : 'Digital E-Vastipatrak'}
        subtitle="Search by name, surname, native village, city, Family ID, Gotra, or Blood Group. Contact privacy settings are enforced per member."
      />

      {/* Search & Filters */}
      <Card className="p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-1">
            <Search className="h-4 w-4 text-[#475569] absolute left-3 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setVisibleCount(30); }}
              placeholder="Name, Family ID, Village..."
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#CBD5E1] text-sm min-h-[44px]"
            />
          </div>
          <select value={zone} onChange={(e) => { setZone(e.target.value); setVisibleCount(30); }} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]">
            <option value="all">All 10 Zones</option>
            {OFFICIAL_ZONES.map((z) => (
              <option key={z.slug} value={z.slug}>{lang === 'gu' ? z.name_gu : z.name_en}</option>
            ))}
          </select>
          <select value={gotra} onChange={(e) => { setGotra(e.target.value); setVisibleCount(30); }} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]">
            <option value="all">All Gotras</option>
            {GOTRA_LIST.map((g) => (
              <option key={g.en} value={g.en}>{lang === 'gu' ? g.gu : g.en}</option>
            ))}
          </select>
          <select value={blood} onChange={(e) => { setBlood(e.target.value); setVisibleCount(30); }} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]">
            <option value="all">Any Blood Group</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        {verified.length > 0 && (
          <p className="mt-3 text-xs text-[#475569]">
            {lang === 'gu'
              ? `${verified.length} માંથી ${Math.min(visibleCount, verified.length)} સભ્યો દર્શાવવામાં આવ્યા છે.`
              : `Showing ${Math.min(visibleCount, verified.length)} of ${verified.length} verified records.`}
          </p>
        )}
      </Card>

      {verified.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Directory Records Loaded Yet"
          description="Real Vastipatrak member records are imported securely by Admin using the CSV/Excel Staging Importer after verification. Zero private personal data is hardcoded in this app."
          action={
            <Button variant="gold" onClick={loadSandboxPreviewData}>
              <Database className="h-4 w-4" /> Load [TEST] Sandbox Fixtures
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {verified.slice(0, visibleCount).map((m) => {
            const canSeePhone = isAdmin || m.privacy_settings.phone !== 'private';
            return (
              <Card key={m.id} className="p-5 hover:border-[#C28E36] transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge tone="gold">{m.family_code}</Badge>
                    <div className="flex items-center gap-1.5">
                      {(isAdmin || m.privacy_settings.blood_group !== 'private') && m.blood_group !== 'unknown' && (
                        <Badge tone="burgundy">{m.blood_group}</Badge>
                      )}
                      <Badge tone={m.status === 'verified' ? 'green' : 'amber'}>{m.status}</Badge>
                    </div>
                  </div>
                  <h2 className="font-semibold text-base text-[#334155]">{m.full_name_en}</h2>
                  <p className="text-xs text-[#92400E] mt-0.5">{m.relation_to_head} · {m.gotra}</p>
                  <div className="mt-3 space-y-1 text-xs text-[#475569]">
                    <p><strong>Native Village:</strong> {m.native_village || '—'}</p>
                    <p><strong>Current City:</strong> {m.current_city || '—'}</p>
                    {m.residential_address && (
                      <p className="line-clamp-2"><strong>Address:</strong> {m.residential_address}</p>
                    )}
                    <p><strong>Education / Work:</strong> {m.education || '—'} · {m.occupation_type || '—'}</p>
                    <p className="flex items-center gap-1">
                      <Lock className="h-3 w-3 text-[#92400E]" />
                      <span><strong>Phone:</strong> {canSeePhone ? (m.mobile_number || '—') : maskPhone(m.mobile_number)}</span>
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="mt-4 w-full" onClick={() => setSelected(m)}>
                  View Member Profile
                </Button>
              </Card>
            );
          })}
        </div>
        {verified.length > visibleCount && (
          <div className="flex justify-center pt-1">
            <Button variant="outline" onClick={() => setVisibleCount((c) => c + 30)}>
              {lang === 'gu'
                ? `વધુ બતાવો (${verified.length - visibleCount} બાકી)`
                : `Load More (${verified.length - visibleCount} remaining)`}
            </Button>
          </div>
        )}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.full_name_en || ''}>
        {selected && (
          <div className="space-y-3 text-sm text-[#334155]">
            <div className="flex flex-wrap gap-2">
              <Badge tone="gold">Family: {selected.family_code}</Badge>
              <Badge tone="burgundy">{selected.member_code}</Badge>
              <Badge tone="neutral">{selected.gotra}</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <p><strong>Father:</strong> {selected.father_name}</p>
              <p><strong>Mother:</strong> {selected.mother_name}</p>
              <p><strong>Spouse:</strong> {selected.spouse_name || '—'}</p>
              <p><strong>Marital Status:</strong> {selected.marital_status}</p>
              <p><strong>Blood Group:</strong> {isAdmin || selected.privacy_settings.blood_group !== 'private' ? selected.blood_group : 'Hidden by member preference'}</p>
              <p><strong>Native Village:</strong> {selected.native_village}</p>
              <p><strong>Current City:</strong> {selected.current_city}</p>
              <p><strong>Education:</strong> {selected.education || '—'}</p>
              <p><strong>Occupation:</strong> {selected.occupation_type || '—'}</p>
              <p><strong>Phone:</strong> {isAdmin || selected.privacy_settings.phone !== 'private' ? (selected.mobile_number || '—') : 'Hidden by member preference'}</p>
            </div>
            {(isAdmin || selected.privacy_settings.address !== 'private') && selected.residential_address && (
              <p className="pt-2 border-t border-[#E2E8F0]"><strong>Address:</strong> {selected.residential_address}</p>
            )}
            {selected.business_name && (
              <p className="pt-2 border-t border-[#E2E8F0]"><strong>Business / Org:</strong> {selected.business_name}</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
