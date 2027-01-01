import { Link, useParams } from 'react-router-dom';
import { Flame, CalendarDays, MapPin, Phone, Printer, Share2, ArrowLeft, Plus } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { buildWhatsAppUrl, formatDate, formatShokWhatsApp } from '@/lib/utils';
import { Badge, Button, EmptyState, SectionHeading } from '@/components/ui/Primitives';

// STRICT DESIGN RULE:
// Shok Sandesh pages are calm, dignified, monochrome ivory/charcoal.
// ZERO bright colors, ZERO animations, ZERO commercial advertising.
export function ShokSandeshPage() {
  const { slug } = useParams();
  const { lang, state } = useApp();

  const visibleNotices = state.shokSandesh.filter(
    (s) =>
      (s.status === 'approved' && s.visibility === 'public') ||
      (s.status === 'approved' && s.visibility === 'members_only' && state.session) ||
      ['super_admin', 'main_admin', 'committee_admin'].includes(state.session?.role || '')
  );

  if (slug) {
    const item = visibleNotices.find((s) => s.slug === slug);
    if (!item) {
      return (
        <div className="max-w-xl mx-auto px-4 py-12">
          <EmptyState
            icon={Flame}
            title="Notice Not Found or Pending Verification"
            description="Death announcements require admin verification before publication."
            action={<Link to="/shok-sandesh"><Button variant="shok">Back to Shok Sandesh</Button></Link>}
          />
        </div>
      );
    }

    const url = window.location.href;
    const waText = formatShokWhatsApp(
      {
        deceasedName: lang === 'gu' && item.deceased_name_gu ? item.deceased_name_gu : item.deceased_name_en,
        familyName: item.family_name,
        dateOfPassing: item.date_of_passing,
        besnaDate: item.besna_date,
        besnaTime: item.besna_time,
        besnaVenue: item.besna_venue,
        url,
      },
      lang
    );

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <Link to="/shok-sandesh" className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-[#3A3A3A] hover:underline">
          <ArrowLeft className="h-4 w-4" /> All Notices
        </Link>

        <article className="print-card rounded-xl bg-white border border-[#CFCBC4] p-5 sm:p-8 text-center shadow-sm">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#5A5A5A]">
            શ્રદ્ધાંજલિ | ઓમ શાંતિ
          </p>
          <div className="mx-auto my-3.5 h-px w-20 bg-[#CFCBC4]" />
          <div className="mx-auto h-14 w-14 rounded-full bg-[#F0EEEA] border border-[#CFCBC4] flex items-center justify-center text-[#3A3A3A]">
            <Flame className="h-6 w-6" />
          </div>
          <h1 className="mt-3 font-display text-xl sm:text-2xl font-semibold text-[#374151]">
            {lang === 'gu' && item.deceased_name_gu ? item.deceased_name_gu : item.deceased_name_en}
          </h1>
          <p className="mt-1.5 text-sm text-[#5A5A5A]">{item.family_name}</p>
          <p className="mt-1 text-sm text-[#5A5A5A]">
            {item.native_village && <>Native Village: {item.native_village}</>}
            {item.current_residence && <> · {item.current_residence}</>}
          </p>

          <div className="mt-6 rounded-xl bg-[#F4F3F1] border border-[#E0DDD7] p-5 text-sm text-[#374151] leading-relaxed">
            <p className="font-medium">
              Date of Passing: <strong>{formatDate(item.date_of_passing, lang)}</strong>
            </p>
            <p className="mt-3 whitespace-pre-line">
              {lang === 'gu' && item.message_gu ? item.message_gu : item.message_en}
            </p>
          </div>

          {item.besna_date && (
            <div className="mt-6 rounded-xl border border-[#CFCBC4] p-5 text-left text-sm space-y-2 text-[#374151]">
              <h2 className="font-display text-xl font-semibold text-center mb-3">
                {lang === 'gu' ? 'બેસણું / પ્રાર્થના સભા' : 'Besna / Condolence Meeting'}
              </h2>
              <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[#5A5A5A]" /> {formatDate(item.besna_date, lang)} {item.besna_time && `· ${item.besna_time}`}</p>
              {item.besna_venue && <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#5A5A5A]" /> {item.besna_venue}</p>}
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-[#5A5A5A]" /> {item.contact_person}: {item.contact_phone}</p>
            </div>
          )}
        </article>

        <div className="no-print flex flex-wrap justify-center gap-3">
          <a href={buildWhatsAppUrl(waText)} target="_blank" rel="noreferrer">
            <Button variant="shok"><Share2 className="h-4 w-4" /> Respectful WhatsApp Share</Button>
          </a>
          <Button variant="secondary" onClick={() => window.print()} className="border-[#CFCBC4] bg-white text-[#374151]">
            <Printer className="h-4 w-4" /> Print / Save Notice
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="min-w-0 [&>div]:mb-0">
          <SectionHeading
            as="h1"
            align="left"
            calm
            eyebrow={lang === 'gu' ? 'બેસણું અને શ્રદ્ધાંજલિ સૂચનાઓ' : 'Condolence & Besna Notices'}
            title={lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh'}
            subtitle={
              lang === 'gu'
                ? 'ચકાસાયેલ શોક સંદેશ અને બેસણાની સૂચનાઓ — શાંત, વિનમ્ર અને જાહેરાતમુક્ત સ્વરૂપમાં.'
                : 'Verified condolence announcements presented in a dignified, distraction-free format. Zero advertisements.'
            }
          />
        </div>
        <Link to="/shok-sandesh/new" className="shrink-0">
          <Button variant="shok"><Plus className="h-4 w-4" /> {lang === 'gu' ? 'સૂચના મોકલો' : 'Submit Notice'}</Button>
        </Link>
      </div>

      {visibleNotices.length === 0 ? (
        <div className="rounded-xl border border-[#CFCBC4] bg-white p-7 text-center">
          <Flame className="h-6 w-6 mx-auto text-[#5A5A5A] mb-2.5" />
          <h2 className="font-display text-lg font-semibold text-[#374151]">
            {lang === 'gu' ? 'કોઈ પ્રકાશિત શોક સંદેશ નથી' : 'No Published Notices'}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#5A5A5A] max-w-md mx-auto">
            All death announcements undergo strict admin verification before publication to protect families.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleNotices.map((item) => (
            <Link
              key={item.id}
              to={`/shok-sandesh/${item.slug}`}
              className="block rounded-xl bg-white border border-[#D4D1CC] p-4 sm:p-5 hover:border-[#6B7280] transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <Badge tone="shok">Shok Sandesh</Badge>
                <span className="text-[11px] text-[#5A5A5A]">{formatDate(item.date_of_passing, lang)}</span>
              </div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-[#374151]">
                {lang === 'gu' && item.deceased_name_gu ? item.deceased_name_gu : item.deceased_name_en}
              </h2>
              <p className="text-sm text-[#5A5A5A] mt-1">
                {item.family_name}
                {item.native_village ? ` · ${item.native_village}` : ''}
                {item.besna_date ? ` · Besna: ${formatDate(item.besna_date, lang)}` : ''}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
