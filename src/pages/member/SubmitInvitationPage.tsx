import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { formatInvitationWhatsApp, slugify } from '@/lib/utils';
import type { Invitation, VisibilityScope } from '@/lib/types';
import { Button, Card, Input, SectionHeading, Select, Textarea } from '@/components/ui/Primitives';

export function SubmitInvitationPage() {
  const { submitInvitation, state, lang } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title_en: '',
    title_gu: '',
    category: 'marriage' as Invitation['category'],
    host_name: state.session?.full_name || '',
    family_code: state.session?.family_code || '',
    description_en: '',
    event_date: '',
    event_time: '10:30',
    venue: '',
    city: 'Ahmedabad',
    maps_url: '',
    contact_person: '',
    contact_phone: '',
    visibility: 'members_only' as VisibilityScope,
  });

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
      title: form.title_en || '[Event Name]',
      eventDate: form.event_date || '2027-02-14',
      eventTime: form.event_time,
      venue: `${form.venue || '[Venue]'}, ${form.city}`,
      hostName: form.host_name || '[Family Name]',
      url: `${window.location.origin}/invitations/${slugify(form.title_en || 'event')}`,
    },
    lang
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <SectionHeading
        as="h1"
        align="left"
        eyebrow="Admin Approval Before Circulation"
        title="Submit Digital Invitation"
        subtitle="Approved invitations generate a unique shareable URL, countdown, RSVP form, and WhatsApp message."
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <Card className="p-4 sm:p-5 lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Event Title (English)" value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} required />
            <Input label="Event Title (Gujarati, optional)" value={form.title_gu} onChange={(e) => setForm({ ...form, title_gu: e.target.value })} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Invitation['category'] })}>
                <option value="marriage">Marriage</option>
                <option value="engagement">Engagement</option>
                <option value="birthday">Birthday</option>
                <option value="anniversary">Anniversary</option>
                <option value="religious">Religious Ceremony</option>
                <option value="housewarming">Housewarming</option>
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
            <Textarea label="Invitation Message / Description" value={form.description_en} onChange={(e) => setForm({ ...form, description_en: e.target.value })} required />
            <Button type="submit" size="lg" className="w-full">Submit for Committee Approval</Button>
          </form>
        </Card>
        <Card className="p-5 bg-[#F8FAFC] h-fit">
          <h2 className="font-display text-xl font-semibold text-[#1E3A8A] mb-3">WhatsApp Share Preview</h2>
          <pre className="whitespace-pre-wrap text-xs font-sans text-[#0F172A] bg-white rounded-lg p-3.5 border border-[#E2E8F0] leading-relaxed">
            {previewText}
          </pre>
        </Card>
      </div>
    </div>
  );
}
