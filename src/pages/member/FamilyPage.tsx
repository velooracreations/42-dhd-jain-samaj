import { QRCodeSVG } from 'qrcode.react';
import { Printer, QrCode, Users, Database, Copy } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ORG_CONTACT } from '@/lib/verifiedData';
import { Badge, Button, Card, EmptyState, SectionHeading } from '@/components/ui/Primitives';

export function FamilyPage() {
  const { lang, state, loadSandboxPreviewData, notify } = useApp();
  const family =
    state.families.find((f) => f.family_code === state.session?.family_code) ||
    (state.session?.role === 'super_admin' ? state.families[0] : undefined);
  const familyMembers = family ? state.members.filter((m) => m.family_id === family.id) : [];

  if (!family) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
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
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SectionHeading as="h1" align="left" eyebrow="JainSetu Digital Identity" title="My Family & QR Card" />
        <Button className="no-print" variant="outline" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print Family QR Card
        </Button>
      </div>

      {/* Digital QR Family Identity Card */}
      <Card className="print-card overflow-hidden border-2 border-[#C28E36]/50">
        <div className="bg-[#263B8C] text-[#FFFFFF] px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-12 w-12 rounded-xl bg-white p-0.5 ring-1 ring-[#E7C88B]/70 shrink-0 overflow-hidden shadow-sm">
              <img
                src="/images/trust-seal.png?v=2026"
                alt="Official logo of Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj Trust"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#F4DDA9]">{lang === 'gu' ? ORG_CONTACT.motto_gu : ORG_CONTACT.motto_en}</p>
              <h2 className="font-display text-sm sm:text-base font-bold leading-snug">{lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en}</h2>
              <p className="text-[11px] font-mono text-[#F8FAFC]/90">{lang === 'gu' ? `રજી. નં.: ${ORG_CONTACT.reg_no_gu}` : `Reg. No.: ${ORG_CONTACT.reg_no_en}`}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(family.family_code);
              notify(
                lang === 'gu'
                  ? `Family ID ${family.family_code} કોપી થયો!`
                  : `Copied Family ID ${family.family_code} — share with spouse, parents & children.`
              );
            }}
            className="no-print inline-flex items-center gap-1.5 rounded-full border border-[#E7C88B]/60 bg-white/15 hover:bg-white/25 px-3 py-1 text-[11px] font-mono font-semibold text-[#FFFFFF] shrink-0 cursor-pointer transition-colors"
            title={lang === 'gu' ? 'Family ID કોપી કરો' : 'Copy Family ID'}
          >
            <Copy className="h-3 w-3" />
            <span>{family.family_code}</span>
          </button>
        </div>
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-5 bg-[#FFFFFF]">
          <div className="rounded-xl bg-white p-3 border border-[#E2E8F0] shadow-sm shrink-0">
            <QRCodeSVG value={qrPayload} size={116} fgColor="#263B8C" bgColor="#FFFFFF" />
          </div>
          <div className="space-y-1.5 text-xs sm:text-sm text-[#334155] flex-1">
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#263B8C]">{family.head_name_en}</h3>
            <p><strong>Gotra:</strong> {family.gotra} · <strong>Native Village:</strong> {family.native_village}</p>
            <p><strong>City / Area:</strong> {family.current_city} ({family.sub_area})</p>
            {family.sasara_full_name && (
              <p><strong>Sasara / In-Laws:</strong> {family.sasara_full_name} {family.sasara_village ? `(${family.sasara_village})` : ''}</p>
            )}
            <p className="text-xs text-[#475569] pt-2">
              {lang === 'gu'
                ? `જીવનસાથી, માતા-પિતા અથવા સંતાનોની નોંધણી વખતે Family ID "${family.family_code}" વાપરો જેથી બધી પેઢીઓ એક જ પરિવાર વૃક્ષમાં જોડાય.`
                : `Share Family ID "${family.family_code}" when registering your spouse, parents, or children so every generation connects in one Family Tree.`}
            </p>
            <p className="text-[11px] text-[#64748B]">
              {lang === 'gu'
                ? 'આ QR સ્કેન કરવાથી સુરક્ષિત પોર્ટલમાં સભ્યપદ ચકાસાય છે. ખાનગી મોબાઇલ નંબર QR માં રાખવામાં આવતો નથી.'
                : 'Scanning this QR verifies membership inside the authenticated portal. Private contact numbers are never embedded inside the QR payload.'}
            </p>
          </div>
        </div>
      </Card>

      {/* Family Members List */}
      <Card className="p-4 sm:p-5">
        <h3 className="font-display text-lg font-semibold text-[#263B8C] mb-3 flex items-center gap-2">
          <Users className="h-4 w-4" /> Linked Members ({familyMembers.length})
        </h3>
        <div className="divide-y divide-[#E2E8F0]">
          {familyMembers.map((m) => (
            <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-semibold text-[#334155]">{m.full_name_en}</p>
                <p className="text-xs text-[#475569]">{m.relation_to_head} · {m.education || '—'} · {m.occupation_type || '—'}</p>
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
