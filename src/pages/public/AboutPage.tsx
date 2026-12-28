import { Link } from 'react-router-dom';
import { Shield, HeartHandshake, BookOpen, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { HISTORICAL_2022_SUMMARY, OFFICIAL_ZONES, ORG_CONTACT } from '@/lib/verifiedData';
import { Badge, Button, Card, SectionHeading } from '@/components/ui/Primitives';

export function AboutPage() {
  const { lang } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <Badge tone="gold">{ORG_CONTACT.motto_en}</Badge>
          <h1 className="mt-4 font-display text-4xl sm:text-5xl font-bold text-[#17413C] leading-tight">
            {lang === 'gu' ? 'આપણો વારસો, આપણી એકતા' : 'Our Samaj Heritage & Vision'}
          </h1>
          <p className="mt-4 text-base text-[#4D5553] leading-relaxed">
            {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en} serves the 42 Dasha Hummad
            Digambar Jain community across Gujarat, Maharashtra, and global cities — uniting families, supporting
            education, preserving genealogy, and fostering community welfare.
          </p>
          <p className="mt-3 text-base text-[#4D5553] leading-relaxed">
            Our platform honors the values of Ahimsa, Seva, Trust, and Transparency. Every member record, invitation,
            condolence notice, and matrimonial profile is governed by committee verification and DPDP privacy standards.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/organization"><Button>View Affiliated Trusts</Button></Link>
            <Link to="/register"><Button variant="outline">Join Digital Portal</Button></Link>
          </div>
        </div>
        <div className="rounded-2xl overflow-hidden border border-[#E4DDD0] shadow-md">
          <img src="/images/community-gathering.webp" alt="Sunlit Jain community heritage hall" loading="lazy" decoding="async" className="w-full h-80 lg:h-96 object-cover" />
        </div>
      </div>

      {/* Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { icon: Users, title: lang === 'gu' ? 'પરિવાર જોડાણ' : 'Family Unity', desc: 'Verified E-Vastipatrak & multi-generational family trees connecting generations.' },
          { icon: BookOpen, title: lang === 'gu' ? 'શિક્ષણ સહાય' : 'Education First', desc: 'Scholarships, Shield Puraskar, hostels, and student guidance resources.' },
          { icon: HeartHandshake, title: lang === 'gu' ? 'સામાજિક સેવા' : 'Community Welfare', desc: 'Medical assistance, Kutumb Suraksha, Jivan Surbhi, and emergency solidarity.' },
          { icon: Shield, title: lang === 'gu' ? 'ગોપનીયતા અને વિશ્વાસ' : 'Privacy & Trust', desc: 'Role-based security, hidden phone defaults, and committee verification.' },
        ].map((p) => {
          const Icon = p.icon;
          return (
            <Card key={p.title} className="p-6">
              <div className="h-10 w-10 rounded-lg bg-[#17413C]/10 text-[#17413C] flex items-center justify-center mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-semibold text-[#1E2423]">{p.title}</h2>
              <p className="mt-2 text-sm text-[#4D5553] leading-relaxed">{p.desc}</p>
            </Card>
          );
        })}
      </div>

      {/* Verified Historical 2022 Zone Distribution */}
      <section>
        <SectionHeading
          eyebrow={lang === 'gu' ? 'ઐતિહાસિક સંદર્ભ' : 'Historical Reference'}
          title={lang === 'gu' ? '૧૦ સત્તાવાર સમાજ ઝોન' : '10 Official Community Zones'}
          subtitle={`${lang === 'gu' ? HISTORICAL_2022_SUMMARY.edition_gu : HISTORICAL_2022_SUMMARY.edition_en} — printed reference totals only (live portal counts update automatically as records are verified).`}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {OFFICIAL_ZONES.map((z) => (
            <Card key={z.slug} className="p-4 hover:border-[#B98B3E] transition-colors">
              <h3 className="font-semibold text-[#17413C]">{lang === 'gu' ? z.name_gu : z.name_en}</h3>
              <p className="mt-2 text-xs text-[#4D5553]">
                2022 Book: <strong>{z.historical_2022_families}</strong> families
              </p>
              <p className="text-xs text-[#4D5553]">
                <strong>{z.historical_2022_members}</strong> members
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
