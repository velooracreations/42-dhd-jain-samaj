import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { slugify } from '@/lib/utils';
import type { VisibilityScope } from '@/lib/types';
import { Button, Card, Input, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

export function SubmitShokPage() {
  const { submitShok } = useApp();
  const navigate = useNavigate();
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
    message_en: '',
    visibility: 'members_only' as VisibilityScope,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitShok({
      slug: `shok-${slugify(form.deceased_name_en)}-${Date.now().toString(36).slice(-4)}`,
      ...form,
    });
    navigate('/shok-sandesh');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <SectionHeading
        as="h1"
        align="left"
        calm
        eyebrow="Verification Required"
        title="Submit Shok Sandesh | શોક સંદેશ"
        subtitle="All death announcements are verified by an authorized administrator before publication."
      />
      <Card className="p-7 border-[#CFCBC4]">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <Textarea label="Condolence Message" value={form.message_en} onChange={(e) => setForm({ ...form, message_en: e.target.value })} required />
          <Button type="submit" variant="shok" size="lg" className="w-full">Submit for Urgent Admin Verification</Button>
        </form>
      </Card>
    </div>
  );
}
