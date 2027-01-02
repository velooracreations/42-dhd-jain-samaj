import React, { useEffect, useState, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, QrCode, Users, Copy, Plus, Pencil, Camera, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { GOTRA_LIST, ORG_CONTACT } from '@/lib/verifiedData';
import { Badge, Button, Card, EmptyState, Input, Modal, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

interface BundleFamily {
  id: string;
  family_code: string;
  head_name_en: string;
  gotra: string;
  native_village: string;
  current_city: string;
  sub_area: string;
  residential_address: string;
  qr_token: string;
}

interface BundleMember {
  id: string;
  member_code: string;
  full_name_en: string;
  full_name_gu: string;
  gender: string;
  dob: string;
  blood_group: string;
  marital_status: string;
  education: string;
  occupation_type: string;
  business_name: string;
  business_address: string;
  mobile_number: string;
  email: string;
  residential_address: string;
  native_village: string;
  current_city: string;
  gotra: string;
  relation_to_head: string;
  is_head: boolean;
  is_self: boolean;
  status: string;
  photo_url?: string;
}

async function compressFamilyAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 280;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable.'));
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        resolve(canvas.toDataURL('image/webp', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

const RELATIONS = [
  { val: 'Spouse', gu: 'જીવનસાથી (પત્ની / પતિ)' },
  { val: 'Son', gu: 'પુત્ર' },
  { val: 'Daughter', gu: 'પુત્રી' },
  { val: 'Father', gu: 'પિતા' },
  { val: 'Mother', gu: 'માતા' },
  { val: 'Grandfather', gu: 'દાદા' },
  { val: 'Grandmother', gu: 'દાદી' },
  { val: 'Daughter-in-law', gu: 'પુત્રવધૂ' },
  { val: 'Son-in-law', gu: 'જમાઈ' },
  { val: 'Grandson', gu: 'પૌત્ર' },
  { val: 'Granddaughter', gu: 'પૌત્રી' },
  { val: 'Brother', gu: 'ભાઈ' },
  { val: 'Sister', gu: 'બહેન' },
  { val: 'Head', gu: 'મોભી' },
  { val: 'Family Member', gu: 'અન્ય પરિવાર સભ્ય' },
];

const BLOOD_GROUPS = ['unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const OCCUPATIONS = ['Business', 'Service', 'Professional', 'Homemaker', 'Student', 'Retired', 'Other'];

const EMPTY_MEMBER_FORM = {
  id: '',
  relation_to_head: 'Spouse',
  full_name_en: '',
  full_name_gu: '',
  gender: 'female',
  dob: '',
  blood_group: 'unknown',
  marital_status: 'married',
  education: '',
  mobile_number: '',
  occupation_type: '',
  business_name: '',
  business_address: '',
  residential_address: '',
  gotra: 'Uttareshwar',
  native_village: '',
  current_city: '',
  photo_url: '',
};

export function FamilyPage() {
  const { lang, state, notify } = useApp();
  const isGu = lang === 'gu';
  const isLive = Boolean(supabase && state.session && !state.session.is_sandbox);

  const [bundleFamily, setBundleFamily] = useState<BundleFamily | null>(null);
  const [bundleMembers, setBundleMembers] = useState<BundleMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [rpcError, setRpcError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_MEMBER_FORM);

  const loadBundle = useCallback(async () => {
    if (!isLive || !supabase) return;
    setLoading(true);
    setRpcError('');
    try {
      const { data, error } = await supabase.rpc('member_get_own_family_bundle');
      if (error) {
        setRpcError(
          isGu
            ? 'પરિવાર વિગત મેનેજમેન્ટ માટે supabase/family_and_profile_rpc.sql એકવાર ચલાવો.'
            : `${error.message} (Run supabase/family_and_profile_rpc.sql once in Supabase SQL Editor.)`
        );
      } else {
        const res = data as { family?: BundleFamily | null; members?: BundleMember[] };
        setBundleFamily(res?.family || null);
        setBundleMembers(Array.isArray(res?.members) ? res.members : []);
      }
    } finally {
      setLoading(false);
    }
  }, [isLive, isGu]);

  useEffect(() => {
    void loadBundle();
  }, [loadBundle, state.session?.user_id]);

  // Fallback to local state when in preview/offline mode
  const localFamily =
    state.families.find((f) => f.family_code === state.session?.family_code) ||
    (state.session?.role === 'super_admin' ? state.families[0] : undefined);

  const family: BundleFamily | null =
    bundleFamily ||
    (localFamily
      ? {
          id: localFamily.id,
          family_code: localFamily.family_code,
          head_name_en: localFamily.head_name_en,
          gotra: localFamily.gotra,
          native_village: localFamily.native_village,
          current_city: localFamily.current_city,
          sub_area: localFamily.sub_area,
          residential_address: localFamily.residential_address || '',
          qr_token: localFamily.qr_token,
        }
      : null);

  const members: BundleMember[] =
    bundleMembers.length > 0
      ? bundleMembers
      : localFamily
      ? state.members
          .filter((m) => m.family_id === localFamily.id)
          .map((m) => ({
            id: m.id,
            member_code: m.member_code,
            full_name_en: m.full_name_en,
            full_name_gu: m.full_name_gu || '',
            gender: m.gender || '',
            dob: m.dob || '',
            blood_group: m.blood_group || 'unknown',
            marital_status: m.marital_status || 'single',
            education: m.education || '',
            occupation_type: m.occupation_type || '',
            business_name: m.business_name || '',
            business_address: m.business_address || '',
            mobile_number: m.mobile_number || '',
            email: m.email || '',
            residential_address: m.residential_address || '',
            native_village: m.native_village || '',
            current_city: m.current_city || '',
            gotra: m.gotra || '',
            relation_to_head: m.relation_to_head || 'Family Member',
            is_head: m.relation_to_head?.toLowerCase() === 'head',
            is_self: false,
            status: m.status,
          }))
      : [];

  const openAddModal = () => {
    setForm({
      ...EMPTY_MEMBER_FORM,
      gotra: family?.gotra || 'Uttareshwar',
      native_village: family?.native_village || '',
      current_city: family?.current_city || '',
      residential_address: family?.residential_address || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (m: BundleMember) => {
    setForm({
      id: m.id,
      relation_to_head: m.relation_to_head || 'Family Member',
      full_name_en: m.full_name_en,
      full_name_gu: m.full_name_gu || '',
      gender: m.gender || 'other',
      dob: m.dob || '',
      blood_group: m.blood_group || 'unknown',
      marital_status: m.marital_status || 'single',
      education: m.education || '',
      mobile_number: m.mobile_number || '',
      occupation_type: m.occupation_type || '',
      business_name: m.business_name || '',
      business_address: m.business_address || '',
      residential_address: m.residential_address || family?.residential_address || '',
      gotra: m.gotra || family?.gotra || 'Uttareshwar',
      native_village: m.native_village || family?.native_village || '',
      current_city: m.current_city || family?.current_city || '',
      photo_url: m.photo_url || '',
    });
    setModalOpen(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name_en.trim()) return;
    const digitsOnly = form.mobile_number.replace(/\D/g, '');
    if (digitsOnly && digitsOnly.length !== 10) {
      notify(
        isGu
          ? 'કૃપા કરીને ૧૦ અંકનો સાચો મોબાઈલ નંબર દાખલ કરો.'
          : 'Please enter a valid 10-digit phone number.',
        'error'
      );
      return;
    }
    if (!isLive || !supabase) {
      notify(isGu ? 'કૃપા કરીને લાઇવ એકાઉન્ટથી લૉગિન કરો.' : 'Please sign in with a live account to save.', 'error');
      return;
    }
    setSaving(true);
    try {
      const { data, error } = await supabase.rpc('member_upsert_family_member', {
        p_payload: { ...form, mobile_number: digitsOnly },
      });
      if (error) {
        notify(error.message, 'error');
      } else {
        const res = data as { member_code?: string } | null;
        notify(
          form.id
            ? isGu
              ? `${form.full_name_en} ની વિગતો અપડેટ થઈ ગઈ.`
              : `Updated ${form.full_name_en}.`
            : isGu
            ? `${form.full_name_en} (${res?.member_code || ''}) પરિવારમાં ઉમેરાયા અને પરિવાર વૃક્ષ જોડાયું!`
            : `Added ${form.full_name_en}${res?.member_code ? ` (${res.member_code})` : ''} & linked to Family Tree!`
        );
        setModalOpen(false);
        await loadBundle();
      }
    } finally {
      setSaving(false);
    }
  };

  if (!family && !loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
        <SectionHeading as="h1" align="left" title={isGu ? 'મારો પરિવાર અને QR ઓળખ' : 'My Family & QR Digital Identity'} />
        {rpcError && (
          <p className="text-xs text-[#92400E] bg-[#FEF3C7]/60 border border-[#C28E36]/40 rounded-lg px-3.5 py-2.5">
            {rpcError}
          </p>
        )}
        <EmptyState
          icon={QrCode}
          title={isGu ? 'હજી કોઈ પરિવાર ID જોડાયેલ નથી' : 'No Family Record Linked Yet'}
          description={
            isGu
              ? 'એડમિન દ્વારા તમારો પરિવાર ID (FAM-####) મંજૂર થતા અહીં પરિવારના સભ્યો ઉમેરવા અને QR કાર્ડ દેખાશે.'
              : 'Once an administrator verifies your Family ID (FAM-####), your complete family roster, member editor, and QR Digital Identity Card appear here.'
          }
        />
      </div>
    );
  }

  const qrPayload = family
    ? `${window.location.origin}/directory?family=${encodeURIComponent(family.family_code)}&token=${encodeURIComponent(family.qr_token)}`
    : '';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionHeading
          as="h1"
          align="left"
          eyebrow="JainSetu Digital Identity"
          title={isGu ? 'મારો પરિવાર અને QR કાર્ડ' : 'My Family & QR Card'}
        />
        <div className="no-print flex flex-wrap gap-2">
          {family && (
            <Button onClick={openAddModal}>
              <Plus className="h-4 w-4" /> {isGu ? 'પરિવાર સભ્ય ઉમેરો' : 'Add Family Member'}
            </Button>
          )}
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> {isGu ? 'QR કાર્ડ પ્રિન્ટ' : 'Print Family QR Card'}
          </Button>
        </div>
      </div>

      {rpcError && (
        <p className="text-xs text-[#92400E] bg-[#FEF3C7]/60 border border-[#C28E36]/40 rounded-lg px-3.5 py-2.5">
          {rpcError}
        </p>
      )}

      {family && (
        <Card className="print-card overflow-hidden border-2 border-[#C28E36]/50">
          <div className="bg-[#263B8C] text-[#FFFFFF] px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-12 w-12 rounded-xl bg-white p-0.5 ring-1 ring-[#E7C88B]/70 shrink-0 overflow-hidden shadow-sm">
                <img
                  src="/images/trust-seal.png?v=2026"
                  alt="Official logo of Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj Trust"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#F4DDA9]">{isGu ? ORG_CONTACT.motto_gu : ORG_CONTACT.motto_en}</p>
                <h2 className="font-display text-sm sm:text-base font-bold leading-snug">{isGu ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en}</h2>
                <p className="text-[11px] font-mono text-[#F8FAFC]/90">{isGu ? `રજી. નં.: ${ORG_CONTACT.reg_no_gu}` : `Reg. No.: ${ORG_CONTACT.reg_no_en}`}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(family.family_code);
                notify(
                  isGu
                    ? `Family ID ${family.family_code} કોપી થયો!`
                    : `Copied Family ID ${family.family_code} — share with spouse, parents & children.`
                );
              }}
              className="no-print inline-flex items-center gap-1.5 rounded-full border border-[#E7C88B]/60 bg-white/15 hover:bg-white/25 px-3 py-1 text-[11px] font-mono font-semibold text-[#FFFFFF] shrink-0 cursor-pointer transition-colors"
            >
              <Copy className="h-3 w-3" />
              <span>{family.family_code}</span>
            </button>
          </div>
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5 bg-[#FFFFFF]">
            <div className="rounded-xl bg-white p-3 border border-[#E2E8F0] shadow-sm shrink-0">
              <QRCodeSVG value={qrPayload} size={112} fgColor="#263B8C" bgColor="#FFFFFF" />
            </div>
            <div className="space-y-1.5 text-xs sm:text-sm text-[#334155] flex-1">
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#263B8C]">{family.head_name_en}</h3>
              <p>
                <strong>{isGu ? 'ગોત્ર:' : 'Gotra:'}</strong> {family.gotra || '—'} ·{' '}
                <strong>{isGu ? 'મૂળ વતન:' : 'Native Place:'}</strong> {family.native_village || '—'}
              </p>
              <p>
                <strong>{isGu ? 'શહેર / વિસ્તાર:' : 'City / Area:'}</strong>{' '}
                {[family.current_city, family.sub_area].filter(Boolean).join(' · ') || '—'}
              </p>
              {family.residential_address && (
                <p><strong>{isGu ? 'રહેઠાણ સરનામું:' : 'Residential Address:'}</strong> {family.residential_address}</p>
              )}
              <p className="text-xs text-[#475569] pt-1">
                {isGu
                  ? `જીવનસાથી, માતા-પિતા અથવા સંતાનોની નોંધણી વખતે Family ID "${family.family_code}" વાપરો — અથવા ઉપરના "+ પરિવાર સભ્ય ઉમેરો" બટનથી સીધા જ ઉમેરો.`
                  : `Share Family ID "${family.family_code}" when registering spouse, parents, or children — or click "+ Add Family Member" above to add them right now.`}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Full Family Roster with Complete Details & Edit Action */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2">
            <Users className="h-4 w-4" />
            {isGu ? `પરિવારના સભ્યો (${members.length})` : `Family Members (${members.length})`}
          </h3>
          {family && (
            <Button size="sm" variant="outline" onClick={openAddModal}>
              <Plus className="h-3.5 w-3.5" /> {isGu ? 'નવો સભ્ય' : 'Add Spouse / Child / Parent / Grandparent'}
            </Button>
          )}
        </div>

        {loading && members.length === 0 ? (
          <p className="text-sm text-[#475569]">{isGu ? 'લોડ થઈ રહ્યું છે...' : 'Loading family members...'}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {members.map((m) => (
              <div key={m.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="h-12 w-12 rounded-full overflow-hidden border border-[#C28E36]/40 bg-white flex items-center justify-center shrink-0">
                      {m.photo_url ? (
                        <img src={m.photo_url} alt={m.full_name_en} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-xs font-bold text-[#263B8C]">
                          {(m.full_name_en || 'M').slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-semibold text-sm text-[#334155]">
                          {isGu && m.full_name_gu ? m.full_name_gu : m.full_name_en}
                        </p>
                        <Badge tone="gold">{m.relation_to_head}</Badge>
                        <span className="rounded-full bg-[#DBEAFE] text-[#263B8C] px-2 py-0.5 text-[10px] font-mono font-semibold">
                          {m.member_code}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" className="min-h-0 h-7 px-2 text-xs shrink-0" onClick={() => openEditModal(m)}>
                    <Pencil className="h-3.5 w-3.5" /> {isGu ? 'સુધારો' : 'Edit'}
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[#475569]">
                  <p><strong>{isGu ? 'જન્મ તારીખ:' : 'DOB:'}</strong> {m.dob || '—'}</p>
                  <p><strong>{isGu ? 'બ્લડ ગ્રુપ:' : 'Blood:'}</strong> {m.blood_group && m.blood_group !== 'unknown' ? m.blood_group : '—'}</p>
                  <p><strong>{isGu ? 'લગ્ન સ્થિતિ:' : 'Marital:'}</strong> {m.marital_status || '—'}</p>
                  <p><strong>{isGu ? 'જાતિ:' : 'Gender:'}</strong> {m.gender || '—'}</p>
                  <p><strong>{isGu ? 'અભ્યાસ:' : 'Qualification:'}</strong> {m.education || '—'}</p>
                  <p><strong>{isGu ? 'ફોન:' : 'Phone:'}</strong> {m.mobile_number || '—'}</p>
                  <p><strong>{isGu ? 'વ્યવસાય:' : 'Occupation:'}</strong> {m.occupation_type || '—'}</p>
                  <p><strong>{isGu ? 'ગોત્ર:' : 'Gotra:'}</strong> {m.gotra || '—'}</p>
                  <p className="col-span-2"><strong>{isGu ? 'મૂળ વતન:' : 'Native Place:'}</strong> {m.native_village || '—'}</p>
                  {m.business_address && (
                    <p className="col-span-2"><strong>{isGu ? 'વ્યવસાય સરનામું:' : 'Work Address:'}</strong> {m.business_address}</p>
                  )}
                  {m.residential_address && (
                    <p className="col-span-2"><strong>{isGu ? 'રહેઠાણ:' : 'Address:'}</strong> {m.residential_address}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Complete Add / Edit Family Member Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          form.id
            ? isGu ? 'પરિવાર સભ્યની વિગત સુધારો' : 'Edit Family Member Details'
            : isGu ? 'નવો પરિવાર સભ્ય ઉમેરો' : 'Add Family Member'
        }
      >
        <form onSubmit={handleSaveMember} className="space-y-3.5 max-h-[75vh] overflow-y-auto pr-1">
          <div className="flex flex-wrap items-center gap-3.5 pb-1">
            <div className="h-16 w-16 rounded-full overflow-hidden border-2 border-[#C28E36]/45 bg-[#F1F5F9] flex items-center justify-center shrink-0">
              {form.photo_url ? (
                <img src={form.photo_url} alt={form.full_name_en || 'Member'} className="h-full w-full object-cover" />
              ) : (
                <span className="text-sm font-bold text-[#263B8C]">
                  {(form.full_name_en || 'M').slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155] cursor-pointer">
                  <Camera className="h-3.5 w-3.5 text-[#263B8C]" />
                  <span>{isGu ? 'ફોટો પસંદ કરો' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await compressFamilyAvatar(file);
                        setForm((prev) => ({ ...prev, photo_url: dataUrl }));
                      } catch (err) {
                        notify(err instanceof Error ? err.message : 'Photo upload failed.', 'error');
                      }
                    }}
                  />
                </label>
                {form.photo_url && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, photo_url: '' }))}
                    className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" /> {isGu ? 'દૂર કરો' : 'Remove'}
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[#64748B]">
                {isGu ? 'JPG/PNG/WebP — આપમેળે નાની સાઈઝ થશે.' : 'JPG, PNG, or WebP — auto-resized to 280×280.'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label={isGu ? 'સંબંધ (મોભી સાથે)' : 'Relation to Head'}
              value={form.relation_to_head}
              onChange={(e) => {
                const rel = e.target.value;
                const autoGender = ['Son', 'Father', 'Grandfather', 'Grandson', 'Brother', 'Son-in-law'].includes(rel)
                  ? 'male'
                  : ['Daughter', 'Mother', 'Grandmother', 'Granddaughter', 'Sister', 'Daughter-in-law'].includes(rel)
                  ? 'female'
                  : form.gender;
                setForm({ ...form, relation_to_head: rel, gender: autoGender });
              }}
            >
              {RELATIONS.map((r) => (
                <option key={r.val} value={r.val}>{isGu ? r.gu : r.val}</option>
              ))}
            </Select>
            <Select
              label={isGu ? 'જાતિ' : 'Gender'}
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="male">{isGu ? 'પુરુષ' : 'Male'}</option>
              <option value="female">{isGu ? 'સ્ત્રી' : 'Female'}</option>
              <option value="other">{isGu ? 'અન્ય' : 'Other'}</option>
            </Select>
            <Input
              label={isGu ? 'પૂરું નામ' : 'Full Name'}
              value={form.full_name_en}
              onChange={(e) => setForm({ ...form, full_name_en: e.target.value })}
              required
            />
            <Input
              label={isGu ? 'જન્મ તારીખ' : 'Birth Date (DOB)'}
              type="date"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
            />
            <Select
              label={isGu ? 'બ્લડ ગ્રુપ' : 'Blood Group'}
              value={form.blood_group}
              onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg === 'unknown' ? (isGu ? 'જાણ નથી' : 'Unknown') : bg}
                </option>
              ))}
            </Select>
            <Select
              label={isGu ? 'વૈવાહિક સ્થિતિ' : 'Marriage Status'}
              value={form.marital_status}
              onChange={(e) => setForm({ ...form, marital_status: e.target.value })}
            >
              <option value="single">{isGu ? 'અવિવાહિત' : 'Single'}</option>
              <option value="engaged">{isGu ? 'સગાઈ થયેલ' : 'Engaged'}</option>
              <option value="married">{isGu ? 'પરિણીત' : 'Married'}</option>
              <option value="widowed">{isGu ? 'વિધુર / વિધવા' : 'Widowed'}</option>
              <option value="divorced">{isGu ? 'છૂટાછેડા' : 'Divorced'}</option>
            </Select>
            <Input
              label={isGu ? 'મોબાઈલ નંબર (૧૦ અંક)' : 'Phone Number'}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{10}"
              placeholder={isGu ? '૧૦ અંકનો મોબાઈલ નંબર' : '10-digit mobile number'}
              value={form.mobile_number}
              onChange={(e) =>
                setForm({ ...form, mobile_number: e.target.value.replace(/\D/g, '').slice(0, 10) })
              }
            />
            <Input
              label={isGu ? 'અભ્યાસ / લાયકાત' : 'Qualification / Education'}
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
              placeholder="e.g. B.Com, MBA, Student"
            />
            <Select
              label={isGu ? 'વ્યવસાય' : 'Occupation'}
              value={form.occupation_type}
              onChange={(e) => setForm({ ...form, occupation_type: e.target.value })}
            >
              <option value="">{isGu ? 'પસંદ કરો...' : 'Select...'}</option>
              {OCCUPATIONS.map((occ) => (
                <option key={occ} value={occ}>{occ}</option>
              ))}
            </Select>
            <Select
              label={isGu ? 'ગોત્ર' : 'Gotra'}
              value={form.gotra}
              onChange={(e) => setForm({ ...form, gotra: e.target.value })}
            >
              {GOTRA_LIST.map((g) => (
                <option key={g.en} value={g.en}>{isGu ? g.gu : g.en}</option>
              ))}
            </Select>
            <Input
              label={isGu ? 'મૂળ વતન' : 'Native Place'}
              value={form.native_village}
              onChange={(e) => setForm({ ...form, native_village: e.target.value })}
            />
          </div>
          <Input
            label={isGu ? 'વ્યવસાય / કંપનીનું નામ' : 'Business / Company Name'}
            value={form.business_name}
            onChange={(e) => setForm({ ...form, business_name: e.target.value })}
          />
          <Textarea
            label={isGu ? 'વ્યવસાય / ઓફિસનું સરનામું' : 'Occupation Address'}
            value={form.business_address}
            onChange={(e) => setForm({ ...form, business_address: e.target.value })}
            rows={2}
          />
          <Textarea
            label={isGu ? 'સંપૂર્ણ રહેઠાણ સરનામું' : 'Full Residential Address'}
            value={form.residential_address}
            onChange={(e) => setForm({ ...form, residential_address: e.target.value })}
            rows={2}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              {isGu ? 'રદ કરો' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? isGu ? 'સાચવાઈ રહ્યું છે...' : 'Saving...'
                : form.id
                ? isGu ? 'ફેરફાર સાચવો' : 'Save Changes'
                : isGu ? 'સભ્ય ઉમેરો' : 'Add Member & Link Tree'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
