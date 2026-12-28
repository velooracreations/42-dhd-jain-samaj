import { useState } from 'react';
import { Building2, Lock, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ORG_CONTACT } from '@/lib/verifiedData';
import { Badge, Card, SectionHeading } from '@/components/ui/Primitives';

export function OrganizationPage() {
  const { lang, state } = useApp();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const types = [
    { key: 'all', en: 'All (22)', gu: 'બધા (૨૨)' },
    { key: 'affiliated_trust', en: 'Trusts & Funds', gu: 'ટ્રસ્ટ અને ફંડ' },
    { key: 'joint_institution', en: 'Joint Mandals', gu: 'સંયુક્ત સંસ્થાઓ' },
    { key: 'temple', en: 'Temples', gu: 'મંદિરો' },
    { key: 'youth_forum', en: 'Youth Forums', gu: 'યુવા ફોરમ' },
    { key: 'women_forum', en: 'Women Forums', gu: 'મહિલા ફોરમ' },
    { key: 'hostel', en: 'Hostels', gu: 'છાત્રાલય' },
    { key: 'dharamshala', en: 'Dharamshala', gu: 'ધર્મશાળા' },
  ];

  const list = state.orgs.filter((o) => {
    const okType = filter === 'all' || o.org_type === filter;
    const q = query.trim().toLowerCase();
    const okQuery =
      !q ||
      o.name_en.toLowerCase().includes(q) ||
      o.name_gu.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q);
    return okType && okQuery;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <SectionHeading
        as="h1"
        eyebrow={lang === 'gu' ? 'સંગઠન અને ટ્રસ્ટો' : 'Governance & Institutions'}
        title={lang === 'gu' ? 'સંલગ્ન ટ્રસ્ટો અને સમાજ સંસ્થાઓ' : 'Organization & 22 Affiliated Institutions'}
        subtitle={`Migrated from the Aug 2022 Vastipatrak Supplement (Page 8). Committee verification applies before any office-bearer roster or bank account details are published.`}
      />

      {/* Committee Roster Notice (honesty — no fabricated member names!) */}
      <Card className="p-6 bg-[#F2EDE2] border-[#B98B3E]/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-[#17413C] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#17413C]">
                {lang === 'gu' ? 'વર્તમાન સમિતિ અને ટ્રસ્ટી મંડળ' : 'Executive Committee & Trustees Roster'}
              </h2>
              <p className="mt-1 text-sm text-[#4D5553]">
                {lang === 'gu'
                  ? 'સમિતિની ચકાસણી બાદ અધિકૃત હોદ્દેદારોની યાદી અહીં પ્રકાશિત થશે.'
                  : `To uphold strict verification accuracy, committee member names and designations are managed through the Admin CMS after trust verification. Inquiries: ${ORG_CONTACT.phone} · ${ORG_CONTACT.email}.`}
              </p>
            </div>
          </div>
          <Badge tone={state.publicBankDetailsEnabled ? 'green' : 'neutral'} className="shrink-0 self-start">
            <Lock className="h-3 w-3" />
            {state.publicBankDetailsEnabled ? 'Bank Details Approved' : 'Bank Account Numbers Gated'}
          </Badge>
        </div>
      </Card>

      {/* Search & Filter */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#4D5553] absolute left-3.5 top-3.5" />
          <input
            id="org-search"
            name="org-search"
            type="text"
            aria-label={lang === 'gu' ? 'ટ્રસ્ટ, મંદિર અથવા શહેર શોધો' : 'Search trusts, temples, or cities'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'gu' ? 'ટ્રસ્ટ, મંદિર અથવા શહેર શોધો...' : 'Search trusts, temples, or cities...'}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D6CEC0] bg-white text-sm min-h-[44px]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {types.map((tp) => (
            <button
              key={tp.key}
              onClick={() => setFilter(tp.key)}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium border cursor-pointer ${
                filter === tp.key
                  ? 'bg-[#17413C] text-[#FCFAF5] border-[#17413C]'
                  : 'bg-white text-[#4D5553] border-[#E4DDD0] hover:border-[#B98B3E]'
              }`}
            >
              {lang === 'gu' ? tp.gu : tp.en}
            </button>
          ))}
        </div>
      </div>

      {/* Affiliated Orgs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map((org, idx) => (
          <Card key={org.id} className="p-5 flex flex-col justify-between hover:border-[#B98B3E] transition-colors">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <Badge tone="gold" className="capitalize">{org.org_type.replace('_', ' ')}</Badge>
                <span className="text-xs font-mono text-[#4D5553]">#{idx + 1}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Building2 className="h-4 w-4 text-[#17413C] shrink-0 mt-1" />
                <h3 className="font-semibold text-sm text-[#1E2423] leading-snug">
                  {lang === 'gu' ? org.name_gu : org.name_en}
                </h3>
              </div>
              {lang === 'en' && (
                <p className="mt-2 text-xs text-[#6B625D] leading-relaxed">{org.name_gu}</p>
              )}
            </div>
            <div className="mt-4 pt-3 border-t border-[#E4DDD0] flex items-center justify-between text-xs text-[#6F511C]">
              <span>{org.city}</span>
              <span>{org.is_verified ? 'Verified (2022 Ref)' : 'Pending'}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
