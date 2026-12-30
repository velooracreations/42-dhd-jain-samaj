import React, { useState } from 'react';
import { Heart, Lock, Plus, Bookmark, Flag, ShieldCheck, Database, Phone } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GOTRA_LIST } from '@/lib/verifiedData';
import { calculateAge } from '@/lib/utils';
import type { MatrimonialProfile } from '@/lib/types';
import { Badge, Button, Card, EmptyState, Input, Modal, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

export function MatrimonialPage() {
  const {
    state,
    submitMatrimonial,
    toggleShortlist,
    expressInterest,
    respondInterest,
    loadSandboxPreviewData,
    reportMatrimonialProfile,
  } = useApp();

  const [tab, setTab] = useState<'browse' | 'shortlist' | 'interests'>('browse');
  const [gender, setGender] = useState<'all' | 'bride' | 'groom'>('all');
  const [city, setCity] = useState('');
  const [edu, setEdu] = useState('');
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(50);
  const [openCreate, setOpenCreate] = useState(false);
  const [selected, setSelected] = useState<MatrimonialProfile | null>(null);
  const [interestMsg, setInterestMsg] = useState('');
  const [shareOnSend, setShareOnSend] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    gender: 'groom' as 'bride' | 'groom',
    dob: '1997-01-01',
    height_cm: 170,
    marital_status: 'single' as 'single' | 'divorced' | 'widowed',
    native_village: '',
    current_city: '',
    gotra: 'Uttareshwar',
    qualification: '',
    university: '',
    occupation: '',
    company: '',
    annual_income_band: '',
    father_name: '',
    father_occupation: '',
    mother_name: '',
    mother_occupation: '',
    siblings_summary: '',
    family_background: '',
    preferred_age_min: 22,
    preferred_age_max: 32,
    preferred_education: '',
    preferred_location: '',
    contact_phone: '',
    phone_hidden: true,
    photo_visibility: 'accepted_only' as MatrimonialProfile['photo_visibility'],
    profile_visibility: 'verified_matrimonial' as MatrimonialProfile['profile_visibility'],
  });

  const isAdmin = ['super_admin', 'main_admin'].includes(state.session?.role || '');
  const myProfileId = state.matrimonialProfiles.find((p) => p.owner_user_id === state.session?.user_id)?.id || 'self-sandbox';

  const visible = state.matrimonialProfiles.filter((p) => {
    if (p.status !== 'verified' && !isAdmin && p.owner_user_id !== state.session?.user_id) return false;
    if (p.profile_visibility === 'hidden' && p.owner_user_id !== state.session?.user_id && !isAdmin) return false;
    if (tab === 'shortlist' && !state.matrimonialShortlist.includes(p.id)) return false;
    if (gender !== 'all' && p.gender !== gender) return false;
    if (city && !p.current_city.toLowerCase().includes(city.toLowerCase())) return false;
    if (edu && !p.qualification.toLowerCase().includes(edu.toLowerCase())) return false;
    const age = calculateAge(p.dob) ?? 0;
    if (age < minAge || age > maxAge) return false;
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    submitMatrimonial({
      ...form,
      owner_user_id: state.session?.user_id || 'sandbox-user',
    });
    setOpenCreate(false);
  };

  const canSeeContact = (p: MatrimonialProfile) => {
    if (isAdmin || p.owner_user_id === state.session?.user_id) return true;
    return state.matrimonialInterests.some(
      (i) =>
        i.status === 'accepted' &&
        ((i.sender_profile_id === p.id && i.target_profile_id === myProfileId && i.sender_share_contact) ||
          (i.target_profile_id === p.id && i.sender_profile_id === myProfileId && i.target_share_contact))
    );
  };

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="[&>div]:mb-0">
          <SectionHeading
            as="h1"
            align="left"
            eyebrow="Private & Non-Indexed · Mutual Consent"
            title="Samaj Matrimonial Portal"
            subtitle="Phone numbers stay hidden by default and unlock only after mutual acceptance + explicit consent."
          />
        </div>
        <Button onClick={() => setOpenCreate(true)} className="shrink-0">
          <Plus className="h-4 w-4" /> Create Profile
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'browse', label: 'Browse Verified Profiles' },
          { id: 'shortlist', label: `Shortlisted (${state.matrimonialShortlist.length})` },
          { id: 'interests', label: `Interest Requests (${state.matrimonialInterests.length})` },
        ].map((tItem) => (
          <button
            key={tItem.id}
            onClick={() => setTab(tItem.id as typeof tab)}
            className={`px-4 py-2 rounded-full text-sm font-medium border cursor-pointer ${
              tab === tItem.id ? 'bg-[#1E3A8A] text-[#FFFFFF] border-[#1E3A8A]' : 'bg-white text-[#475569] border-[#E2E8F0]'
            }`}
          >
            {tItem.label}
          </button>
        ))}
      </div>

      {tab === 'interests' ? (
        <div className="space-y-4">
          {state.matrimonialInterests.length === 0 ? (
            <EmptyState icon={Heart} title="No Interest Requests Yet" description="Send an interest request from any verified profile to begin a private family introduction." />
          ) : (
            state.matrimonialInterests.map((intr) => {
              const target = state.matrimonialProfiles.find((p) => p.id === intr.target_profile_id);
              const sender = state.matrimonialProfiles.find((p) => p.id === intr.sender_profile_id);
              const isIncoming = intr.target_profile_id === myProfileId;
              return (
                <Card key={intr.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <Badge tone={intr.status === 'accepted' ? 'green' : intr.status === 'rejected' ? 'red' : 'amber'} className="capitalize">
                      {intr.status}
                    </Badge>
                    <p className="mt-2 font-semibold text-sm text-[#0F172A]">
                      {isIncoming
                        ? `From: ${sender?.full_name || intr.sender_profile_id}`
                        : `To: ${target?.full_name || intr.target_profile_id} (${target?.profile_code || 'Profile'})`}
                    </p>
                    {intr.message && <p className="text-xs text-[#475569] mt-1">"{intr.message}"</p>}
                  </div>
                  {intr.status === 'pending' && intr.target_profile_id === myProfileId && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => respondInterest(intr.id, 'accepted', true)}>Accept & Share Contact</Button>
                      <Button size="sm" variant="secondary" onClick={() => respondInterest(intr.id, 'rejected', false)}>Decline</Button>
                    </div>
                  )}
                  {intr.status === 'pending' && intr.sender_profile_id === myProfileId && (
                    <Button size="sm" variant="ghost" onClick={() => respondInterest(intr.id, 'withdrawn', false)}>Withdraw</Button>
                  )}
                </Card>
              );
            })
          )}
        </div>
      ) : (
        <>
          {/* Filters */}
          <Card className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <select value={gender} onChange={(e) => setGender(e.target.value as typeof gender)} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]">
              <option value="all">Brides & Grooms</option>
              <option value="bride">Bride</option>
              <option value="groom">Groom</option>
            </select>
            <input type="text" placeholder="City..." value={city} onChange={(e) => setCity(e.target.value)} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]" />
            <input type="text" placeholder="Education..." value={edu} onChange={(e) => setEdu(e.target.value)} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]" />
            <input type="number" min={18} max={60} value={minAge} onChange={(e) => setMinAge(Number(e.target.value))} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]" aria-label="Min Age" />
            <input type="number" min={18} max={75} value={maxAge} onChange={(e) => setMaxAge(Number(e.target.value))} className="rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm min-h-[44px]" aria-label="Max Age" />
          </Card>

          {visible.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No Verified Matrimonial Profiles Loaded"
              description="Matrimonial records are isolated and strictly private. Load [TEST] profiles to test filters, shortlist, and mutual-consent interest requests."
              action={<Button variant="gold" onClick={loadSandboxPreviewData}><Database className="h-4 w-4" /> Load [TEST] Matrimonial Preview</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {visible.map((p) => {
                const age = calculateAge(p.dob);
                const saved = state.matrimonialShortlist.includes(p.id);
                const showPhone = canSeeContact(p);
                return (
                  <Card key={p.id} className="p-4 sm:p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <Badge tone="gold">{p.profile_code}</Badge>
                        <div className="flex items-center gap-1.5">
                          <Badge tone="burgundy" className="capitalize">{p.gender}</Badge>
                          {p.status === 'verified' && <ShieldCheck className="h-4 w-4 text-emerald-700" />}
                        </div>
                      </div>
                      <h2 className="font-display text-lg font-semibold text-[#0F172A]">{p.full_name}</h2>
                      <p className="text-xs text-[#92400E] mt-0.5">{age} yrs · {p.height_cm} cm · {p.marital_status}</p>
                      <div className="mt-4 space-y-1.5 text-sm text-[#475569]">
                        <p><strong>Education:</strong> {p.qualification}</p>
                        <p><strong>Profession:</strong> {p.occupation}</p>
                        <p><strong>City / Native:</strong> {p.current_city} · {p.native_village}</p>
                        <p><strong>Gotra:</strong> {p.gotra}</p>
                        <p className="flex items-center gap-1.5 text-xs pt-1">
                          {showPhone ? <Phone className="h-3.5 w-3.5 text-emerald-700" /> : <Lock className="h-3.5 w-3.5 text-[#92400E]" />}
                          <span>{showPhone ? p.contact_phone : 'Phone Hidden (Requires Mutual Consent)'}</span>
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex gap-2">
                      <Button size="sm" className="flex-1" onClick={() => setSelected(p)}>View & Connect</Button>
                      <Button size="sm" variant={saved ? 'gold' : 'secondary'} onClick={() => toggleShortlist(p.id)} aria-label="Save to shortlist">
                        <Bookmark className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Profile Detail + Express Interest */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.full_name || ''} wide>
        {selected && (
          <div className="space-y-4 text-sm text-[#0F172A]">
            <div className="flex flex-wrap gap-2">
              <Badge tone="gold">{selected.profile_code}</Badge>
              <Badge tone="burgundy" className="capitalize">{selected.gender}</Badge>
              <Badge tone="neutral">{selected.gotra}</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <p><strong>Father:</strong> {selected.father_name} {selected.father_occupation && `(${selected.father_occupation})`}</p>
              <p><strong>Mother:</strong> {selected.mother_name}</p>
              <p><strong>Qualification:</strong> {selected.qualification} {selected.university && `· ${selected.university}`}</p>
              <p><strong>Occupation:</strong> {selected.occupation} {selected.company && `· ${selected.company}`}</p>
              <p><strong>Siblings:</strong> {selected.siblings_summary || '—'}</p>
              <p><strong>Preferred Locations:</strong> {selected.preferred_location || '—'}</p>
            </div>
            {selected.family_background && <p className="text-[#475569] bg-[#F8FAFC] p-3 rounded-lg">{selected.family_background}</p>}

            <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
              <Textarea label="Private Family Introduction Message" value={interestMsg} onChange={(e) => setInterestMsg(e.target.value)} placeholder="Namaste / Jai Jinendra..." />
              <label className="flex items-center gap-2 text-xs text-[#475569] cursor-pointer">
                <input type="checkbox" checked={shareOnSend} onChange={(e) => setShareOnSend(e.target.checked)} className="accent-[#1E3A8A]" />
                Share my contact details ONLY if they accept this interest request.
              </label>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    expressInterest(myProfileId, selected.id, interestMsg, shareOnSend);
                    setInterestMsg('');
                    setSelected(null);
                  }}
                >
                  <Heart className="h-4 w-4" /> Express Interest
                </Button>
                <Button
                  variant="ghost"
                  className="text-red-700"
                  onClick={() => {
                    reportMatrimonialProfile(selected.id, selected.profile_code, 'Member flagged profile for moderator review');
                  }}
                >
                  <Flag className="h-4 w-4" /> Report Profile
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Matrimonial Profile */}
      <Modal open={openCreate} onClose={() => setOpenCreate(false)} title="Create Matrimonial Profile" wide>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Candidate Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
            <Select label="Profile Type" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as 'bride' | 'groom' })}>
              <option value="groom">Groom</option>
              <option value="bride">Bride</option>
            </Select>
            <Input label="Date of Birth" type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} required />
            <Input label="Height (cm)" type="number" value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: Number(e.target.value) })} required />
            <Input label="Native Village" value={form.native_village} onChange={(e) => setForm({ ...form, native_village: e.target.value })} required />
            <Input label="Current City" value={form.current_city} onChange={(e) => setForm({ ...form, current_city: e.target.value })} required />
            <Select label="Gotra" value={form.gotra} onChange={(e) => setForm({ ...form, gotra: e.target.value })}>
              {GOTRA_LIST.map((g) => <option key={g.en} value={g.en}>{g.en}</option>)}
            </Select>
            <Input label="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} required />
            <Input label="Occupation" value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} required />
            <Input label="Company / Practice" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            <Input label="Father's Name" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} required />
            <Input label="Mother's Name" value={form.mother_name} onChange={(e) => setForm({ ...form, mother_name: e.target.value })} required />
            <Input label="Private Contact Phone (Hidden Default)" value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} required />
            <Select label="Photo Visibility" value={form.photo_visibility} onChange={(e) => setForm({ ...form, photo_visibility: e.target.value as MatrimonialProfile['photo_visibility'] })}>
              <option value="accepted_only">Accepted Interests Only</option>
              <option value="verified_matrimonial">Verified Matrimonial Members</option>
              <option value="hidden">Hidden</option>
            </Select>
          </div>
          <Textarea label="Family Background & Preferences" value={form.family_background} onChange={(e) => setForm({ ...form, family_background: e.target.value })} />
          <Button type="submit" className="w-full">Submit for Committee Verification</Button>
        </form>
      </Modal>
    </div>
  );
}
