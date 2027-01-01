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
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-7">
      {/* Editorial Top Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        <div className="lg:col-span-6 space-y-3.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#92400E]">
            {lang === 'gu' ? ORG_CONTACT.motto_gu : ORG_CONTACT.motto_en}
          </p>
          <h1 className="font-display text-xl sm:text-2xl lg:text-[28px] font-semibold text-[#334155] leading-[1.18] tracking-[-0.02em]">
            {lang === 'gu' ? 'આપણો વારસો, આપણી એકતા' : 'Our Samaj Heritage & Mission'}
          </h1>
          <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
            {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en} serves the 42 Dasha Hummad
            Digambar Jain community across Gujarat, Maharashtra, and global cities — uniting families, supporting
            education, preserving genealogy, and fostering community welfare.
          </p>
          <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
            Built around Ahimsa, Seva, Trust, and Transparency, every member record, invitation, condolence notice, and
            matrimonial profile is governed by committee verification and DPDP privacy standards.
          </p>
          <div className="pt-1.5 flex flex-wrap gap-2.5">
            <Link to="/organization"><Button>View Affiliated Trusts <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link to="/register"><Button variant="outline">Register for Verification</Button></Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <figure>
            <img
              src="/images/marble-pillars-hd.webp"
              alt="Intricately carved warm ivory marble pillars of a Jain temple"
              loading="lazy"
              decoding="async"
              className="w-full h-48 sm:h-60 lg:h-64 object-cover rounded-xl bg-[#F8FAFC]"
            />
            <figcaption className="mt-2 text-[11px] font-mono text-[#334155]">
              {lang === 'gu'
                ? 'પ્રતિનિધિ જૈન આરસ સ્થાપત્ય (રણકપુર) · ફોટો: Banerjeedebasis (CC BY-SA 4.0)'
                : 'Representative Jain marble architecture (Ranakpur) · Photo: Banerjeedebasis, Wikimedia Commons (CC BY-SA 4.0)'}
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Four Pillars — Open Ruled Columns */}
      <div className="border-t border-[#E2E8F0] pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { num: '01', title: lang === 'gu' ? 'પરિવાર જોડાણ' : 'Family Unity', desc: 'Verified E-Vastipatrak & multi-generational family trees connecting generations.' },
          { num: '02', title: lang === 'gu' ? 'શિક્ષણ સહાય' : 'Education First', desc: 'Scholarships, Shield Puraskar, hostels, and student guidance resources.' },
          { num: '03', title: lang === 'gu' ? 'સામાજિક સેવા' : 'Community Welfare', desc: 'Medical assistance, Kutumb Suraksha, Jivan Surbhi, and emergency solidarity.' },
          { num: '04', title: lang === 'gu' ? 'ગોપનીયતા અને વિશ્વાસ' : 'Privacy & Trust', desc: 'Role-based security, hidden phone defaults, and committee verification.' },
        ].map((p) => (
          <div key={p.num} className="space-y-2.5">
            <span className="text-xs font-mono text-[#92400E]">{p.num}</span>
            <h2 className="font-display text-lg font-semibold text-[#334155]">{p.title}</h2>
            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">{p.desc}</p>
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
              <tr className="border-b border-[#CBD5E1]/20 text-xs font-mono uppercase tracking-[0.1em] text-[#334155]">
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
                  <td className="py-3.5 pr-4 font-medium text-[#334155]">
                    {lang === 'gu' ? z.name_gu : z.name_en}
                  </td>
                  <td className="py-3.5 pr-3 text-right font-mono text-sm text-[#334155] whitespace-nowrap">{z.historical_2022_families}</td>
                  <td className="py-3.5 text-right font-mono text-sm text-[#475569] whitespace-nowrap">{z.historical_2022_members}</td>
                </tr>
              ))}
              <tr className="bg-[#F8FAFC] font-semibold">
                <td className="py-3.5 pr-4" />
                <td className="py-3.5 pr-4 text-[#334155]">Total (Aug 2022 Printed Supplement)</td>
                <td className="py-3.5 pr-4 text-right font-mono text-sm text-[#334155]">{HISTORICAL_2022_SUMMARY.total_families.toLocaleString()}</td>
                <td className="py-3.5 text-right font-mono text-sm text-[#334155]">{HISTORICAL_2022_SUMMARY.total_members.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Community Heritage & Meaning Overview */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow={lang === 'gu' ? 'પરંપરા અને ઇતિહાસ' : 'Heritage Overview'}
          title={lang === 'gu' ? 'બેતાલીસ દશા હુમ્મડ ચોખલા પંચ અને મુમુક્ષુ સમાજ' : 'Origin & Meaning of Our Samaj'}
          subtitle={
            lang === 'gu'
              ? 'જાહેર સામુદાયિક સ્ત્રોતો આધારિત પરિચય — સમિતિ ઇતિહાસકારો દ્વારા Admin CMS થી સુધારા/ઉમેરા થઈ શકે છે.'
              : 'Publicly documented community background — committee historians may refine exact dates and village records via Admin CMS.'
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 sm:p-5 space-y-2">
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#263B8C]">
              {lang === 'gu' ? 'હુમ્મડ જૈન મૂળ' : 'Hummad Jain Roots'}
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed">
              {lang === 'gu'
                ? 'પરંપરાગત ગ્રંથો મુજબ હુમ્મડ જૈન સમાજનાં મૂળ ખેડબ્રહ્મા (ગુજરાત–રાજસ્થાન સરહદ) અને દિગંબર જૈન નંદી સંઘ પરંપરા સાથે જોડાયેલા છે.'
                : 'Traditional community chronicles trace Hummad Jain roots to Khedbrahma (Gujarat–Rajasthan border) and the Digambar Jain Nandi Sangh lineage.'}
            </p>
          </Card>
          <Card className="p-4 sm:p-5 space-y-2">
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#263B8C]">
              {lang === 'gu' ? 'બેતાલીસ (૪૨) ચોખલા પંચ' : 'Betalis (42) Chokhala Panch'}
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed">
              {lang === 'gu'
                ? 'ઐતિહાસિક રીતે "ચોખલા" એટલે ગામો/વિસ્તારોનો સામાજિક સમૂહ — જે ગુજરાત, મુંબઈ અને દક્ષિણ રાજસ્થાનમાં સામાજિક એકતા, રીતિરિવાજો અને કલ્યાણ સંભાળે છે.'
                : 'Historically, a "Chokhala" denotes a federation of villages and regional chapters coordinating social governance, welfare, and family unity across Gujarat, Mumbai, and border Rajasthan.'}
            </p>
          </Card>
          <Card className="p-4 sm:p-5 space-y-2">
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#263B8C]">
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
      <section className="space-y-4">
        <SectionHeading
          eyebrow={lang === 'gu' ? 'તીર્થધામ અને સંકુલ' : 'Teerth-Dham & Registered Campus'}
          title={lang === 'gu' ? CHAITANYADHAM_CAMPUS.name_gu : CHAITANYADHAM_CAMPUS.name_en}
          subtitle={lang === 'gu' ? CHAITANYADHAM_CAMPUS.address_gu : CHAITANYADHAM_CAMPUS.address_en}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CHAITANYADHAM_CAMPUS.facilities.map((f) => (
            <Card key={f.title_en} className="p-4 sm:p-5 space-y-1.5">
              <h3 className="font-display text-base font-semibold text-[#334155]">
                {lang === 'gu' ? f.title_gu : f.title_en}
              </h3>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {lang === 'gu' ? f.desc_gu : f.desc_en}
              </p>
            </Card>
          ))}
        </div>

        <Card className="p-4 sm:p-5 bg-[#F1F5F9] border-[#CBD5E1] flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs sm:text-sm text-[#334155]">
          <div className="space-y-1.5">
            <p className="font-semibold text-[#263B8C]">
              {lang === 'gu' ? 'ચૈતન્યધામ સંકુલ કાર્યાલય (ધર્મશાળા/ભોજનાલય સંપર્ક)' : 'Chaitanyadham Campus Office (Stay & Bhojnalay Inquiries)'}
            </p>
            <p className="flex items-start gap-2 text-[#334155]">
              <Clock className="h-4 w-4 mt-0.5 shrink-0 text-[#92400E]" />
              <span>{lang === 'gu' ? CHAITANYADHAM_CAMPUS.timings_gu : CHAITANYADHAM_CAMPUS.timings_en}</span>
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0 font-medium">
            <a href="tel:+919409274139" className="inline-flex items-center gap-1.5 text-[#263B8C] hover:underline whitespace-nowrap">
              <Phone className="h-4 w-4" /> {CHAITANYADHAM_CAMPUS.office_phone}
            </a>
            <a href="mailto:chaitanyadham@gmail.com" className="inline-flex items-center gap-1.5 text-[#263B8C] hover:underline whitespace-nowrap">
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GUJARAT_DIGAMBAR_TIRTHS.map((tr) => (
            <Card key={tr.name_en} className="p-4 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#334155]">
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
