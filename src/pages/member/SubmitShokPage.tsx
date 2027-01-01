import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, MapPin, Phone, Printer } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SHOK_TEMPLATES, type ShokTemplate } from '@/lib/templates';
import { formatDate, slugify } from '@/lib/utils';
import type { VisibilityScope } from '@/lib/types';
import { Button, Card, Input, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

export function SubmitShokPage() {
  const { submitShok, lang, notify } = useApp();
  const navigate = useNavigate();
  const [selectedTpl, setSelectedTpl] = useState<ShokTemplate>(SHOK_TEMPLATES[0]);
  const [form, setForm] = useState({
    deceased_name_en: '',
    deceased_name_gu: '',
    father_name: '',
    spouse_name: '',
    family_name: '',
    native_village: '',
    current_residence: '',
    date_of_passing: '',
    besna_date: '',
    besna_time: '',
    besna_venue: '',
    contact_person: '',
    contact_phone: '',
    message_en: SHOK_TEMPLATES[0].message_en,
    message_gu: SHOK_TEMPLATES[0].message_gu,
    visibility: 'members_only' as VisibilityScope,
  });

  const applyTemplate = (tpl: ShokTemplate) => {
    setSelectedTpl(tpl);
    setForm((prev) => ({
      ...prev,
      message_en: tpl.message_en,
      message_gu: tpl.message_gu,
    }));
    notify(
      lang === 'gu'
        ? `"${tpl.label_gu}" ટેમ્પ્લેટ લાગુ થયું.`
        : `Applied "${tpl.label_en}" respectful template.`,
      'info'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitShok({
      slug: `shok-${slugify(form.deceased_name_en)}-${Date.now().toString(36).slice(-4)}`,
      ...form,
    });
    navigate('/shok-sandesh');
  };

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-5">
      <div className="no-print">
        <SectionHeading
          as="h1"
          align="left"
          calm
          eyebrow={lang === 'gu' ? 'તૈયાર શોક સંદેશ ટેમ્પ્લેટ' : 'Readymade Templates · Verification Required'}
          title={lang === 'gu' ? 'શોક સંદેશ મોકલો' : 'Submit Shok Sandesh'}
          subtitle={
            lang === 'gu'
              ? 'વિનમ્ર તૈયાર ટેમ્પ્લેટ પસંદ કરો અને વિગતો ભરો. પ્રકાશન પહેલાં સમિતિ ચકાસણી ફરજિયાત છે.'
              : 'Select a calm, dignified template and fill in verified details. All notices require committee review before publication.'
          }
        />
      </div>

      {/* Minimal Calm Grey Template Picker */}
      <div className="no-print space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6B7280]">
          {lang === 'gu' ? '૧. તૈયાર ટેમ્પ્લેટ પસંદ કરો' : '1. Choose a Respectful Template'}
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SHOK_TEMPLATES.map((tpl) => {
            const active = selectedTpl.id === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className={`text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F3F4F6] border-[#4B5563] text-[#374151]'
                    : 'bg-white border-[#D1D5DB] text-[#6B7280] hover:border-[#6B7280]'
                }`}
              >
                <p className="text-xs font-semibold text-[#374151]">
                  {lang === 'gu' ? tpl.label_gu : tpl.label_en}
                </p>
                <p className="mt-1 text-[11px] line-clamp-2 text-[#6B7280]">
                  {lang === 'gu' ? tpl.heading_gu : tpl.heading_en}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="no-print p-4 sm:p-5 border-[#D1D5DB] lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input label="Deceased Person's Name (EN)" value={form.deceased_name_en} onChange={(e) => setForm({ ...form, deceased_name_en: e.target.value })} required />
              <Input label="Name in Gujarati (optional)" value={form.deceased_name_gu} onChange={(e) => setForm({ ...form, deceased_name_gu: e.target.value })} />
              <Input label="Father's Name" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} />
              <Input label="Spouse's Name" value={form.spouse_name} onChange={(e) => setForm({ ...form, spouse_name: e.target.value })} />
              <Input label="Family Name" value={form.family_name} onChange={(e) => setForm({ ...form, family_name: e.target.value })} required />
              <Input label="Native Village" value={form.native_village} onChange={(e) => setForm({ ...form, native_village: e.target.value })} />
              <Input label="Current Residence" value={form.current_residence} onChange={(e) => setForm({ ...form, current_residence: e.target.value })} />
              <Input label="Date of Passing" type="date" value={form.date_of_passing} onChange={(e) => setForm({ ...form, date_of_passing: e.target.value })} required />
              <Input label="Besna Date" type="date" value={form.besna_date} onChange={(e) => setForm({ ...form, besna_date: e.target.value })} />
              <Input label="Besna Time" placeholder="e.g. 4:00 PM to 5:30 PM" value={form.besna_time} onChange={(e) => setForm({ ...form, besna_time: e.target.value })} />
              <Input label="Contact Person" value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} required />
              <Input label="Contact Phone" value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} required />
            </div>
            <Input label="Besna Venue" value={form.besna_venue} onChange={(e) => setForm({ ...form, besna_venue: e.target.value })} />
            <Select label="Visibility After Verification" value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value as VisibilityScope })}>
              <option value="members_only">Verified Members Only</option>
              <option value="public">Public Shareable Link</option>
            </Select>
            <Textarea label="Condolence Message (English)" value={form.message_en} onChange={(e) => setForm({ ...form, message_en: e.target.value })} required />
            <Textarea label="Condolence Message (Gujarati, optional)" value={form.message_gu} onChange={(e) => setForm({ ...form, message_gu: e.target.value })} />
            <div className="flex flex-wrap gap-2.5">
              <Button type="submit" variant="shok" size="md" className="flex-1">
                {lang === 'gu' ? 'તાકીદની ચકાસણી માટે મોકલો' : 'Submit for Urgent Verification'}
              </Button>
              <Button type="button" variant="outline" size="md" onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> {lang === 'gu' ? 'કાર્ડ પ્રિન્ટ' : 'Print / PDF Notice'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Live Minimal Soft-Grey Condolence Card Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <div className="print-card rounded-2xl bg-white border border-[#D1D5DB] overflow-hidden shadow-sm">
            <div className="h-24 w-full bg-[#F3F4F6] overflow-hidden relative">
              <img src="/images/card-shok-sandesh.webp" alt="" className="h-full w-full object-cover opacity-80 grayscale" />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent" />
            </div>
            <div className="p-5 text-center space-y-2.5">
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#6B7280]">
                {lang === 'gu' ? selectedTpl.heading_gu : selectedTpl.heading_en}
              </p>
              <div className="mx-auto h-px w-16 bg-[#D1D5DB]" />
              <h2 className="font-display text-lg font-semibold text-[#374151]">
                {lang === 'gu' && form.deceased_name_gu ? form.deceased_name_gu : form.deceased_name_en || '[Deceased Name]'}
              </h2>
              <p className="text-xs text-[#6B7280]">
                {form.family_name || '[Family Name]'}
                {form.native_village ? ` · ${form.native_village}` : ''}
              </p>
              <div className="rounded-lg bg-[#F3F4F6] border border-[#E5E7EB] p-3 text-xs text-[#4B5563] leading-relaxed whitespace-pre-line">
                {lang === 'gu' && form.message_gu ? form.message_gu : form.message_en}
              </div>
              {(form.besna_date || form.besna_venue) && (
                <div className="text-[11px] text-[#4B5563] space-y-1 pt-2 border-t border-[#E5E7EB] text-left">
                  {form.besna_date && (
                    <p className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-[#6B7280]" />
                      {formatDate(form.besna_date, lang)} {form.besna_time && `· ${form.besna_time}`}
                    </p>
                  )}
                  {form.besna_venue && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#6B7280]" /> {form.besna_venue}
                    </p>
                  )}
                  {form.contact_phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#6B7280]" /> {form.contact_person}: {form.contact_phone}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
