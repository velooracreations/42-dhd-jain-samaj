import { useMemo, useState } from 'react';
import { Search, Users, Lock, LayoutGrid, Table2, MapPin, Phone, Trash2, AlertTriangle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GOTRA_LIST, OFFICIAL_ZONES } from '@/lib/verifiedData';
import { maskPhone } from '@/lib/utils';
import type { MemberProfile } from '@/lib/types';
import { Badge, Button, Card, EmptyState, Modal, SectionHeading } from '@/components/ui/Primitives';

export function DirectoryPage() {
  const { lang, state, deleteMember } = useApp();
  const isGu = lang === 'gu';
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState('all');
  const [gotra, setGotra] = useState('all');
  const [blood, setBlood] = useState('all');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [selected, setSelected] = useState<MemberProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MemberProfile | null>(null);
  const [deleteEmptyFamily, setDeleteEmptyFamily] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [visibleCount, setVisibleCount] = useState(50);

  const isAdmin = ['super_admin', 'main_admin', 'committee_admin'].includes(state.session?.role || '');
  const canDelete = ['super_admin', 'main_admin'].includes(state.session?.role || '');

  const isLastMemberInFamily = (m: MemberProfile | null) =>
    Boolean(
      m &&
        m.family_id &&
        state.members.filter((x) => x.family_id === m.family_id && x.id !== m.id).length === 0
    );

  const openDeleteConfirm = (m: MemberProfile) => {
    setDeleteEmptyFamily(isLastMemberInFamily(m));
    setDeleteTarget(m);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteMember(deleteTarget.id, deleteEmptyFamily);
    setDeleting(false);
    if (res.ok) {
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
    }
  };

  const zoneLabel = useMemo(() => {
    const map = new Map<string, string>();
    OFFICIAL_ZONES.forEach((z) => map.set(z.slug, isGu ? z.name_gu : z.name_en));
    return (slug: string) => map.get(slug) || slug;
  }, [isGu]);

  const verified = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.members.filter((m) => {
      if (m.status !== 'verified' && !isAdmin) return false;
      if (zone !== 'all' && m.zone_slug !== zone) return false;
      if (gotra !== 'all' && m.gotra !== gotra) return false;
      if (blood !== 'all') {
        if (!isAdmin && m.privacy_settings.blood_group === 'private') return false;
        if (m.blood_group !== blood) return false;
      }
      if (!q) return true;
      const hay = [
        m.full_name_en,
        m.full_name_gu,
        m.family_code,
        m.member_code,
        m.mobile_number,
        m.sub_area,
        m.current_city,
        m.current_state,
        m.pincode,
        m.residential_address,
        m.native_village,
        m.gotra,
        zoneLabel(m.zone_slug),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [state.members, isAdmin, zone, gotra, blood, query, zoneLabel]);

  const formatPhoneDisplay = (m: MemberProfile) => {
    const canSeePhone = isAdmin || m.privacy_settings.phone !== 'private';
    if (!m.mobile_number) return '—';
    return canSeePhone ? m.mobile_number : maskPhone(m.mobile_number);
  };

  const shown = verified.slice(0, visibleCount);

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <SectionHeading
          as="h1"
          align="left"
          eyebrow={isGu ? 'સુરક્ષિત સભ્ય ડેટાબેઝ · Noindex' : 'Protected Member Database · Noindex'}
          title={isGu ? 'ડિજિટલ ઈ-વસ્તીપત્રક' : 'Digital E-Vastipatrak'}
          subtitle={
            isGu
              ? 'નામ, Family ID, મોબાઈલ, વિસ્તાર, શહેર, પિનકોડ અથવા સરનામાથી શોધો.'
              : 'Search by name, Family ID, mobile, area, city, state, pincode, address, or zone. Privacy rules apply per member.'
          }
        />
        {verified.length > 0 && (
          <div className="inline-flex items-center rounded-lg bg-[#F1F5F9] p-1 border border-[#E2E8F0] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                viewMode === 'table' ? 'bg-white text-[#263B8C] shadow-sm' : 'text-[#475569]'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" /> {isGu ? 'ટેબલ' : 'Table'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                viewMode === 'cards' ? 'bg-white text-[#263B8C] shadow-sm' : 'text-[#475569]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> {isGu ? 'કાર્ડ્સ' : 'Cards'}
            </button>
          </div>
        )}
      </div>

      {/* Search & Filters */}
      <Card className="p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-1">
            <Search className="h-4 w-4 text-[#475569] absolute left-3 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setVisibleCount(50); }}
              placeholder={isGu ? 'નામ, મોબાઈલ, વિસ્તાર, પિનકોડ...' : 'Name, mobile, area, pincode...'}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#CBD5E1] text-sm min-h-[44px]"
            />
          </div>
          <select value={zone} onChange={(e) => { setZone(e.target.value); setVisibleCount(50); }} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]">
            <option value="all">{isGu ? 'બધા ૧૦ ઝોન' : 'All 10 Zones'}</option>
            {OFFICIAL_ZONES.map((z) => (
              <option key={z.slug} value={z.slug}>{isGu ? z.name_gu : z.name_en}</option>
            ))}
          </select>
          <select value={gotra} onChange={(e) => { setGotra(e.target.value); setVisibleCount(50); }} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]">
            <option value="all">{isGu ? 'બધા ગોત્ર' : 'All Gotras'}</option>
            {GOTRA_LIST.map((g) => (
              <option key={g.en} value={g.en}>{isGu ? g.gu : g.en}</option>
            ))}
          </select>
          <select value={blood} onChange={(e) => { setBlood(e.target.value); setVisibleCount(50); }} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]">
            <option value="all">{isGu ? 'કોઈપણ બ્લડ ગ્રુપ' : 'Any Blood Group'}</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        {verified.length > 0 && (
          <p className="mt-3 text-xs text-[#475569]">
            {isGu
              ? `${verified.length.toLocaleString()} માંથી ${Math.min(visibleCount, verified.length).toLocaleString()} રેકોર્ડ દર્શાવાયા છે.`
              : `Showing ${Math.min(visibleCount, verified.length).toLocaleString()} of ${verified.length.toLocaleString()} verified records.`}
          </p>
        )}
      </Card>

      {verified.length === 0 ? (
        <EmptyState
          icon={Users}
          title={state.members.length === 0 ? (isGu ? 'કોઈ રેકોર્ડ લોડ થયા નથી' : 'No Directory Records Available') : (isGu ? 'કોઈ મેળ ખાતો રેકોર્ડ મળ્યો નથી' : 'No Matching Records Found')}
          description={
            state.members.length === 0
              ? isGu
                ? 'મહેરબાની કરીને ચકાસાયેલ એકાઉન્ટથી લૉગિન કરો અથવા ફિલ્ટર સાફ કરો.'
                : 'Sign in with a verified Supabase account (Admin or Approved Member) to load live directory records.'
              : isGu
              ? 'તમારો સર્ચ અથવા ઝોન ફિલ્ટર બદલીને ફરી પ્રયાસ કરો.'
              : 'Try clearing or adjusting your search query, zone, or filter selection.'
          }
        />
      ) : viewMode === 'table' ? (
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-[#475569]">
                  <tr>
                    <th className="py-3 px-3.5 font-semibold whitespace-nowrap">{isGu ? 'ID' : 'Family ID'}</th>
                    <th className="py-3 px-3.5 font-semibold min-w-[200px]">{isGu ? 'નામ' : 'Name'}</th>
                    <th className="py-3 px-3.5 font-semibold whitespace-nowrap">{isGu ? 'મોબાઈલ' : 'Mobile'}</th>
                    <th className="py-3 px-3.5 font-semibold min-w-[220px]">{isGu ? 'સરનામું' : 'Address'}</th>
                    <th className="py-3 px-3.5 font-semibold whitespace-nowrap">{isGu ? 'વિસ્તાર' : 'Area'}</th>
                    <th className="py-3 px-3.5 font-semibold whitespace-nowrap">{isGu ? 'શહેર / રાજ્ય' : 'City / State'}</th>
                    <th className="py-3 px-3.5 font-semibold whitespace-nowrap">{isGu ? 'પિનકોડ' : 'Pincode'}</th>
                    <th className="py-3 px-3.5 font-semibold whitespace-nowrap">{isGu ? 'ઝોન' : 'Zone'}</th>
                    {canDelete && (
                      <th className="py-3 px-3.5 font-semibold whitespace-nowrap text-right">{isGu ? 'ક્રિયા' : 'Action'}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {shown.map((m) => (
                    <tr
                      key={m.id}
                      onClick={() => setSelected(m)}
                      className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-3.5 font-mono text-xs text-[#263B8C] whitespace-nowrap font-semibold">
                        {m.family_code || m.member_code}
                      </td>
                      <td className="py-2.5 px-3.5 font-semibold text-[#334155]">
                        {isGu && m.full_name_gu ? m.full_name_gu : m.full_name_en}
                      </td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap font-mono text-xs text-[#334155]">
                        <span className="inline-flex items-center gap-1">
                          {!(isAdmin || m.privacy_settings.phone !== 'private') && <Lock className="h-3 w-3 text-[#92400E]" />}
                          {formatPhoneDisplay(m)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 text-xs text-[#475569] max-w-[320px] truncate" title={m.residential_address || ''}>
                        {m.residential_address || '—'}
                      </td>
                      <td className="py-2.5 px-3.5 text-xs text-[#334155] whitespace-nowrap">{m.sub_area || '—'}</td>
                      <td className="py-2.5 px-3.5 text-xs text-[#334155] whitespace-nowrap">
                        {[m.current_city, m.current_state].filter(Boolean).join(', ') || '—'}
                      </td>
                      <td className="py-2.5 px-3.5 font-mono text-xs text-[#475569] whitespace-nowrap">{m.pincode || '—'}</td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <Badge tone="neutral">{zoneLabel(m.zone_slug)}</Badge>
                      </td>
                      {canDelete && (
                        <td className="py-2.5 px-3.5 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDeleteConfirm(m);
                            }}
                            aria-label={isGu ? `${m.full_name_en} ડિલીટ કરો` : `Delete ${m.full_name_en}`}
                            title={isGu ? 'સભ્ય ડિલીટ કરો' : 'Delete member'}
                            className="inline-flex items-center justify-center rounded-md p-1.5 text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          {verified.length > visibleCount && (
            <div className="flex justify-center pt-1">
              <Button variant="outline" onClick={() => setVisibleCount((c) => c + 50)}>
                {isGu
                  ? `વધુ બતાવો (${(verified.length - visibleCount).toLocaleString()} બાકી)`
                  : `Load More (${(verified.length - visibleCount).toLocaleString()} remaining)`}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shown.map((m) => (
              <Card key={m.id} className="p-4 sm:p-5 hover:border-[#263B8C]/40 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <Badge tone="gold">{m.family_code || m.member_code}</Badge>
                    <div className="flex items-center gap-1.5">
                      <Badge tone="neutral">{zoneLabel(m.zone_slug)}</Badge>
                      {(isAdmin || m.privacy_settings.blood_group !== 'private') && m.blood_group !== 'unknown' && (
                        <Badge tone="burgundy">{m.blood_group}</Badge>
                      )}
                    </div>
                  </div>
                  <h2 className="font-semibold text-base text-[#334155]">
                    {isGu && m.full_name_gu ? m.full_name_gu : m.full_name_en}
                  </h2>
                  <p className="text-xs text-[#92400E] mt-0.5">
                    {[m.relation_to_head, m.gotra].filter(Boolean).join(' · ')}
                  </p>
                  <div className="mt-3 space-y-1.5 text-xs text-[#475569]">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#263B8C] shrink-0 mt-0.5" />
                      <span>
                        {[m.sub_area, m.current_city, m.current_state].filter(Boolean).join(', ') || '—'}
                        {m.pincode ? ` - ${m.pincode}` : ''}
                      </span>
                    </p>
                    {m.residential_address && (
                      <p className="pl-5 line-clamp-2 text-[#475569]">{m.residential_address}</p>
                    )}
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#263B8C] shrink-0" />
                      <span className="font-mono text-[#334155]">{formatPhoneDisplay(m)}</span>
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => setSelected(m)}>
                    {isGu ? 'સંપૂર્ણ વિગત જુઓ' : 'View Full Details'}
                  </Button>
                  {canDelete && (
                    <Button
                      size="sm"
                      variant="danger"
                      className="px-2.5"
                      onClick={() => openDeleteConfirm(m)}
                      aria-label={isGu ? `${m.full_name_en} ડિલીટ કરો` : `Delete ${m.full_name_en}`}
                      title={isGu ? 'સભ્ય ડિલીટ કરો' : 'Delete member'}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
          {verified.length > visibleCount && (
            <div className="flex justify-center pt-1">
              <Button variant="outline" onClick={() => setVisibleCount((c) => c + 50)}>
                {isGu
                  ? `વધુ બતાવો (${(verified.length - visibleCount).toLocaleString()} બાકી)`
                  : `Load More (${(verified.length - visibleCount).toLocaleString()} remaining)`}
              </Button>
            </div>
          )}
        </div>
      )}

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? (isGu && selected.full_name_gu ? selected.full_name_gu : selected.full_name_en) : ''}
      >
        {selected && (
          <div className="space-y-4 text-sm text-[#334155]">
            <div className="flex flex-wrap gap-2">
              {selected.family_code && <Badge tone="gold">{isGu ? 'પરિવાર' : 'Family'}: {selected.family_code}</Badge>}
              <Badge tone="burgundy">{selected.member_code}</Badge>
              <Badge tone="neutral">{zoneLabel(selected.zone_slug)}</Badge>
              {selected.gotra && <Badge tone="neutral">{selected.gotra}</Badge>}
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2 text-xs sm:text-sm">
              <p>
                <strong>{isGu ? 'મોબાઈલ' : 'Mobile'}:</strong>{' '}
                <span className="font-mono">
                  {isAdmin || selected.privacy_settings.phone !== 'private'
                    ? selected.mobile_number || '—'
                    : isGu ? 'ખાનગી (છુપાવેલ)' : 'Hidden by member preference'}
                </span>
              </p>
              <p>
                <strong>{isGu ? 'વિસ્તાર' : 'Area'}:</strong> {selected.sub_area || '—'}
              </p>
              <p>
                <strong>{isGu ? 'શહેર' : 'City'}:</strong> {selected.current_city || '—'}
              </p>
              <p>
                <strong>{isGu ? 'રાજ્ય / દેશ' : 'State / Country'}:</strong> {selected.current_state || '—'}
              </p>
              <p>
                <strong>{isGu ? 'પિનકોડ' : 'Pincode'}:</strong> <span className="font-mono">{selected.pincode || '—'}</span>
              </p>
              {(isAdmin || selected.privacy_settings.address !== 'private') && selected.residential_address && (
                <p className="pt-2 border-t border-[#E2E8F0]">
                  <strong>{isGu ? 'સંપૂર્ણ સરનામું' : 'Full Address'}:</strong> {selected.residential_address}
                </p>
              )}
            </div>

            {(selected.father_name ||
              selected.mother_name ||
              selected.spouse_name ||
              selected.native_village ||
              selected.education ||
              selected.occupation_type ||
              selected.business_name ||
              selected.blood_group !== 'unknown') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm pt-2 border-t border-[#E2E8F0]">
                {selected.father_name && <p><strong>{isGu ? 'પિતા' : 'Father'}:</strong> {selected.father_name}</p>}
                {selected.mother_name && <p><strong>{isGu ? 'માતા' : 'Mother'}:</strong> {selected.mother_name}</p>}
                {selected.spouse_name && <p><strong>{isGu ? 'જીવનસાથી' : 'Spouse'}:</strong> {selected.spouse_name}</p>}
                {selected.native_village && <p><strong>{isGu ? 'મૂળ વતન' : 'Native Village'}:</strong> {selected.native_village}</p>}
                {selected.education && <p><strong>{isGu ? 'શિક્ષણ' : 'Education'}:</strong> {selected.education}</p>}
                {selected.occupation_type && <p><strong>{isGu ? 'વ્યવસાય' : 'Occupation'}:</strong> {selected.occupation_type}</p>}
                {(isAdmin || selected.privacy_settings.blood_group !== 'private') && selected.blood_group !== 'unknown' && (
                  <p><strong>{isGu ? 'બ્લડ ગ્રુપ' : 'Blood Group'}:</strong> {selected.blood_group}</p>
                )}
                {selected.business_name && (
                  <p className="sm:col-span-2"><strong>{isGu ? 'સંસ્થા / બિઝનેસ' : 'Business / Org'}:</strong> {selected.business_name}</p>
                )}
              </div>
            )}

            {canDelete && (
              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end">
                <Button size="sm" variant="danger" onClick={() => openDeleteConfirm(selected)}>
                  <Trash2 className="h-4 w-4" /> {isGu ? 'આ સભ્ય ડિલીટ કરો' : 'Delete Member'}
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title={isGu ? 'સભ્ય ડિલીટ કરવાની પુષ્ટિ' : 'Confirm Delete Member'}
      >
        {deleteTarget && (
          <div className="space-y-4 text-sm text-[#334155]">
            <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 p-3.5 text-red-900">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-red-700" />
              <div className="space-y-1 text-xs sm:text-sm">
                <p className="font-semibold">
                  {isGu
                    ? 'આ ક્રિયા પાછી ખેંચી શકાતી નથી.'
                    : 'This action permanently deletes the record from Supabase.'}
                </p>
                <p>
                  <strong>{isGu ? 'નામ' : 'Name'}:</strong>{' '}
                  {isGu && deleteTarget.full_name_gu ? deleteTarget.full_name_gu : deleteTarget.full_name_en}
                </p>
                <p className="font-mono text-xs">
                  {deleteTarget.member_code}
                  {deleteTarget.family_code ? ` · ${deleteTarget.family_code}` : ''}
                </p>
              </div>
            </div>

            {isLastMemberInFamily(deleteTarget) && deleteTarget.family_code && (
              <label className="flex items-start gap-2.5 text-xs text-[#334155] cursor-pointer">
                <input
                  type="checkbox"
                  checked={deleteEmptyFamily}
                  onChange={(e) => setDeleteEmptyFamily(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-red-700"
                />
                <span>
                  {isGu
                    ? `ખાલી પડેલ પરિવાર રેકોર્ડ (${deleteTarget.family_code}) પણ ડિલીટ કરો.`
                    : `Also remove empty household record (${deleteTarget.family_code}) so live family counts stay accurate.`}
                </span>
              </label>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                {isGu ? 'રદ કરો' : 'Cancel'}
              </Button>
              <Button variant="danger" size="sm" onClick={confirmDelete} disabled={deleting}>
                <Trash2 className="h-4 w-4" />
                {deleting
                  ? isGu ? 'ડિલીટ થઈ રહ્યું છે...' : 'Deleting...'
                  : isGu ? 'હા, ડિલીટ કરો' : 'Yes, Delete'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
