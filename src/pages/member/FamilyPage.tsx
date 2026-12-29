import { QRCodeSVG } from 'qrcode.react';
import { Printer, QrCode, Users, Database } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ORG_CONTACT } from '@/lib/verifiedData';
import { Badge, Button, Card, EmptyState, SectionHeading } from '@/components/ui/Primitives';

export function FamilyPage() {
  const { state, loadSandboxPreviewData } = useApp();
  const family =
    state.families.find((f) => f.family_code === state.session?.family_code) ||
    (state.session?.role === 'super_admin' ? state.families[0] : undefined);
  const familyMembers = family ? state.members.filter((m) => m.family_id === family.id) : [];

  if (!family) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14">
        <SectionHeading as="h1" align="left" title="My Family & QR Digital Identity" />
        <EmptyState
          icon={QrCode}
          title="No Family Record Linked Yet"
          description="Once an authorized administrator links your Family ID, your family roster and scannable JainSetu QR Digital Identity Card appear here."
          action={<Button variant="gold" onClick={loadSandboxPreviewData}><Database className="h-4 w-4" /> Load [TEST] Family Preview</Button>}
        />
      </div>
    );
  }

  const qrPayload = `${window.location.origin}/directory?family=${encodeURIComponent(family.family_code)}&token=${encodeURIComponent(family.qr_token)}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SectionHeading as="h1" align="left" eyebrow="JainSetu Digital Identity" title="My Family & QR Card" />
        <Button className="no-print" variant="outline" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print Family QR Card
        </Button>
      </div>

      {/* Digital QR Family Identity Card */}
      <Card className="print-card overflow-hidden border-2 border-[#C59643]/50">
        <div className="bg-[#8B3A2B] text-[#FFFFFF] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#E9CA88]">{ORG_CONTACT.motto_en}</p>
            <h2 className="font-display text-2xl font-bold">{ORG_CONTACT.name_en}</h2>
          </div>
          <span className="inline-flex items-center rounded-full border border-[#E9CA88]/60 bg-white/15 px-3 py-1 text-xs font-semibold text-[#FFFFFF]">
            {family.family_code}
          </span>
        </div>
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-8 bg-[#FFFFFF]">
          <div className="rounded-xl bg-white p-4 border border-[#E6DED4] shadow-sm shrink-0">
            <QRCodeSVG value={qrPayload} size={148} fgColor="#8B3A2B" bgColor="#FFFFFF" />
          </div>
          <div className="space-y-2 text-sm text-[#211B19] flex-1">
            <h3 className="font-display text-2xl font-semibold text-[#8B3A2B]">{family.head_name_en}</h3>
            <p><strong>Gotra:</strong> {family.gotra} · <strong>Native Village:</strong> {family.native_village}</p>
            <p><strong>City / Area:</strong> {family.current_city} ({family.sub_area})</p>
            {family.sasara_full_name && (
              <p><strong>Sasara / In-Laws:</strong> {family.sasara_full_name} {family.sasara_village ? `(${family.sasara_village})` : ''}</p>
            )}
            <p className="text-xs text-[#5A504B] pt-2">
              Scanning this QR verifies membership inside the authenticated portal. Private contact numbers are never embedded inside the QR payload.
            </p>
          </div>
        </div>
      </Card>

      {/* Family Members List */}
      <Card className="p-6">
        <h3 className="font-display text-2xl font-semibold text-[#8B3A2B] mb-4 flex items-center gap-2">
          <Users className="h-5 w-5" /> Linked Members ({familyMembers.length})
        </h3>
        <div className="divide-y divide-[#E6DED4]">
          {familyMembers.map((m) => (
            <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-semibold text-[#211B19]">{m.full_name_en}</p>
                <p className="text-xs text-[#5A504B]">{m.relation_to_head} · {m.education || '—'} · {m.occupation_type || '—'}</p>
              </div>
              <div className="flex items-center gap-2">
                {m.blood_group !== 'unknown' && <Badge tone="burgundy">{m.blood_group}</Badge>}
                <Badge tone="green">{m.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
