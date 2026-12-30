import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { HISTORICAL_2022_SUMMARY, OFFICIAL_ZONES, ORG_CONTACT } from '@/lib/verifiedData';
import { Button, SectionHeading } from '@/components/ui/Primitives';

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
          <div className="mt-3 pt-3 border-t border-[#1C1614]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-[#433A34] px-1">
            <span>
              {lang === 'gu' ? `રજી. ઓફિસ: ${ORG_CONTACT.reg_office_gu}` : `Reg. Office: ${ORG_CONTACT.reg_office_en}`}
            </span>
            <span className="text-[#7A5820] font-semibold">
              {lang === 'gu' ? `રજી. નં.: ${ORG_CONTACT.reg_no_gu}` : `Reg. No.: ${ORG_CONTACT.reg_no_en}`}
            </span>
          </div>
        </div>
      </div>

      {/* Editorial Top Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#7A5820]">
            {lang === 'gu' ? ORG_CONTACT.motto_gu : ORG_CONTACT.motto_en}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1614] leading-[1.1] tracking-[-0.02em]">
            {lang === 'gu' ? 'આપણો વારસો, આપણી એકતા' : 'Our Samaj Heritage & Mission'}
          </h1>
          <p className="text-base text-[#433A34] leading-[1.72]">
            {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en} serves the 42 Dasha Hummad
            Digambar Jain community across Gujarat, Maharashtra, and global cities — uniting families, supporting
            education, preserving genealogy, and fostering community welfare.
          </p>
          <p className="text-base text-[#433A34] leading-[1.72]">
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
              className="w-full aspect-[16/10] object-cover rounded-2xl bg-[#F7F3EC]"
            />
            <figcaption className="mt-2.5 text-xs font-mono text-[#433A34]">
              Reg. Office: Chaitanyadham, NH-48, Dhanap, Gandhinagar · 10 Official Zones
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Four Pillars — Open Ruled Columns */}
      <div className="border-t border-[#E2DBD0] pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { num: '01', title: lang === 'gu' ? 'પરિવાર જોડાણ' : 'Family Unity', desc: 'Verified E-Vastipatrak & multi-generational family trees connecting generations.' },
          { num: '02', title: lang === 'gu' ? 'શિક્ષણ સહાય' : 'Education First', desc: 'Scholarships, Shield Puraskar, hostels, and student guidance resources.' },
          { num: '03', title: lang === 'gu' ? 'સામાજિક સેવા' : 'Community Welfare', desc: 'Medical assistance, Kutumb Suraksha, Jivan Surbhi, and emergency solidarity.' },
          { num: '04', title: lang === 'gu' ? 'ગોપનીયતા અને વિશ્વાસ' : 'Privacy & Trust', desc: 'Role-based security, hidden phone defaults, and committee verification.' },
        ].map((p) => (
          <div key={p.num} className="space-y-2.5">
            <span className="text-xs font-mono text-[#7A5820]">{p.num}</span>
            <h2 className="font-display text-2xl font-medium text-[#1C1614]">{p.title}</h2>
            <p className="text-sm text-[#433A34] leading-relaxed">{p.desc}</p>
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
        <div className="overflow-x-auto border-t border-[#E2DBD0]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1C1614]/20 text-xs font-mono uppercase tracking-[0.1em] text-[#433A34]">
                <th className="py-3 pr-4 w-12">#</th>
                <th className="py-3 pr-4">Zone</th>
                <th className="py-3 pr-4 text-right">Families (2022 Book)</th>
                <th className="py-3 text-right">Members (2022 Book)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DBD0]">
              {OFFICIAL_ZONES.map((z, i) => (
                <tr key={z.slug} className="hover:bg-[#F7F3EC]/50 transition-colors">
                  <td className="py-3.5 pr-4 text-xs font-mono text-[#7A5820]">{String(i + 1).padStart(2, '0')}</td>
                  <td className="py-3.5 pr-4 font-medium text-[#1C1614]">
                    {lang === 'gu' ? z.name_gu : z.name_en}
                    {lang === 'en' && <span className="hidden sm:inline ml-2 text-xs text-[#5E534C]">{z.name_gu}</span>}
                  </td>
                  <td className="py-3.5 pr-3 text-right font-mono text-sm text-[#1C1614] whitespace-nowrap">{z.historical_2022_families}</td>
                  <td className="py-3.5 text-right font-mono text-sm text-[#5E534C] whitespace-nowrap">{z.historical_2022_members}</td>
                </tr>
              ))}
              <tr className="bg-[#F7F3EC] font-semibold">
                <td className="py-3.5 pr-4" />
                <td className="py-3.5 pr-4 text-[#1C1614]">Total (Aug 2022 Printed Supplement)</td>
                <td className="py-3.5 pr-4 text-right font-mono text-sm text-[#1C1614]">{HISTORICAL_2022_SUMMARY.total_families.toLocaleString()}</td>
                <td className="py-3.5 text-right font-mono text-sm text-[#1C1614]">{HISTORICAL_2022_SUMMARY.total_members.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
