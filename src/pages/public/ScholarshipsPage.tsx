import React, { useState } from 'react';
import { GraduationCap, ExternalLink, Lock, FileText } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SCHOLARSHIP_CATALOG } from '@/lib/verifiedData';
import type { ScholarshipItem } from '@/lib/types';
import { Badge, Button, Card, Input, Modal, SectionHeading, Textarea } from '@/components/ui/Primitives';

export function ScholarshipsPage() {
  const { lang, state, submitScholarshipApp, notify } = useApp();
  const [applying, setApplying] = useState<ScholarshipItem | null>(null);
  const [form, setForm] = useState({
    applicant_name: state.session?.full_name || '',
    academic_year: '2026-27',
    institution_name: '',
    course_name: '',
    percentage_or_cgpa: '',
    statement: '',
    attachment_name: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applying || !state.session) {
      notify('Please sign in to submit an online scholarship application.', 'info');
      return;
    }
    submitScholarshipApp({
      scholarship_id: applying.id,
      scholarship_title: applying.title_en,
      applicant_name: form.applicant_name,
      academic_year: form.academic_year,
      institution_name: form.institution_name,
      course_name: form.course_name,
      percentage_or_cgpa: form.percentage_or_cgpa,
      statement: form.statement,
      attachment_name: form.attachment_name || undefined,
      submitted_by_user_id: state.session.user_id,
    });
    setApplying(null);
    setForm({ ...form, institution_name: '', course_name: '', percentage_or_cgpa: '', statement: '', attachment_name: '' });
  };

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
        <div>
          <Badge tone="gold">Jain Kelvani Mandal & Affiliated Funds</Badge>
          <h1 className="mt-2 font-display text-xl sm:text-2xl lg:text-[28px] font-semibold text-[#263B8C]">
            {lang === 'gu' ? 'શિક્ષણ અને શિષ્યવૃત્તિ સહાય' : 'Education & Scholarships'}
          </h1>
          <p className="mt-2.5 text-sm sm:text-[15px] text-[#334155] leading-relaxed">
            Supporting meritorious and deserving students of Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj through
            scholarships, Shield Puraskar awards, girls' education funds, and referenced external/government schemes.
          </p>
          <p className="mt-2 text-xs sm:text-sm text-[#92400E] flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 shrink-0" /> Financial and marksheet documents are restricted exclusively to authorized trustees.
          </p>
        </div>
        <div className="rounded-xl overflow-hidden border border-[#E2E8F0] shadow-sm">
          <img src="/images/education-heritage.webp" alt="Warm scholarly library representing Jain education" loading="lazy" decoding="async" className="w-full h-44 sm:h-52 object-cover" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SCHOLARSHIP_CATALOG.map((sch) => (
          <Card key={sch.id} className="p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <Badge tone={sch.provider_type === 'government' ? 'neutral' : 'burgundy'} className="capitalize">
                  {sch.provider_type.replace('_', ' ')}
                </Badge>
                <GraduationCap className="h-4 w-4 text-[#92400E]" />
              </div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-[#334155]">
                {lang === 'gu' ? sch.title_gu : sch.title_en}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#334155] leading-relaxed">
                {lang === 'gu' ? sch.eligibility_gu : sch.eligibility_en}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap gap-2">
              {sch.accepts_online_application ? (
                <Button size="sm" onClick={() => setApplying(sch)}>
                  <FileText className="h-4 w-4" /> Apply Online
                </Button>
              ) : (
                <a href={sch.external_url} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="outline">
                    <ExternalLink className="h-4 w-4" /> Official Portal
                  </Button>
                </a>
              )}
            </div>
          </Card>
        ))}
      </div>

      {state.applications.length > 0 && state.session && (
        <section>
          <SectionHeading align="left" title="My Submitted Applications" />
          <div className="space-y-3">
            {state.applications
              .filter((a) => a.submitted_by_user_id === state.session?.user_id || ['super_admin', 'main_admin'].includes(state.session?.role || ''))
              .map((a) => (
                <Card key={a.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-[#334155]">{a.scholarship_title}</p>
                    <p className="text-xs text-[#475569]">{a.applicant_name} · {a.course_name} · {a.academic_year}</p>
                  </div>
                  <Badge tone={a.status === 'approved' ? 'green' : a.status === 'rejected' ? 'red' : 'amber'} className="capitalize">
                    {a.status.replace('_', ' ')}
                  </Badge>
                </Card>
              ))}
          </div>
        </section>
      )}

      <Modal open={!!applying} onClose={() => setApplying(null)} title={applying ? applying.title_en : ''}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Student Full Name" value={form.applicant_name} onChange={(e) => setForm({ ...form, applicant_name: e.target.value })} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Academic Year" value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} required />
            <Input label="Percentage / CGPA" value={form.percentage_or_cgpa} onChange={(e) => setForm({ ...form, percentage_or_cgpa: e.target.value })} required />
          </div>
          <Input label="School / College / University" value={form.institution_name} onChange={(e) => setForm({ ...form, institution_name: e.target.value })} required />
          <Input label="Course / Standard" value={form.course_name} onChange={(e) => setForm({ ...form, course_name: e.target.value })} required />
          <Textarea label="Statement / Assistance Summary" value={form.statement} onChange={(e) => setForm({ ...form, statement: e.target.value })} required />
          <Input
            label="Supporting Marksheet / Fee Receipt (PDF/Image)"
            type="file"
            accept=".pdf,image/*"
            onChange={(e) => setForm({ ...form, attachment_name: e.target.files?.[0]?.name || '' })}
          />
          <p className="text-xs text-[#475569]">
            Note: In live Supabase mode, files upload directly to the private encrypted <code>application-docs</code> bucket accessible only to you and authorized Scholarship Trustees.
          </p>
          <Button type="submit" className="w-full">Submit Confidential Application</Button>
        </form>
      </Modal>
    </div>
  );
}
