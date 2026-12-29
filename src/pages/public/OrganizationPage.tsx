import { useState } from 'react';
import { Lock, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ORG_CONTACT } from '@/lib/verifiedData';
import { Badge, SectionHeading } from '@/components/ui/Primitives';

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12">
      <div className="border-b border-[#DDD7CC] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <SectionHeading
          as="h1"
          eyebrow={lang === 'gu' ? 'સંગઠન અને ટ્રસ્ટો' : 'Governance & Institutions'}
          title={lang === 'gu' ? 'સંલગ્ન ટ્રસ્ટો અને સમાજ સંસ્થાઓ' : 'Organization & 22 Affiliated Institutions'}
          subtitle="Migrated from the Aug 2022 Vastipatrak Supplement (Page 8). Committee verification applies before any office-bearer roster or bank account details are published."
        />
        <Badge tone={state.publicBankDetailsEnabled ? 'green' : 'neutral'} className="shrink-0 self-start lg:self-end mb-2">
          <Lock className="h-3 w-3" />
          {state.publicBankDetailsEnabled ? 'Bank Details Approved' : 'Bank Accounts Gated'}
        </Badge>
      </div>

      {/* Governance Note */}
      <div className="bg-[#F2EEE6] border-l-2 border-[#1B2A4A] px-5 py-4 text-sm text-[#333A47] leading-relaxed">
        <strong className="text-[#111B30]">
          {lang === 'gu' ? 'વર્તમાન સમિતિ અને ટ્રસ્ટી મંડળ: ' : 'Executive Committee & Trustees Roster: '}
        </strong>
        {lang === 'gu'
          ? 'સમિતિની ચકાસણી બાદ અધિકૃત હોદ્દેદારોની યાદી અહીં પ્રકાશિત થશે.'
          : `Managed through the Admin CMS after trust verification — zero fabricated member names. Inquiries: ${ORG_CONTACT.phone} · ${ORG_CONTACT.email}.`}
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#DDD7CC] pb-4">
        <div className="flex flex-wrap gap-5 text-sm">
          {types.map((tp) => (
            <button
              key={tp.key}
              type="button"
              onClick={() => setFilter(tp.key)}
              className={`pb-1.5 border-b-2 transition-colors cursor-pointer font-medium ${
                filter === tp.key
                  ? 'border-[#1B2A4A] text-[#111B30]'
                  : 'border-transparent text-[#515866] hover:text-[#1B2A4A]'
              }`}
            >
              {lang === 'gu' ? tp.gu : tp.en}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="h-4 w-4 text-[#515866] absolute left-3 top-3" />
          <input
            id="org-search"
            name="org-search"
            type="text"
            aria-label={lang === 'gu' ? 'ટ્રસ્ટ, મંદિર અથવા શહેર શોધો' : 'Search trusts, temples, or cities'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'gu' ? 'ટ્રસ્ટ અથવા શહેર શોધો...' : 'Filter by name or city...'}
            className="w-full pl-9 pr-3 py-2 rounded-[4px] border border-[#CCC5B8] bg-white text-sm min-h-[40px] focus:border-[#1B2A4A] outline-none"
          />
        </div>
      </div>

      {/* Mobile Stacked List (zero horizontal scroll on phones) */}
      <div className="sm:hidden border-t border-[#DDD7CC] divide-y divide-[#DDD7CC]">
        {list.map((org, idx) => (
          <div key={org.id} className="py-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#755219]">
              <span>{String(idx + 1).padStart(2, '0')} · {org.org_type.replace('_', ' ')}</span>
              <span className="text-[#1A1D24]">{org.city}</span>
            </div>
            <p className="font-medium text-sm text-[#1A1D24] leading-snug">
              {lang === 'gu' ? org.name_gu : org.name_en}
            </p>
            {lang === 'en' && (
              <p className="text-xs text-[#515866] leading-relaxed">{org.name_gu}</p>
            )}
          </div>
        ))}
      </div>

      {/* Authentic Architectural Directory Table (Tablet & Desktop) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#1A1D24]/20 text-[11px] font-mono uppercase tracking-[0.12em] text-[#515866]">
              <th className="py-3 pr-4 w-12">#</th>
              <th className="py-3 pr-4">Institution / Trust Name</th>
              <th className="py-3 pr-4 hidden sm:table-cell">Type</th>
              <th className="py-3 pr-4">Location</th>
              <th className="py-3 text-right hidden md:table-cell">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDD7CC]">
            {list.map((org, idx) => (
              <tr key={org.id} className="hover:bg-[#F2EEE6]/50 transition-colors">
                <td className="py-4 pr-4 text-xs font-mono text-[#755219] align-top">
                  {String(idx + 1).padStart(2, '0')}
                </td>
                <td className="py-4 pr-4 align-top">
                  <p className="font-medium text-sm sm:text-base text-[#1A1D24] leading-snug">
                    {lang === 'gu' ? org.name_gu : org.name_en}
                  </p>
                  {lang === 'en' && (
                    <p className="text-xs text-[#515866] mt-1 leading-relaxed">{org.name_gu}</p>
                  )}
                </td>
                <td className="py-4 pr-4 text-xs font-mono uppercase tracking-wider text-[#515866] align-top hidden sm:table-cell whitespace-nowrap">
                  {org.org_type.replace('_', ' ')}
                </td>
                <td className="py-4 pr-4 text-xs sm:text-sm font-mono text-[#1A1D24] align-top whitespace-nowrap">
                  {org.city}
                </td>
                <td className="py-4 text-right text-xs font-mono text-[#1B2A4A] align-top hidden md:table-cell whitespace-nowrap">
                  {org.is_verified ? '2022 Ref' : 'Pending'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
