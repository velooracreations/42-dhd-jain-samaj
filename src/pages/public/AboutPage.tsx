import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  CHAITANYADHAM_CAMPUS,
  GUJARAT_DIGAMBAR_TIRTHS,
  HISTORICAL_2022_SUMMARY,
  OFFICIAL_ZONES,
  ORG_CONTACT,
} from '@/lib/verifiedData';
import { Button, Card, SectionHeading } from '@/components/ui/Primitives';

export function AboutPage() {
  const { lang } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-16 lg:space-y-20">
      {/* Official Trust Letterhead Showcase */}
      <div className="bezel-outer">
        <div className="bezel-inner p-3 sm:p-5 bg-white">
          <img
            src="/images/trust-letterhead.jpg"
            alt="Official letterhead of Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj Trust, Chaitanyadham, Dhanap"
            className="w-full h-auto rounded-xl object-contain"
            loading="eager"
            decoding="async"
          />
          <div className="mt-3 pt-3 border-t border-[#0F172A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-[#334155] px-1">
            <span>
              {lang === 'gu' ? `રજી. ઓફિસ: ${ORG_CONTACT.reg_office_gu}` : `Reg. Office: ${ORG_CONTACT.reg_office_en}`}
            </span>
            <span className="text-[#92400E] font-semibold">
              {lang === 'gu' ? `રજી. નં.: ${ORG_CONTACT.reg_no_gu}` : `Reg. No.: ${ORG_CONTACT.reg_no_en}`}
            </span>
          </div>
        </div>
      </div>

      {/* Editorial Top Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#92400E]">
            {lang === 'gu' ? ORG_CONTACT.motto_gu : ORG_CONTACT.motto_en}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#0F172A] leading-[1.1] tracking-[-0.02em]">
            {lang === 'gu' ? 'આપણો વારસો, આપણી એકતા' : 'Our Samaj Heritage & Mission'}
          </h1>
          <p className="text-base text-[#334155] leading-[1.72]">
            {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en} serves the 42 Dasha Hummad
            Digambar Jain community across Gujarat, Maharashtra, and global cities — uniting families, supporting
            education, preserving genealogy, and fostering community welfare.
          </p>
          <p className="text-base text-[#334155] leading-[1.72]">
            Built around Ahimsa, Seva, Trust, and Transparency, every member record, invitation, condolence notice, and
            matrimonial profile is governed by committee verification and DPDP privacy standards.
          </p>
          <div className="pt-3 flex flex-wrap gap-3">
            <Link to="/organization"><Button>View Affiliated Trusts <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link to="/register"><Button variant="outline">Register for Verification</Button></Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <figure>
            <img
              src="/images/community-gathering.webp"
              alt="Sunlit Jain community heritage hall"
              loading="lazy"
              decoding="async"
              className="w-full aspect-[16/10] object-cover rounded-2xl bg-[#F8FAFC]"
            />
            <figcaption className="mt-2.5 text-xs font-mono text-[#334155]">
              Reg. Office: Chaitanyadham, NH-48, Dhanap, Gandhinagar · 10 Official Zones
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Four Pillars — Open Ruled Columns */}
      <div className="border-t border-[#E2E8F0] pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { num: '01', title: lang === 'gu' ? 'પરિવાર જોડાણ' : 'Family Unity', desc: 'Verified E-Vastipatrak & multi-generational family trees connecting generations.' },
          { num: '02', title: lang === 'gu' ? 'શિક્ષણ સહાય' : 'Education First', desc: 'Scholarships, Shield Puraskar, hostels, and student guidance resources.' },
          { num: '03', title: lang === 'gu' ? 'સામાજિક સેવા' : 'Community Welfare', desc: 'Medical assistance, Kutumb Suraksha, Jivan Surbhi, and emergency solidarity.' },
          { num: '04', title: lang === 'gu' ? 'ગોપનીયતા અને વિશ્વાસ' : 'Privacy & Trust', desc: 'Role-based security, hidden phone defaults, and committee verification.' },
        ].map((p) => (
          <div key={p.num} className="space-y-2.5">
            <span className="text-xs font-mono text-[#92400E]">{p.num}</span>
            <h2 className="font-display text-2xl font-medium text-[#0F172A]">{p.title}</h2>
            <p className="text-sm text-[#334155] leading-relaxed">{p.desc}</p>
          </div>
        ))}
      </div>

      {/* 10 Official Zones Ledger */}
      <section>
        <SectionHeading
          eyebrow={lang === 'gu' ? 'ઐતિહાસિક સંદર્ભ' : 'Historical Reference · 2022 Edition'}
          title={lang === 'gu' ? '૧૦ સત્તાવાર સમાજ ઝોન' : '10 Official Community Zones'}
          subtitle={`${lang === 'gu' ? HISTORICAL_2022_SUMMARY.edition_gu : HISTORICAL_2022_SUMMARY.edition_en} — printed reference totals only (live portal counts update automatically from Supabase).`}
        />
        <div className="overflow-x-auto border-t border-[#E2E8F0]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#0F172A]/20 text-xs font-mono uppercase tracking-[0.1em] text-[#334155]">
                <th className="py-3 pr-4 w-12">#</th>
                <th className="py-3 pr-4">Zone</th>
                <th className="py-3 pr-4 text-right">Families (2022 Book)</th>
                <th className="py-3 text-right">Members (2022 Book)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {OFFICIAL_ZONES.map((z, i) => (
                <tr key={z.slug} className="hover:bg-[#F8FAFC]/50 transition-colors">
                  <td className="py-3.5 pr-4 text-xs font-mono text-[#92400E]">{String(i + 1).padStart(2, '0')}</td>
                  <td className="py-3.5 pr-4 font-medium text-[#0F172A]">
                    {lang === 'gu' ? z.name_gu : z.name_en}
                    {lang === 'en' && <span className="hidden sm:inline ml-2 text-xs text-[#475569]">{z.name_gu}</span>}
                  </td>
                  <td className="py-3.5 pr-3 text-right font-mono text-sm text-[#0F172A] whitespace-nowrap">{z.historical_2022_families}</td>
                  <td className="py-3.5 text-right font-mono text-sm text-[#475569] whitespace-nowrap">{z.historical_2022_members}</td>
                </tr>
              ))}
              <tr className="bg-[#F8FAFC] font-semibold">
                <td className="py-3.5 pr-4" />
                <td className="py-3.5 pr-4 text-[#0F172A]">Total (Aug 2022 Printed Supplement)</td>
                <td className="py-3.5 pr-4 text-right font-mono text-sm text-[#0F172A]">{HISTORICAL_2022_SUMMARY.total_families.toLocaleString()}</td>
                <td className="py-3.5 text-right font-mono text-sm text-[#0F172A]">{HISTORICAL_2022_SUMMARY.total_members.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Community Heritage & Meaning Overview */}
      <section className="space-y-8">
        <SectionHeading
          eyebrow={lang === 'gu' ? 'પરંપરા અને ઇતિહાસ' : 'Heritage Overview'}
          title={lang === 'gu' ? 'બેતાલીસ દશા હુમ્મડ ચોખલા પંચ અને મુમુક્ષુ સમાજ' : 'Origin & Meaning of Our Samaj'}
          subtitle={
            lang === 'gu'
              ? 'જાહેર સામુદાયિક સ્ત્રોતો આધારિત પરિચય — સમિતિ ઇતિહાસકારો દ્વારા Admin CMS થી સુધારા/ઉમેરા થઈ શકે છે.'
              : 'Publicly documented community background — committee historians may refine exact dates and village records via Admin CMS.'
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 space-y-2.5">
            <h3 className="font-display text-xl font-semibold text-[#1E3A8A]">
              {lang === 'gu' ? 'હુમ્મડ જૈન મૂળ' : 'Hummad Jain Roots'}
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed">
              {lang === 'gu'
                ? 'પરંપરાગત ગ્રંથો મુજબ હુમ્મડ જૈન સમાજનાં મૂળ ખેડબ્રહ્મા (ગુજરાત–રાજસ્થાન સરહદ) અને દિગંબર જૈન નંદી સંઘ પરંપરા સાથે જોડાયેલા છે.'
                : 'Traditional community chronicles trace Hummad Jain roots to Khedbrahma (Gujarat–Rajasthan border) and the Digambar Jain Nandi Sangh lineage.'}
            </p>
          </Card>
          <Card className="p-6 space-y-2.5">
            <h3 className="font-display text-xl font-semibold text-[#1E3A8A]">
              {lang === 'gu' ? 'બેતાલીસ (૪૨) ચોખલા પંચ' : 'Betalis (42) Chokhala Panch'}
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed">
              {lang === 'gu'
                ? 'ઐતિહાસિક રીતે "ચોખલા" એટલે ગામો/વિસ્તારોનો સામાજિક સમૂહ — જે ગુજરાત, મુંબઈ અને દક્ષિણ રાજસ્થાનમાં સામાજિક એકતા, રીતિરિવાજો અને કલ્યાણ સંભાળે છે.'
                : 'Historically, a "Chokhala" denotes a federation of villages and regional chapters coordinating social governance, welfare, and family unity across Gujarat, Mumbai, and border Rajasthan.'}
            </p>
          </Card>
          <Card className="p-6 space-y-2.5">
            <h3 className="font-display text-xl font-semibold text-[#1E3A8A]">
              {lang === 'gu' ? 'મુમુક્ષુ સમાજ' : 'Mumukshu Samaj'}
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed">
              {lang === 'gu'
                ? '"મુમુક્ષુ" એટલે મોક્ષ પ્રત્યેની સત્ય ભાવના — આધ્યાત્મિક ઉન્નતિ, સ્વાધ્યાય, અહિંસા અને સેવાભાવને કેન્દ્રમાં રાખતું સામુદાયિક ધ્યેય.'
                : '"Mumukshu" signifies devotion to spiritual liberation — emphasizing scriptural Swadhyay, Ahimsa, simple living, and selfless community service.'}
            </p>
          </Card>
        </div>
      </section>

      {/* Chaitanyadham Dhanap Campus Facilities */}
      <section className="space-y-8">
        <SectionHeading
          eyebrow={lang === 'gu' ? 'તીર્થધામ અને સંકુલ' : 'Teerth-Dham & Registered Campus'}
          title={lang === 'gu' ? CHAITANYADHAM_CAMPUS.name_gu : CHAITANYADHAM_CAMPUS.name_en}
          subtitle={lang === 'gu' ? CHAITANYADHAM_CAMPUS.address_gu : CHAITANYADHAM_CAMPUS.address_en}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CHAITANYADHAM_CAMPUS.facilities.map((f) => (
            <Card key={f.title_en} className="p-6 space-y-2">
              <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                {lang === 'gu' ? f.title_gu : f.title_en}
              </h3>
              <p className="text-sm text-[#334155] leading-relaxed">
                {lang === 'gu' ? f.desc_gu : f.desc_en}
              </p>
            </Card>
          ))}
        </div>

        <Card className="p-6 bg-[#F1F5F9] border-[#CBD5E1] flex flex-col md:flex-row md:items-center justify-between gap-5 text-sm text-[#0F172A]">
          <div className="space-y-1.5">
            <p className="font-semibold text-[#1E3A8A]">
              {lang === 'gu' ? 'ચૈતન્યધામ સંકુલ કાર્યાલય (ધર્મશાળા/ભોજનાલય સંપર્ક)' : 'Chaitanyadham Campus Office (Stay & Bhojnalay Inquiries)'}
            </p>
            <p className="flex items-start gap-2 text-[#334155]">
              <Clock className="h-4 w-4 mt-0.5 shrink-0 text-[#92400E]" />
              <span>{lang === 'gu' ? CHAITANYADHAM_CAMPUS.timings_gu : CHAITANYADHAM_CAMPUS.timings_en}</span>
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0 font-medium">
            <a href="tel:+919409274139" className="inline-flex items-center gap-1.5 text-[#1E3A8A] hover:underline whitespace-nowrap">
              <Phone className="h-4 w-4" /> {CHAITANYADHAM_CAMPUS.office_phone}
            </a>
            <a href="mailto:chaitanyadham@gmail.com" className="inline-flex items-center gap-1.5 text-[#1E3A8A] hover:underline whitespace-nowrap">
              <Mail className="h-4 w-4" /> {CHAITANYADHAM_CAMPUS.office_email}
            </a>
          </div>
        </Card>
      </section>

      {/* Gujarat Digambar Jain Tirths & Dharamshalas Reference */}
      <section className="space-y-6">
        <SectionHeading
          eyebrow={lang === 'gu' ? 'યાત્રા અને ધર્મશાળા માર્ગદર્શિકા' : 'Pilgrim Reference'}
          title={lang === 'gu' ? 'ગુજરાતના પ્રમુખ દિગંબર જૈન તીર્થો અને ધર્મશાળાઓ' : 'Key Gujarat Digambar Jain Tirths & Stays'}
          subtitle={
            lang === 'gu'
              ? 'યાત્રાળુઓ માટે ઉપયોગી મુખ્ય સ્થળો. રહેવા/ભોજન માટે મુલાકાત પહેલાં સ્થાનિક ટ્રસ્ટ કાર્યાલયનો સંપર્ક કરવો.'
              : 'Helpful pilgrimage reference across Gujarat. Please verify accommodation and meal timings with local trust offices before travel.'
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {GUJARAT_DIGAMBAR_TIRTHS.map((tr) => (
            <Card key={tr.name_en} className="p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  {lang === 'gu' ? tr.name_gu : tr.name_en}
                </h3>
                <MapPin className="h-4 w-4 shrink-0 text-[#92400E] mt-1" />
              </div>
              <p className="text-xs font-mono text-[#92400E]">{tr.region_en}</p>
              <p className="text-sm text-[#334155] leading-relaxed">
                {lang === 'gu' ? tr.note_gu : tr.note_en}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
