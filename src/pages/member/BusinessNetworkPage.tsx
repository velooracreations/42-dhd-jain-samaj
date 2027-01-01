import { Briefcase, GraduationCap, HandHeart, Building2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Card, SectionHeading } from '@/components/ui/Primitives';

export function BusinessNetworkPage() {
  const { state } = useApp();
  const businessMembers = state.members.filter((m) => m.business_name);

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-5">
      <SectionHeading
        as="h1"
        align="left"
        eyebrow="JainSetu Ecosystem Extension · Phase 5 Module"
        title="Jain Business Network, Youth & Seva"
        subtitle="Modular extension derived from the JainSetu Gujarati presentation — connecting verified community entrepreneurs, students, and volunteers."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 sm:p-5">
          <Briefcase className="h-5 w-5 text-[#263B8C] mb-2.5" />
          <h2 className="font-display text-lg font-semibold text-[#334155]">B2B Business Directory</h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#475569]">
            Automatically lists opted-in member businesses from E-Vastipatrak (`{businessMembers.length}` active records).
          </p>
        </Card>
        <Card className="p-4 sm:p-5">
          <GraduationCap className="h-5 w-5 text-[#263B8C] mb-2.5" />
          <h2 className="font-display text-lg font-semibold text-[#334155]">Youth & Career Hub</h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#475569]">
            Job referrals, internships, mentorship with CYF (Chaitanya Yuva Forum), and higher-education guidance.
          </p>
        </Card>
        <Card className="p-4 sm:p-5">
          <HandHeart className="h-5 w-5 text-[#263B8C] mb-2.5" />
          <h2 className="font-display text-lg font-semibold text-[#334155]">Jain Seva Coordination</h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#475569]">
            Volunteer drives, blood donor emergency lookup via E-Vastipatrak blood group filter, and jivdaya support.
          </p>
        </Card>
      </div>

      {businessMembers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {businessMembers.map((m) => (
            <Card key={m.id} className="p-5 flex items-start gap-3">
              <Building2 className="h-5 w-5 text-[#92400E] shrink-0 mt-1" />
              <div>
                <Badge tone="gold">{m.occupation_type}</Badge>
                <h3 className="mt-2 font-semibold text-[#334155]">{m.business_name}</h3>
                <p className="text-xs text-[#475569]">{m.full_name_en} · {m.business_address || m.current_city}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
