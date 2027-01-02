import React, { useEffect, useState } from 'react';
import { Shield, Bell, LogOut, UserPen, CheckCircle2, Camera, X, Link2, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { GOTRA_LIST } from '@/lib/verifiedData';
import {
  COUNTRIES,
  EMPTY_ADDRESS,
  INDIA_STATES,
  formatUniformAddress,
  getOccupationLabels,
  joinFullName,
  parseAddressToParts,
  splitFullName,
  type AddressParts,
} from '@/lib/formHelpers';
import { Button, Card, Input, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

const NOTIF_OPTIONS = [
  { key: 'invitations', en: 'Invitations', gu: 'આમંત્રણ પત્રિકાઓ' },
  { key: 'announcements', en: 'Samaj Announcements', gu: 'સમાજ જાહેરાતો' },
  { key: 'shokSandesh', en: 'Shok Sandesh Alerts', gu: 'શોક સંદેશ સૂચનાઓ' },
  { key: 'events', en: 'Event Reminders', gu: 'કાર્યક્રમ રિમાઇન્ડર' },
  { key: 'matrimonial', en: 'Matrimonial Interests', gu: 'લગ્ન પરિચય વિનંતીઓ' },
  { key: 'scholarships', en: 'Scholarship Updates', gu: 'શિષ્યવૃત્તિ અપડેટ્સ' },
];

const BLOOD_GROUPS = ['unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const OCCUPATIONS = ['Business', 'Service', 'Professional', 'Homemaker', 'Student', 'Retired', 'Other'];

const EMPTY_PROFILE = {
  firstName: '',
  middleName: '',
  surname: '',
  gender: 'male',
  dob: '',
  blood_group: 'unknown',
  marital_status: 'married',
  education: '',
  occupation_type: '',
  business_name: '',
  business_address: '',
  mobile_number: '',
  native_village: '',
  gotra: 'Uttareshwar',
  father_name: '',
  mother_name: '',
  spouse_name: '',
  photo_url: '',
};

async function compressAvatarFile(file: File): Promise<string> {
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

export function ProfileSettingsPage() {
  const { lang, state, seniorFont, toggleSeniorFont, updateUserSettings, logout, refreshSession, notify } = useApp();
  const isGu = lang === 'gu';
  const settings = state.userSettings;
  const isLive = Boolean(supabase && state.session && !state.session.is_sandbox);

  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [address, setAddress] = useState<AddressParts>(EMPTY_ADDRESS);
  const [memberCode, setMemberCode] = useState('');
  const [familyCode, setFamilyCode] = useState(state.session?.family_code || '');
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [savedOk, setSavedOk] = useState(false);

  // Known Family ID selector state
  const [famQuery, setFamQuery] = useState('');
  const [famResults, setFamResults] = useState<
    { family_id: string; family_code: string; head_name_en: string; current_city: string; native_village: string }[]
  >([]);
  const [famOpen, setFamOpen] = useState(false);
  const [famSearching, setFamSearching] = useState(false);
  const [famLinking, setFamLinking] = useState(false);
  const [selectedFam, setSelectedFam] = useState<{ family_id: string; family_code: string; head_name_en: string } | null>(null);
  const [famRelation, setFamRelation] = useState('Head');
  const [famError, setFamError] = useState('');

  const searchFamilies = async (q: string) => {
    setFamError('');
    if (!isLive || !supabase) {
      const lower = q.trim().toLowerCase();
      setFamResults(
        state.families
          .filter(
            (f) =>
              !lower ||
              f.family_code.toLowerCase().includes(lower) ||
              f.head_name_en.toLowerCase().includes(lower) ||
              f.current_city.toLowerCase().includes(lower)
          )
          .slice(0, 12)
          .map((f) => ({
            family_id: f.id,
            family_code: f.family_code,
            head_name_en: f.head_name_en,
            current_city: f.current_city,
            native_village: f.native_village,
          }))
      );
      setFamOpen(true);
      return;
    }
    setFamSearching(true);
    try {
      const { data, error } = await supabase.rpc('member_search_families', { p_query: q.trim() });
      if (error) {
        setFamError(
          isGu
            ? 'Family ID શોધ માટે supabase/link_family_selector.sql એકવાર ચલાવો.'
            : `${error.message} (Run supabase/link_family_selector.sql once in Supabase SQL Editor.)`
        );
        setFamResults([]);
      } else {
        setFamResults((Array.isArray(data) ? data : []) as typeof famResults);
        setFamOpen(true);
      }
    } finally {
      setFamSearching(false);
    }
  };

  const handleLinkSelectedFamily = async () => {
    if (!selectedFam) return;
    if (!isLive || !supabase) {
      setFamilyCode(selectedFam.family_code);
      setSelectedFam(null);
      setFamQuery('');
      notify(isGu ? `Family ID ${selectedFam.family_code} જોડાયો (પ્રીવ્યૂ).` : `Linked to ${selectedFam.family_code} (preview).`);
      return;
    }
    setFamLinking(true);
    setFamError('');
    try {
      const { data, error } = await supabase.rpc('member_link_own_family', {
        p_family_id: selectedFam.family_id,
        p_relation: famRelation,
      });
      if (error) {
        setFamError(error.message);
        notify(error.message, 'error');
      } else {
        const res = data as { family_code?: string; member_code?: string } | null;
        const nextFam = res?.family_code || selectedFam.family_code;
        setFamilyCode(nextFam);
        if (res?.member_code) setMemberCode(res.member_code);
        setSelectedFam(null);
        setFamQuery('');
        setFamOpen(false);
        notify(
          isGu
            ? `તમારું ખાતું Family ID ${nextFam} સાથે જોડાઈ ગયું!`
            : `Linked to Family ID ${nextFam}${res?.member_code ? ` (ID: ${res.member_code})` : ''}!`
        );
        void refreshSession();
      }
    } finally {
      setFamLinking(false);
    }
  };

  const occLabels = getOccupationLabels(profile.occupation_type, isGu);
  const formattedAddress = formatUniformAddress(address);

  useEffect(() => {
    let active = true;
    if (!isLive || !supabase) return;
    const client = supabase;
    (async () => {
      setLoadingProfile(true);
      setProfileError('');
      try {
        const { data, error } = await client.rpc('member_get_own_family_bundle');
        if (!active) return;
        if (error) {
          setProfileError(
            isGu
              ? 'પ્રોફાઇલ અપડેટ માટે supabase/family_and_profile_rpc.sql એકવાર ચલાવો.'
              : `${error.message} (Run supabase/family_and_profile_rpc.sql once in Supabase SQL Editor.)`
          );
          return;
        }
        const bundle = data as { profile?: Record<string, string> | null; family?: { family_code?: string } | null };
        if (bundle?.family?.family_code) setFamilyCode(bundle.family.family_code);
        if (bundle?.profile) {
          const p = bundle.profile;
          const nm = splitFullName(p.full_name_en);
          setMemberCode(p.member_code || '');
          setProfile({
            firstName: nm.firstName,
            middleName: nm.middleName,
            surname: nm.surname,
            gender: p.gender || 'other',
            dob: p.dob || '',
            blood_group: p.blood_group || 'unknown',
            marital_status: p.marital_status || 'single',
            education: p.education || '',
            occupation_type: p.occupation_type || '',
            business_name: p.business_name || '',
            business_address: p.business_address || '',
            mobile_number: (p.mobile_number || '').replace(/\D/g, '').slice(-10),
            native_village: p.native_village || '',
            gotra: p.gotra || 'Uttareshwar',
            father_name: p.father_name || '',
            mother_name: p.mother_name || '',
            spouse_name: p.spouse_name || '',
            photo_url: p.photo_url || '',
          });
          setAddress(parseAddressToParts(p.residential_address, p.current_city));
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isLive, state.session?.user_id, isGu]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedOk(false);
    const fullName = joinFullName(profile);
    if (!profile.firstName.trim() || !profile.surname.trim()) {
      const msg = isGu ? 'કૃપા કરીને પ્રથમ નામ અને અટક દાખલ કરો.' : 'Please enter both First Name and Surname.';
      setProfileError(msg);
      notify(msg, 'error');
      return;
    }
    const digitsOnly = profile.mobile_number.replace(/\D/g, '');
    if (digitsOnly && digitsOnly.length !== 10) {
      const msg = isGu ? 'કૃપા કરીને ૧૦ અંકનો સાચો મોબાઈલ નંબર દાખલ કરો.' : 'Please enter a valid 10-digit phone number.';
      setProfileError(msg);
      notify(msg, 'error');
      return;
    }
    if (address.countryName === 'India' && address.pincode && !/^\d{6}$/.test(address.pincode.trim())) {
      const msg = isGu ? 'કૃપા કરીને ૬ અંકનો સાચો પિનકોડ દાખલ કરો.' : 'Please enter a valid 6-digit Indian pincode.';
      setProfileError(msg);
      notify(msg, 'error');
      return;
    }

    const payload = {
      full_name_en: fullName,
      gender: profile.gender,
      dob: profile.dob,
      blood_group: profile.blood_group,
      marital_status: profile.marital_status,
      education: profile.education.trim(),
      occupation_type: profile.occupation_type,
      business_name: occLabels.show ? profile.business_name.trim() : '',
      business_address: occLabels.show ? profile.business_address.trim() : '',
      mobile_number: digitsOnly,
      native_village: profile.native_village.trim(),
      current_city: address.city.trim(),
      gotra: profile.gotra,
      father_name: profile.father_name.trim(),
      mother_name: profile.mother_name.trim(),
      spouse_name: profile.spouse_name.trim(),
      residential_address: formattedAddress,
      photo_url: profile.photo_url,
    };

    if (!isLive || !supabase) {
      notify(isGu ? 'પ્રોફાઇલ ફેરફારો સાચવાયા (લોકલ પ્રીવ્યૂ).' : 'Profile updated (local preview).');
      return;
    }
    setSavingProfile(true);
    setProfileError('');
    try {
      const { data, error } = await supabase.rpc('member_update_own_profile', {
        p_payload: payload,
      });
      if (error) {
        setProfileError(error.message);
        notify(error.message, 'error');
      } else {
        const res = data as { member_code?: string } | null;
        if (res?.member_code) setMemberCode(res.member_code);
        setSavedOk(true);
        notify(
          isGu
            ? `તમારી પ્રોફાઇલ સફળતાપૂર્વક અપડેટ થઈ ગઈ!${res?.member_code ? ` (ID: ${res.member_code})` : ''}`
            : `Profile updated successfully!${res?.member_code ? ` (ID: ${res.member_code})` : ''}`
        );
        void refreshSession();
      }
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 space-y-5">
      <SectionHeading
        as="h1"
        align="left"
        eyebrow={isGu ? 'પ્રોફાઇલ અને ગોપનીયતા પસંદગીઓ' : 'Profile & Privacy Preferences'}
        title={isGu ? 'પ્રોફાઇલ અને ગોપનીયતા નિયંત્રણો' : 'Profile & Privacy Controls'}
      />

      {/* Full-Width Update Profile Details */}
      <Card className="p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <h2 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2">
            <UserPen className="h-5 w-5" />
            {isGu ? 'મારી પ્રોફાઇલ વિગતો અપડેટ કરો' : 'Update Profile Details'}
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
            {memberCode && (
              <span className="rounded-full bg-[#DBEAFE] text-[#263B8C] px-2.5 py-0.5 font-semibold">
                {memberCode}
              </span>
            )}
            {familyCode && (
              <span className="rounded-full bg-[#FEF3C7] text-[#92400E] px-2.5 py-0.5 font-semibold">
                {familyCode}
              </span>
            )}
          </div>
        </div>

        {profileError && (
          <p className="text-xs text-[#92400E] bg-[#FEF3C7]/60 border border-[#C28E36]/40 rounded-lg px-3.5 py-2.5">
            {profileError}
          </p>
        )}

        {/* Link Existing Family ID Selector (if known) */}
        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 sm:p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#263B8C] flex items-center gap-1.5">
              <Link2 className="h-3.5 w-3.5" />
              {isGu ? 'હાલનો Family ID પસંદ કરો (જો ખબર હોય તો)' : 'Select Existing Family ID (If Known)'}
            </p>
            {familyCode && (
              <span className="text-[11px] text-[#475569]">
                {isGu ? 'હાલનો ID:' : 'Current:'}{' '}
                <strong className="font-mono text-[#263B8C]">{familyCode}</strong>
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
            <div className="md:col-span-6 relative">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={selectedFam ? `${selectedFam.family_code} — ${selectedFam.head_name_en}` : famQuery}
                  onFocus={() => { if (!selectedFam && famResults.length > 0) setFamOpen(true); }}
                  onChange={(e) => {
                    setSelectedFam(null);
                    setFamQuery(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void searchFamilies(famQuery);
                    }
                  }}
                  placeholder={isGu ? 'FAM-0001, મોભીનું નામ અથવા શહેર શોધો...' : 'Search FAM-0001, head name, or city...'}
                  className="w-full pl-8 pr-20 h-[38px] rounded-lg border border-[#CBD5E1] bg-white text-xs text-[#334155] outline-none focus:border-[#263B8C]"
                />
                <button
                  type="button"
                  onClick={() => void searchFamilies(famQuery)}
                  disabled={famSearching}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[11px] font-semibold text-[#263B8C] cursor-pointer"
                >
                  {famSearching ? '...' : isGu ? 'શોધો' : 'Find'}
                </button>
              </div>
              {famOpen && !selectedFam && (
                <div className="absolute left-0 right-0 top-[42px] z-30 rounded-xl bg-white border border-[#CBD5E1] shadow-lg overflow-hidden max-h-56 overflow-y-auto">
                  {famResults.length === 0 ? (
                    <p className="px-3 py-2.5 text-xs text-[#64748B]">
                      {isGu ? 'કોઈ Family ID મળ્યો નથી.' : 'No matching families found.'}
                    </p>
                  ) : (
                    famResults.map((f) => (
                      <button
                        key={f.family_id}
                        type="button"
                        onClick={() => {
                          setSelectedFam({ family_id: f.family_id, family_code: f.family_code, head_name_en: f.head_name_en });
                          setFamOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-[#F8FAFC] border-b border-[#F1F5F9] last:border-0 flex items-center justify-between gap-2 text-xs cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#334155]">{f.head_name_en}</span>
                          <p className="text-[11px] text-[#64748B] truncate">
                            {[f.current_city, f.native_village].filter(Boolean).join(' · ') || '—'}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] font-semibold text-[#263B8C] bg-[#DBEAFE]/70 px-2 py-0.5 rounded-full">
                          {f.family_code}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="md:col-span-3">
              <select
                value={famRelation}
                onChange={(e) => setFamRelation(e.target.value)}
                aria-label={isGu ? 'મોભી સાથે સંબંધ' : 'Relation to Head'}
                className="w-full h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#334155] outline-none focus:border-[#263B8C]"
              >
                <option value="Self">{isGu ? 'સ્વયં (Self)' : 'Self'}</option>
                <option value="Head">{isGu ? 'મોભી (Head)' : 'Head'}</option>
                <option value="Spouse">{isGu ? 'જીવનસાથી' : 'Spouse'}</option>
                <option value="Son">{isGu ? 'પુત્ર' : 'Son'}</option>
                <option value="Daughter">{isGu ? 'પુત્રી' : 'Daughter'}</option>
                <option value="Father">{isGu ? 'પિતા' : 'Father'}</option>
                <option value="Mother">{isGu ? 'માતા' : 'Mother'}</option>
                <option value="Grandfather">{isGu ? 'દાદા' : 'Grandfather'}</option>
                <option value="Grandmother">{isGu ? 'દાદી' : 'Grandmother'}</option>
                <option value="Daughter-in-law">{isGu ? 'પુત્રવધૂ' : 'Daughter-in-law'}</option>
                <option value="Son-in-law">{isGu ? 'જમાઈ' : 'Son-in-law'}</option>
                <option value="Brother">{isGu ? 'ભાઈ' : 'Brother'}</option>
                <option value="Sister">{isGu ? 'બહેન' : 'Sister'}</option>
                <option value="Family Member">{isGu ? 'પરિવાર સભ્ય' : 'Family Member'}</option>
              </select>
            </div>
            <div className="md:col-span-3 flex gap-2">
              <Button
                type="button"
                size="sm"
                className="w-full h-[38px]"
                disabled={!selectedFam || famLinking}
                onClick={() => void handleLinkSelectedFamily()}
              >
                {famLinking ? (isGu ? 'જોડાઈ રહ્યું છે...' : 'Linking...') : isGu ? 'Family ID જોડો' : 'Link Family ID'}
              </Button>
              {selectedFam && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-[38px] px-2"
                  onClick={() => { setSelectedFam(null); setFamQuery(''); }}
                  aria-label="Clear selected family"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
          {famError && <p className="text-[11px] text-[#92400E]">{famError}</p>}
        </div>

        {loadingProfile ? (
          <p className="text-sm text-[#475569]">
            {isGu ? 'તમારી વિગતો લોડ થઈ રહી છે...' : 'Loading your profile details...'}
          </p>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-5">
            {/* Avatar + Name Row */}
            <div className="flex flex-col lg:flex-row lg:items-center gap-5">
              <div className="flex items-center gap-4 shrink-0">
                <div className="h-20 w-20 rounded-full overflow-hidden border-2 border-[#C28E36]/50 bg-[#F1F5F9] flex items-center justify-center shrink-0">
                  {profile.photo_url ? (
                    <img src={profile.photo_url} alt={joinFullName(profile) || 'Profile'} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-lg font-bold text-[#263B8C]">
                      {(profile.firstName || 'M').slice(0, 1).toUpperCase()}{(profile.surname || '').slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155] cursor-pointer transition-colors">
                      <Camera className="h-3.5 w-3.5 text-[#263B8C]" />
                      <span>{isGu ? 'ફોટો અપલોડ કરો' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const dataUrl = await compressAvatarFile(file);
                            setProfile((prev) => ({ ...prev, photo_url: dataUrl }));
                          } catch (err) {
                            notify(err instanceof Error ? err.message : 'Photo upload failed.', 'error');
                          }
                        }}
                      />
                    </label>
                    {profile.photo_url && (
                      <button
                        type="button"
                        onClick={() => setProfile((prev) => ({ ...prev, photo_url: '' }))}
                        className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" /> {isGu ? 'દૂર કરો' : 'Remove'}
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    {isGu ? 'JPG/PNG/WebP — આપમેળે હળવી સાઈઝ.' : 'JPG, PNG, or WebP — auto-compressed.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 flex-1">
                <Input
                  label={isGu ? 'પ્રથમ નામ' : 'First Name'}
                  value={profile.firstName}
                  onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                  required
                />
                <Input
                  label={isGu ? 'મધ્યમ નામ' : 'Middle Name'}
                  value={profile.middleName}
                  onChange={(e) => setProfile({ ...profile, middleName: e.target.value })}
                />
                <Input
                  label={isGu ? 'અટક' : 'Surname'}
                  value={profile.surname}
                  onChange={(e) => setProfile({ ...profile, surname: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Personal, Lineage & Contact Grid (4 columns on xl) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 border-t border-[#E2E8F0]">
              <Select label={isGu ? 'જાતિ' : 'Gender'} value={profile.gender} onChange={(e) => setProfile({ ...profile, gender: e.target.value })}>
                <option value="male">{isGu ? 'પુરુષ' : 'Male'}</option>
                <option value="female">{isGu ? 'સ્ત્રી' : 'Female'}</option>
                <option value="other">{isGu ? 'અન્ય' : 'Other'}</option>
              </Select>
              <Input label={isGu ? 'જન્મ તારીખ' : 'Date of Birth'} type="date" value={profile.dob} onChange={(e) => setProfile({ ...profile, dob: e.target.value })} />
              <Select label={isGu ? 'બ્લડ ગ્રુપ' : 'Blood Group'} value={profile.blood_group} onChange={(e) => setProfile({ ...profile, blood_group: e.target.value })}>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg === 'unknown' ? (isGu ? 'જાણ નથી' : 'Unknown') : bg}</option>
                ))}
              </Select>
              <Select label={isGu ? 'વૈવાહિક સ્થિતિ' : 'Marital Status'} value={profile.marital_status} onChange={(e) => setProfile({ ...profile, marital_status: e.target.value })}>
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
                value={profile.mobile_number}
                onChange={(e) => setProfile({ ...profile, mobile_number: e.target.value.replace(/\D/g, '').slice(0, 10) })}
              />
              <Input label={isGu ? 'અભ્યાસ / લાયકાત' : 'Qualification / Education'} value={profile.education} onChange={(e) => setProfile({ ...profile, education: e.target.value })} placeholder="e.g. B.Com, M.Tech, CA" />
              <Select label={isGu ? 'ગોત્ર' : 'Gotra'} value={profile.gotra} onChange={(e) => setProfile({ ...profile, gotra: e.target.value })}>
                {GOTRA_LIST.map((g) => (
                  <option key={g.en} value={g.en}>{isGu ? g.gu : g.en}</option>
                ))}
              </Select>
              <Input label={isGu ? 'મૂળ વતન' : 'Native Place'} value={profile.native_village} onChange={(e) => setProfile({ ...profile, native_village: e.target.value })} />
              <Input label={isGu ? 'પિતાનું નામ' : "Father's Name"} value={profile.father_name} onChange={(e) => setProfile({ ...profile, father_name: e.target.value })} />
              <Input label={isGu ? 'માતાનું નામ' : "Mother's Name"} value={profile.mother_name} onChange={(e) => setProfile({ ...profile, mother_name: e.target.value })} />
              <Input label={isGu ? 'જીવનસાથીનું નામ' : "Spouse's Name"} value={profile.spouse_name} onChange={(e) => setProfile({ ...profile, spouse_name: e.target.value })} />
              <Select label={isGu ? 'વ્યવસાય' : 'Occupation'} value={profile.occupation_type} onChange={(e) => setProfile({ ...profile, occupation_type: e.target.value })}>
                <option value="">{isGu ? 'પસંદ કરો...' : 'Select...'}</option>
                {OCCUPATIONS.map((occ) => (
                  <option key={occ} value={occ}>{occ}</option>
                ))}
              </Select>
            </div>

            {/* Dynamic Occupation Name & Address */}
            {occLabels.show && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                <div className="lg:col-span-4">
                  <Input
                    label={occLabels.nameLabel}
                    placeholder={occLabels.namePlaceholder}
                    value={profile.business_name}
                    onChange={(e) => setProfile({ ...profile, business_name: e.target.value })}
                  />
                </div>
                <div className="lg:col-span-8">
                  <Textarea
                    label={occLabels.addressLabel}
                    value={profile.business_address}
                    onChange={(e) => setProfile({ ...profile, business_address: e.target.value })}
                    rows={1}
                    className="min-h-[42px]"
                  />
                </div>
              </div>
            )}

            {/* Structured Uniform Full Residential Address */}
            <div className="space-y-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#263B8C]">
                {isGu ? 'સંપૂર્ણ રહેઠાણ સરનામું (એકસમાન ફોર્મેટ)' : 'Full Residential Address (Uniform Format)'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <Input label={isGu ? 'ફ્લેટ / મકાન નં.' : 'Flat / House No.'} placeholder="e.g. B-402" value={address.houseNo} onChange={(e) => setAddress({ ...address, houseNo: e.target.value })} />
                <Input label={isGu ? 'બિલ્ડિંગ / સોસાયટી' : 'Building / Society Name'} value={address.societyName} onChange={(e) => setAddress({ ...address, societyName: e.target.value })} />
                <Input label={isGu ? 'રોડ / લેન્ડમાર્ક' : 'Road / Landmark'} value={address.landmark} onChange={(e) => setAddress({ ...address, landmark: e.target.value })} />
                <Input label={isGu ? 'વિસ્તાર / લોકાલિટી' : 'Area / Locality'} value={address.areaName} onChange={(e) => setAddress({ ...address, areaName: e.target.value })} />
                <Input label={isGu ? 'શહેર' : 'City'} value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                {address.countryName === 'India' ? (
                  <Select label={isGu ? 'રાજ્ય' : 'State'} value={address.stateName} onChange={(e) => setAddress({ ...address, stateName: e.target.value })}>
                    {INDIA_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </Select>
                ) : (
                  <Input label={isGu ? 'રાજ્ય / પ્રાંત' : 'State / Province'} value={address.stateName} onChange={(e) => setAddress({ ...address, stateName: e.target.value })} />
                )}
                <Input
                  label={isGu ? 'પિનકોડ' : 'Pincode / Postal Code'}
                  inputMode={address.countryName === 'India' ? 'numeric' : 'text'}
                  maxLength={address.countryName === 'India' ? 6 : 12}
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      pincode: address.countryName === 'India' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value,
                    })
                  }
                />
                <Select label={isGu ? 'દેશ' : 'Country'} value={address.countryName} onChange={(e) => setAddress({ ...address, countryName: e.target.value })}>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
              {formattedAddress && (
                <p className="text-[11px] text-[#475569] bg-white border border-[#E2E8F0] rounded-lg px-3 py-2">
                  <strong className="text-[#263B8C]">{isGu ? 'સરનામાનું પ્રીવ્યૂ:' : 'Formatted Address:'}</strong>{' '}
                  {formattedAddress}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={savingProfile}>
                {savingProfile
                  ? isGu ? 'સાચવાઈ રહ્યું છે...' : 'Saving...'
                  : isGu ? 'પ્રોફાઇલ અપડેટ કરો' : 'Save Profile Details'}
              </Button>
              {savedOk && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {isGu ? 'ફેરફારો સાચવાયા' : 'Changes saved'}
                </span>
              )}
            </div>
          </form>
        )}
      </Card>

      {/* Side-by-side Visibility & Notifications (uses full screen cleanly) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-4 sm:p-5 space-y-3.5">
          <h2 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2">
            <Shield className="h-5 w-5" /> {isGu ? 'દૃશ્યતા સેટિંગ્સ' : 'Visibility Settings'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Select
              label={isGu ? 'મોબાઈલ નંબર' : 'Mobile Number'}
              value={settings.phoneVisibility}
              onChange={(e) => updateUserSettings({ phoneVisibility: e.target.value as 'private' | 'members_only' })}
            >
              <option value="private">Private (Hidden Default)</option>
              <option value="members_only">Verified Members Only</option>
            </Select>
            <Select
              label={isGu ? 'રહેઠાણ સરનામું' : 'Residential Address'}
              value={settings.addressVisibility}
              onChange={(e) => updateUserSettings({ addressVisibility: e.target.value as 'private' | 'members_only' })}
            >
              <option value="members_only">Verified Members Only</option>
              <option value="private">Private (Admin Only)</option>
            </Select>
            <Select
              label={isGu ? 'બ્લડ ગ્રુપ' : 'Blood Group'}
              value={settings.bloodGroupVisibility}
              onChange={(e) => updateUserSettings({ bloodGroupVisibility: e.target.value as 'private' | 'members_only' })}
            >
              <option value="members_only">Verified Members Only</option>
              <option value="private">Private</option>
            </Select>
          </div>
          <div className="pt-1">
            <Button size="sm" variant="secondary" onClick={toggleSeniorFont}>
              {seniorFont ? (isGu ? 'સામાન્ય અક્ષર' : 'Switch to Normal Text') : isGu ? 'મોટા અક્ષર (A+)' : 'Enable Senior Large Text (A+)'}
            </Button>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 space-y-3.5">
          <h2 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2">
            <Bell className="h-5 w-5" /> {isGu ? 'સૂચના પસંદગીઓ' : 'Notification Opt-Ins'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {NOTIF_OPTIONS.map((opt) => (
              <label key={opt.key} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.notificationCategories[opt.key])}
                  onChange={(e) =>
                    updateUserSettings({
                      notificationCategories: { ...settings.notificationCategories, [opt.key]: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#263B8C]"
                />
                <span>{isGu ? opt.gu : opt.en}</span>
              </label>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#334155]">{isGu ? 'સત્ર સુરક્ષા' : 'Account Session'}</p>
          <p className="text-xs text-[#64748B]">
            {isGu ? 'તમામ મોબાઇલ અને કમ્પ્યુટરમાંથી સુરક્ષિત રીતે લૉગઆઉટ કરો.' : 'Sign out from all active browsers and mobile devices.'}
          </p>
        </div>
        <Button type="button" variant="danger" size="sm" onClick={() => logout(true)}>
          <LogOut className="h-4 w-4" /> {isGu ? 'તમામ ઉપકરણોમાંથી લૉગઆઉટ' : 'Logout All Devices'}
        </Button>
      </Card>
    </div>
  );
}
