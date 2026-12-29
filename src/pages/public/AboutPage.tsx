import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { HISTORICAL_2022_SUMMARY, OFFICIAL_ZONES, ORG_CONTACT } from '@/lib/verifiedData';
import { Button, SectionHeading } from '@/components/ui/Primitives';

export function AboutPage() {
  const { lang } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-20">
      {/* Editorial Top Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#825D1F]">
            {ORG_CONTACT.motto_en}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#5C2218] leading-[1.1] tracking-[-0.02em]">
            {lang === 'gu' ? 'આપણો વારસો, આપણી એકતા' : 'Our Samaj Heritage & Mission'}
          </h1>
          <p className="text-base text-[#5A504B] leading-[1.72]">
            {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en} serves the 42 Dasha Hummad
            Digambar Jain community across Gujarat, Maharashtra, and global cities — uniting families, supporting
            education, preserving genealogy, and fostering community welfare.
          </p>
          <p className="text-base text-[#5A504B] leading-[1.72]">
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
              className="w-full aspect-[16/10] object-cover bg-[#F8F5F0]"
            />
            <figcaption className="mt-2.5 text-xs font-mono text-[#5A504B]">
              Headquarters: Ahmedabad, Gujarat · 10 Official Community Zones
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Four Pillars — Open Ruled Columns */}
      <div className="border-t border-[#E6DED4] pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { num: '01', title: lang === 'gu' ? 'પરિવાર જોડાણ' : 'Family Unity', desc: 'Verified E-Vastipatrak & multi-generational family trees connecting generations.' },
          { num: '02', title: lang === 'gu' ? 'શિક્ષણ સહાય' : 'Education First', desc: 'Scholarships, Shield Puraskar, hostels, and student guidance resources.' },
          { num: '03', title: lang === 'gu' ? 'સામાજિક સેવા' : 'Community Welfare', desc: 'Medical assistance, Kutumb Suraksha, Jivan Surbhi, and emergency solidarity.' },
          { num: '04', title: lang === 'gu' ? 'ગોપનીયતા અને વિશ્વાસ' : 'Privacy & Trust', desc: 'Role-based security, hidden phone defaults, and committee verification.' },
        ].map((p) => (
          <div key={p.num} className="space-y-2.5">
            <span className="text-xs font-mono text-[#825D1F]">{p.num}</span>
            <h2 className="font-display text-2xl font-medium text-[#5C2218]">{p.title}</h2>
            <p className="text-sm text-[#5A504B] leading-relaxed">{p.desc}</p>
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
        <div className="overflow-x-auto border-t border-[#E6DED4]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#211B19]/20 text-[11px] font-mono uppercase tracking-[0.12em] text-[#5A504B]">
                <th className="py-3 pr-4 w-12">#</th>
                <th className="py-3 pr-4">Zone</th>
                <th className="py-3 pr-4 text-right">Families (2022 Book)</th>
                <th className="py-3 text-right">Members (2022 Book)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DED4]">
              {OFFICIAL_ZONES.map((z, i) => (
                <tr key={z.slug} className="hover:bg-[#F8F5F0]/50 transition-colors">
                  <td className="py-3.5 pr-4 text-xs font-mono text-[#825D1F]">{String(i + 1).padStart(2, '0')}</td>
                  <td className="py-3.5 pr-4 font-medium text-[#211B19]">
                    {lang === 'gu' ? z.name_gu : z.name_en}
                    {lang === 'en' && <span className="hidden sm:inline ml-2 text-xs text-[#5A504B]">{z.name_gu}</span>}
                  </td>
                  <td className="py-3.5 pr-3 text-right font-mono text-sm text-[#211B19] whitespace-nowrap">{z.historical_2022_families}</td>
                  <td className="py-3.5 text-right font-mono text-sm text-[#5A504B] whitespace-nowrap">{z.historical_2022_members}</td>
                </tr>
              ))}
              <tr className="bg-[#F8F5F0] font-semibold">
                <td className="py-3.5 pr-4" />
                <td className="py-3.5 pr-4 text-[#5C2218]">Total (Aug 2022 Printed Supplement)</td>
                <td className="py-3.5 pr-4 text-right font-mono text-sm text-[#5C2218]">{HISTORICAL_2022_SUMMARY.total_families.toLocaleString()}</td>
                <td className="py-3.5 text-right font-mono text-sm text-[#5C2218]">{HISTORICAL_2022_SUMMARY.total_members.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
