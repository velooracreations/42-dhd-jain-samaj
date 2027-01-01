import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, Printer, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { INVITATION_TEMPLATES, type InvitationTemplate } from '@/lib/templates';
import { formatDate, formatInvitationWhatsApp, slugify } from '@/lib/utils';
import type { Invitation, VisibilityScope } from '@/lib/types';
import { Badge, Button, Card, Input, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

export function SubmitInvitationPage() {
  const { submitInvitation, state, lang, notify } = useApp();
  const navigate = useNavigate();
  const [selectedTpl, setSelectedTpl] = useState<InvitationTemplate>(INVITATION_TEMPLATES[0]);
  const [form, setForm] = useState({
    title_en: INVITATION_TEMPLATES[0].title_en,
    title_gu: INVITATION_TEMPLATES[0].title_gu,
    category: INVITATION_TEMPLATES[0].category as Invitation['category'],
    host_name: state.session?.full_name || '',
    family_code: state.session?.family_code || '',
    description_en: INVITATION_TEMPLATES[0].description_en,
    description_gu: INVITATION_TEMPLATES[0].description_gu,
    event_date: '',
    event_time: '10:30',
    venue: '',
    city: 'Ahmedabad',
    maps_url: '',
    contact_person: '',
    contact_phone: '',
    visibility: 'members_only' as VisibilityScope,
  });

  const applyTemplate = (tpl: InvitationTemplate) => {
    setSelectedTpl(tpl);
    setForm((prev) => ({
      ...prev,
      category: tpl.category,
      title_en: tpl.title_en,
      title_gu: tpl.title_gu,
      description_en: tpl.description_en,
      description_gu: tpl.description_gu,
    }));
    notify(
      lang === 'gu'
        ? `"${tpl.label_gu}" ટેમ્પ્લેટ લાગુ થયું — હવે વિગતો બદલો.`
        : `Applied "${tpl.label_en}" template — customize your details below.`,
      'info'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = `${slugify(form.title_en)}-${Date.now().toString(36).slice(-4)}`;
    submitInvitation({
      slug,
      ...form,
    });
    navigate('/invitations');
  };

  const previewText = formatInvitationWhatsApp(
    {
      title: lang === 'gu' && form.title_gu ? form.title_gu : form.title_en || '[Event Name]',
      eventDate: form.event_date || '2027-02-14',
      eventTime: form.event_time,
      venue: `${form.venue || '[Venue]'}, ${form.city}`,
      hostName: form.host_name || '[Family Name]',
      url: `${window.location.origin}/invitations/${slugify(form.title_en || 'event')}`,
    },
    lang
  );

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-5">
      <div className="no-print">
        <SectionHeading
          as="h1"
          align="left"
          eyebrow={lang === 'gu' ? 'તૈયાર આમંત્રણ ટેમ્પ્લેટ' : 'Readymade Templates · Admin Approved'}
          title={lang === 'gu' ? 'ડિજિટલ આમંત્રણ પત્રિકા બનાવો' : 'Create & Submit Digital Invitation'}
          subtitle={
            lang === 'gu'
              ? 'તૈયાર ટેમ્પ્લેટ પસંદ કરો (લગ્ન, જન્મદિવસ, સીમંત, ગૃહપ્રવેશ, લગ્નતિથિ વગેરે), વિગતો ભરો અને લાઈવ પ્રિવ્યુ સાથે મોકલો.'
              : 'Pick a readymade template (Marriage, Birthday, Baby Shower, Gruhpravesh, Anniversary & more), customize details, and preview your card instantly.'
          }
        />
      </div>

      {/* Readymade Template Picker */}
      <div className="no-print space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#E04F26]" />
          {lang === 'gu' ? '૧. તૈયાર ટેમ્પ્લેટ પસંદ કરો' : '1. Choose a Readymade Template'}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {INVITATION_TEMPLATES.map((tpl) => {
            const active = selectedTpl.id === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className={`group text-left rounded-xl overflow-hidden border transition-all cursor-pointer bg-white ${
                  active
                    ? 'border-[#263B8C] ring-2 ring-[#263B8C]/20 shadow-sm'
                    : 'border-[#E2E8F0] hover:border-[#94A3B8]'
                }`}
              >
                <div className="h-14 w-full overflow-hidden bg-[#F1F5F9]">
                  <img
                    src={tpl.image}
                    alt={tpl.label_en}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-2">
                  <p className={`text-[11px] font-semibold leading-tight truncate ${active ? 'text-[#263B8C]' : 'text-[#334155]'}`}>
                    {lang === 'gu' ? tpl.label_gu : tpl.label_en}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form */}
        <Card className="no-print p-4 sm:p-5 lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input label="Event Title (English)" value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} required />
              <Input label="Event Title (Gujarati, optional)" value={form.title_gu} onChange={(e) => setForm({ ...form, title_gu: e.target.value })} />
              <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Invitation['category'] })}>
                <option value="marriage">Marriage</option>
                <option value="birthday">Birthday</option>
                <option value="baby_shower">Baby Shower (Seemant)</option>
                <option value="housewarming">Gruhpravesh (Housewarming)</option>
                <option value="anniversary">Anniversary</option>
                <option value="engagement">Engagement</option>
                <option value="religious">Religious Ceremony</option>
                <option value="community_gathering">Community Gathering</option>
                <option value="other">Other Family Function</option>
              </Select>
              <Select label="Visibility After Approval" value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value as VisibilityScope })}>
                <option value="public">Public Shareable Link</option>
                <option value="members_only">Verified Members Only</option>
              </Select>
              <Input label="Host Name / Family" value={form.host_name} onChange={(e) => setForm({ ...form, host_name: e.target.value })} required />
              <Input label="Family ID (optional)" value={form.family_code} onChange={(e) => setForm({ ...form, family_code: e.target.value })} />
              <Input label="Event Date" type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} required />
              <Input label="Event Time" type="time" value={form.event_time} onChange={(e) => setForm({ ...form, event_time: e.target.value })} />
              <Input label="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} required />
              <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
              <Input label="Contact Person" value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} required />
              <Input label="Contact Number" value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} required />
            </div>
            <Textarea label="Invitation Message (English)" value={form.description_en} onChange={(e) => setForm({ ...form, description_en: e.target.value })} required />
            <Textarea label="Invitation Message (Gujarati, optional)" value={form.description_gu} onChange={(e) => setForm({ ...form, description_gu: e.target.value })} />
            <div className="flex flex-wrap gap-2.5">
              <Button type="submit" size="md" className="flex-1">
                {lang === 'gu' ? 'મંજૂરી માટે મોકલો' : 'Submit for Committee Approval'}
              </Button>
              <Button type="button" variant="outline" size="md" onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> {lang === 'gu' ? 'કાર્ડ પ્રિન્ટ' : 'Print / PDF Card'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Live Designed Invitation Card Preview + WhatsApp Preview */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          <div
            className="print-card rounded-2xl overflow-hidden border-2 bg-white shadow-sm"
            style={{ borderColor: selectedTpl.borderHex }}
          >
            <div className="relative h-28 overflow-hidden bg-[#F1F5F9]">
              <img src={selectedTpl.image} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/25 to-transparent" />
              <div className="absolute top-2.5 left-3">
                <Badge tone="neutral">{lang === 'gu' ? selectedTpl.label_gu : selectedTpl.label_en}</Badge>
              </div>
            </div>
            <div className="p-4 sm:p-5 text-center space-y-2.5" style={{ backgroundColor: selectedTpl.tintBg }}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: selectedTpl.accentHex }}>
                {lang === 'gu' ? selectedTpl.blessing_gu : selectedTpl.blessing_en}
              </p>
              <h2 className="font-display text-lg font-semibold leading-snug" style={{ color: selectedTpl.accentHex }}>
                {lang === 'gu' && form.title_gu ? form.title_gu : form.title_en}
              </h2>
              <p className="text-xs text-[#475569] leading-relaxed">
                {lang === 'gu' && form.description_gu ? form.description_gu : form.description_en}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-[#334155]">
                <div className="rounded-lg bg-white border border-[#E2E8F0] p-2">
                  <CalendarDays className="h-3.5 w-3.5 mx-auto mb-0.5 text-[#263B8C]" />
                  <span className="font-medium block truncate">{form.event_date ? formatDate(form.event_date, lang) : 'Date'}</span>
                </div>
                <div className="rounded-lg bg-white border border-[#E2E8F0] p-2">
                  <Clock className="h-3.5 w-3.5 mx-auto mb-0.5 text-[#263B8C]" />
                  <span className="font-medium block truncate">{form.event_time || 'Time'}</span>
                </div>
                <div className="rounded-lg bg-white border border-[#E2E8F0] p-2">
                  <MapPin className="h-3.5 w-3.5 mx-auto mb-0.5 text-[#263B8C]" />
                  <span className="font-medium block truncate">{form.city || 'City'}</span>
                </div>
              </div>
              {form.venue && <p className="text-[11px] text-[#475569]"><strong>Venue:</strong> {form.venue}</p>}
              <p className="text-xs font-semibold pt-1" style={{ color: selectedTpl.accentHex }}>
                {form.host_name ? `With regards: ${form.host_name}` : 'With regards: [Family Name]'}
              </p>
            </div>
          </div>

          <Card className="no-print p-4 bg-[#F8FAFC]">
            <h3 className="font-display text-sm font-semibold text-[#263B8C] mb-2">WhatsApp Share Preview</h3>
            <pre className="whitespace-pre-wrap text-[11px] font-sans text-[#475569] bg-white rounded-lg p-3 border border-[#E2E8F0] leading-relaxed">
              {previewText}
            </pre>
          </Card>
        </div>
      </div>
    </div>
  );
}
