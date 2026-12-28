import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  GitBranch,
  Heart,
  MailOpen,
  Flame,
  CalendarDays,
  GraduationCap,
  Download,
  ArrowRight,
  Share2,
  MapPin,
  Clock,
  Building2,
  ShieldCheck,
  Database,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { HISTORICAL_2022_SUMMARY, OFFICIAL_ZONES, ORG_CONTACT } from '@/lib/verifiedData';
import { buildGoogleCalendarUrl, buildWhatsAppUrl, formatDate, formatInvitationWhatsApp } from '@/lib/utils';
import { Badge, Button, Card, EmptyState, SectionHeading } from '@/components/ui/Primitives';
import { CrestOrb, HeritageMedallion } from '@/components/HeritageMedallion';

export function HomePage() {
  const { lang, state } = useApp();
  const [annTab, setAnnTab] = useState<'all' | 'Important Announcements' | 'Religious Activities' | 'Educational Updates' | 'shok'>('all');

  const approvedInvitations = state.invitations.filter((i) => i.status === 'approved' && i.visibility === 'public');
  const approvedShok = state.shokSandesh.filter((s) => s.status === 'approved' && s.visibility === 'public');
  const publishedEvents = state.events.filter((e) => e.status === 'published');
  const publishedNews = state.news.filter((n) => n.status === 'published');

  // Strict honesty: stats ONLY come from actual verified records in state/DB
  const verifiedFamiliesCount = state.families.filter((f) => f.verification_status === 'verified').length;
  const verifiedMembersCount = state.members.filter((m) => m.status === 'verified').length;
  const verifiedMatCount = state.matrimonialProfiles.filter((p) => p.status === 'verified').length;

  const quickCards = [
    { title: lang === 'gu' ? 'ઈ-વસ્તીપત્રક' : 'E-Vastipatrak', desc: lang === 'gu' ? 'ડિજિટલ પરિવાર ડિરેક્ટરી' : 'Digital Member Directory', to: '/directory', icon: Users },
    { title: lang === 'gu' ? 'પરિવાર વૃક્ષ' : 'Family Tree', desc: lang === 'gu' ? 'બહુ-પેઢી વંશાવળી' : 'Interactive Multi-Gen Graph', to: '/family-tree', icon: GitBranch },
    { title: lang === 'gu' ? 'જૈન લગ્ન પરિચય' : 'Jain Matrimonial', desc: lang === 'gu' ? 'ખાનગી અને ચકાસાયેલ' : 'Private Verified Profiles', to: '/matrimonial', icon: Heart },
    { title: lang === 'gu' ? 'આમંત્રણ પત્રિકા' : 'Invitations', desc: lang === 'gu' ? 'RSVP અને WhatsApp શેર' : 'Share & RSVP Online', to: '/invitations', icon: MailOpen },
    { title: lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh', desc: lang === 'gu' ? 'બેસણું અને શ્રદ્ધાંજલિ' : 'Verified Condolence Notices', to: '/shok-sandesh', icon: Flame, calm: true },
    { title: lang === 'gu' ? 'આગામી કાર્યક્રમો' : 'Upcoming Events', desc: lang === 'gu' ? 'કેલેન્ડર અને નોંધણી' : 'Calendar & Registration', to: '/events', icon: CalendarDays },
    { title: lang === 'gu' ? 'શિક્ષણ અને શિષ્યવૃત્તિ' : 'Scholarships', desc: lang === 'gu' ? 'કેળવણી અને સહાય યોજનાઓ' : 'Kelvani & Welfare Schemes', to: '/scholarships', icon: GraduationCap },
    { title: lang === 'gu' ? 'ડાઉનલોડ સેન્ટર' : 'Downloads', desc: lang === 'gu' ? 'બંધારણ અને ફોર્મ' : 'Forms & Official PDFs', to: '/downloads', icon: Download },
  ];

  // Real 18-cell hairline trust grid (10 official zones + 8 verified institutions — ZERO fake logos!)
  const trustGridItems = [
    ...OFFICIAL_ZONES.map((z) => ({
      label: lang === 'gu' ? z.name_gu : z.name_en,
      sub: lang === 'gu' ? 'સત્તાવાર ઝોન' : 'Zone',
      to: '/about',
    })),
    { label: lang === 'gu' ? 'ચૈતન્યધામ ધણપ' : 'Chaitanyadham', sub: lang === 'gu' ? 'ધણપ' : 'Dhanap', to: '/organization' },
    { label: lang === 'gu' ? 'જૈન કેળવણી મંડળ' : 'Kelvani Mandal', sub: lang === 'gu' ? 'શિષ્યવૃત્તિ' : 'Scholarships', to: '/scholarships' },
    { label: lang === 'gu' ? 'જીવન સુરભી યોજના' : 'Jivan Surbhi', sub: lang === 'gu' ? 'કલ્યાણ' : 'Welfare', to: '/downloads' },
    { label: lang === 'gu' ? 'કુટુંબ સુરક્ષા ગ્રુપ' : 'Kutumb Suraksha', sub: lang === 'gu' ? 'અમદાવાદ' : 'Ahmedabad', to: '/organization' },
    { label: lang === 'gu' ? 'વર્ધમાન ઉત્કર્ષ ફંડ' : 'Utkarsh Fund', sub: lang === 'gu' ? 'ટ્રસ્ટ ફંડ' : 'Trust Fund', to: '/downloads' },
    { label: lang === 'gu' ? 'ચૈતન્ય યુવા ફોરમ' : 'Chaitanya Yuva', sub: 'CYF', to: '/organization' },
    { label: lang === 'gu' ? 'ધર્મ સંગીની ફોરમ' : 'Dharma Sangini', sub: 'CDF', to: '/organization' },
    { label: lang === 'gu' ? 'જૈન છાત્રાલય પ્રાંતિજ' : 'Jain Chhatralaya', sub: lang === 'gu' ? 'પ્રાંતિજ' : 'Prantij', to: '/organization' },
  ];

  const primaryDock = [
    { label: lang === 'gu' ? 'ઈ-વસ્તીપત્રક' : 'E-Vastipatrak', to: '/directory', icon: Users },
    { label: lang === 'gu' ? 'પરિવાર વૃક્ષ' : 'Family Tree', to: '/family-tree', icon: GitBranch },
    { label: lang === 'gu' ? 'લગ્ન પરિચય' : 'Matrimonial', to: '/matrimonial', icon: Heart },
    { label: lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh', to: '/shok-sandesh', icon: Flame },
  ];

  const filteredNews =
    annTab === 'all' || annTab === 'shok'
      ? publishedNews
      : publishedNews.filter((n) => n.category === annTab);

  return (
    <div>
      {/* SECTION 1: TELLI-INSPIRED WATERCOLOR VIGNETTE HERO + MEDALLION + FLOATING PILL CTA */}
      <section className="relative overflow-hidden bg-[#FCFAF5] pt-10 pb-8 sm:pt-14 sm:pb-12">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centered Feathered Watercolor Artwork — melts seamlessly into #FCFAF5 */}
          <div className="relative bg-[#FCFAF5] min-h-[480px] sm:min-h-[540px] flex flex-col items-center justify-start pt-4 pb-32 sm:pt-8 sm:pb-40 px-4 sm:px-8 text-center">
            <img
              src="/images/hero-vignette.webp"
              alt="Watercolor painting of white marble Jain temple domes and a multi-generational family walking toward sunrise"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-bottom mix-blend-multiply pointer-events-none select-none"
              style={{
                WebkitMaskImage: 'radial-gradient(ellipse 92% 90% at 50% 52%, #000 58%, transparent 100%)',
                maskImage: 'radial-gradient(ellipse 92% 90% at 50% 52%, #000 58%, transparent 100%)',
              }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 76% 62% at 50% 34%, rgba(252,250,245,0.52) 0%, rgba(252,250,245,0.08) 65%, transparent 100%)',
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-3xl mx-auto animate-hero-in flex flex-col items-center">
              <HeritageMedallion lang={lang} />

              <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold leading-[1.08] tracking-[-0.02em] text-[#0F2E2A]">
                {lang === 'gu' ? (
                  <>
                    પરિવારોને જોડતો,
                    <br />
                    વારસાને જાળવતો સેતુ.
                  </>
                ) : (
                  <>
                    Connecting Families,
                    <br />
                    Preserving Heritage.
                  </>
                )}
              </h1>

              <p className="mt-4 max-w-xl text-base sm:text-lg text-[#2C3533] leading-relaxed font-normal">
                {lang === 'gu'
                  ? '૪૨ દશા હુમ્મડ દિગંબર જૈન ચોખલા પંચ માટે એક વિશ્વસનીય ડિજિટલ ઘર — ઈ\u2011વસ્તીપત્રક, પરિવાર વૃક્ષ, લગ્ન પરિચય, આમંત્રણો અને સેવા.'
                  : 'One trusted digital home for the 42 Dasha Hummad Digambar Jain Samaj — E\u2011Vastipatrak, family trees, matrimonial, invitations & seva.'}
              </p>

              {/* Signature Elevated White Pill CTA Card */}
              <Link
                to="/directory"
                className="mt-7 group inline-flex items-center gap-3.5 rounded-full bg-white border border-[#E4DDD0] pl-2.5 pr-6 py-2.5 shadow-[0_14px_38px_rgba(15,46,42,0.12)] hover:shadow-[0_18px_42px_rgba(15,46,42,0.18)] hover:-translate-y-0.5 transition-all"
              >
                <CrestOrb />
                <span className="text-left leading-tight">
                  <span className="block text-sm sm:text-base font-semibold text-[#17413C] group-hover:text-[#0F2E2A]">
                    {lang === 'gu' ? 'ઈ-વસ્તીપત્રકમાં પ્રવેશ કરો' : 'Enter E-Vastipatrak'}
                  </span>
                  <span className="block text-xs text-[#4D5553] mt-0.5">
                    {lang === 'gu' ? 'ચકાસાયેલ પરિવારો અને બ્લડ ગ્રુપ શોધો' : 'Search verified families & blood groups'}
                  </span>
                </span>
              </Link>

              {/* Quiet Secondary Links */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-[#17413C]">
                <Link to="/login" className="hover:underline underline-offset-4">
                  {t(lang, 'heroCtaLogin')} →
                </Link>
                <Link to="/matrimonial" className="hover:underline underline-offset-4">
                  {t(lang, 'heroCtaMatrimonial')} →
                </Link>
              </div>
            </div>
          </div>

          {/* Slim 4-Item Quick-Access Pill Dock (one-tap for seniors!) */}
          <div className="relative z-20 -mt-7 max-w-3xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-2xl sm:rounded-full bg-white/95 backdrop-blur border border-[#E4DDD0] p-2 shadow-[0_10px_28px_rgba(15,46,42,0.08)]">
              {primaryDock.map((dock) => {
                const Icon = dock.icon;
                return (
                  <Link
                    key={dock.to}
                    to={dock.to}
                    className="flex items-center justify-center gap-2 rounded-xl sm:rounded-full px-3.5 py-2.5 text-sm font-medium text-[#1E2423] hover:bg-[#F2EDE2] hover:text-[#17413C] transition-colors min-h-[44px]"
                  >
                    <Icon className="h-4 w-4 text-[#17413C] shrink-0" />
                    <span className="truncate">{dock.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: REAL 18-CELL HAIRLINE TRUST GRID (Telli 6×3 Rhythm — 100% Real Zones & Trusts) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14">
        <p className="text-center text-xs sm:text-sm text-[#4D5553] mb-6 font-medium">
          {lang === 'gu'
            ? '૧૦ સત્તાવાર સમાજ ઝોન અને ૨૨ સંલગ્ન ટ્રસ્ટો, મંદિરો અને ફોરમને જોડતું એક મંચ'
            : 'Uniting 10 official community zones & 22 affiliated trusts, temples, and forums'}
        </p>
        <div className="hairline-trust-grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 rounded-xl overflow-hidden bg-white/55">
          {trustGridItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="hairline-trust-cell px-3 py-5 text-center hover:bg-[#F2EDE2]/75 transition-colors flex flex-col items-center justify-center"
            >
              <span className="font-display text-sm sm:text-[15px] font-semibold text-[#3B4341] leading-snug">
                {item.label}
              </span>
              <span className="mt-0.5 text-[10px] font-mono uppercase tracking-wider text-[#6F511C]">
                {item.sub}
              </span>
            </Link>
          ))}
        </div>

        {/* Compact Secondary Services Strip */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickCards.slice(3, 8).filter((c) => c.to !== '/shok-sandesh').map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-3 rounded-xl bg-white border border-[#E4DDD0] px-4 py-3 hover:border-[#B98B3E] transition-colors"
              >
                <div className="h-9 w-9 shrink-0 rounded-lg bg-[#17413C]/10 text-[#17413C] flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#1E2423] truncate">{item.title}</h2>
                  <p className="text-[11px] text-[#4D5553] truncate">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: LATEST ANNOUNCEMENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <SectionHeading
          eyebrow={lang === 'gu' ? 'સમાજ સૂચનાઓ' : 'Community Desk'}
          title={t(lang, 'sectionAnnouncementsTitle')}
          subtitle={t(lang, 'sectionAnnouncementsSub')}
        />
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {[
            { id: 'all', label: lang === 'gu' ? 'બધી સૂચનાઓ' : 'All Updates' },
            { id: 'Important Announcements', label: lang === 'gu' ? 'મહત્વની નોટિસ' : 'Important Notice' },
            { id: 'Religious Activities', label: lang === 'gu' ? 'ધાર્મિક' : 'Religious' },
            { id: 'Educational Updates', label: lang === 'gu' ? 'શૈક્ષણિક' : 'Educational' },
            { id: 'shok', label: lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setAnnTab(tab.id as typeof annTab)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors cursor-pointer ${
                annTab === tab.id
                  ? 'bg-[#17413C] text-[#FCFAF5] border-[#17413C]'
                  : 'bg-white text-[#4D5553] border-[#E4DDD0] hover:border-[#B98B3E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {annTab === 'shok' ? (
          approvedShok.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {approvedShok.map((item) => (
                <Link
                  key={item.id}
                  to={`/shok-sandesh/${item.slug}`}
                  className="rounded-xl bg-white border border-[#D4D1CC] p-5 hover:border-[#222222] transition-colors"
                >
                  <Badge tone="shok">Shok Sandesh</Badge>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#222222]">
                    {lang === 'gu' && item.deceased_name_gu ? item.deceased_name_gu : item.deceased_name_en}
                  </h3>
                  <p className="text-sm text-[#5A5A5A] mt-1">{item.family_name} · {formatDate(item.date_of_passing, lang)}</p>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Flame}
              title={lang === 'gu' ? 'કોઈ પ્રકાશિત શોક સંદેશ નથી' : 'No Verified Condolence Notices'}
              description={lang === 'gu' ? 'ચકાસાયેલ શોક સંદેશ અહીં પ્રદર્શિત થશે.' : 'Only admin-verified death announcements appear here.'}
              action={<Link to="/shok-sandesh"><Button variant="shok">Open Shok Sandesh</Button></Link>}
            />
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredNews.map((article) => (
              <Card key={article.id} className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge tone="gold">{article.category}</Badge>
                    <span className="text-xs text-[#4D5553]">{formatDate(article.published_at, lang)}</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#1E2423]">
                    {lang === 'gu' ? article.title_gu : article.title_en}
                  </h3>
                  <p className="mt-2 text-sm text-[#4D5553] leading-relaxed">
                    {lang === 'gu' ? article.summary_gu : article.summary_en}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#17413C] hover:underline">
                    {t(lang, 'readMore')} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <span className="text-xs text-[#4D5553]">{article.author_name}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 4: UPCOMING EVENTS */}
      <section className="bg-[#F2EDE2] border-y border-[#E4DDD0] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <SectionHeading
              align="left"
              eyebrow={lang === 'gu' ? 'કેલેન્ડર' : 'Samaj Calendar'}
              title={t(lang, 'sectionEventsTitle')}
              subtitle={t(lang, 'sectionEventsSub')}
            />
            <Link to="/events" className="shrink-0">
              <Button variant="outline">{t(lang, 'viewAll')} <ArrowRight className="h-4 w-4" /></Button>
            </Link>
          </div>
          {publishedEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedEvents.slice(0, 3).map((ev) => (
                <Card key={ev.id} className="overflow-hidden flex flex-col">
                  {ev.image_url && (
                    <img src={ev.image_url} alt={ev.title_en} loading="lazy" className="h-44 w-full object-cover" />
                  )}
                  <div className="p-5 flex-1 flex flex-col">
                    <Badge tone="burgundy" className="self-start capitalize">{ev.category.replace('_', ' ')}</Badge>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-[#1E2423]">
                      {lang === 'gu' ? ev.title_gu : ev.title_en}
                    </h3>
                    <div className="mt-3 space-y-1.5 text-sm text-[#4D5553]">
                      <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[#6F511C]" /> {formatDate(ev.event_date, lang)}</p>
                      <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-[#6F511C]" /> {ev.start_time}</p>
                      <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#6F511C]" /> {ev.venue}</p>
                    </div>
                    <div className="mt-auto pt-4 border-t border-[#E4DDD0] flex items-center gap-2">
                      <Link to="/events" className="flex-1"><Button size="sm" className="w-full">View Details</Button></Link>
                      <a
                        href={buildGoogleCalendarUrl({ title: ev.title_en, details: ev.description_en, location: ev.venue, date: ev.event_date, startTime: ev.start_time })}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Button size="sm" variant="secondary">{t(lang, 'addToCalendar')}</Button>
                      </a>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title={lang === 'gu' ? 'કોઈ આગામી કાર્યક્રમ પ્રકાશિત નથી' : 'No Published Events Yet'}
              description={lang === 'gu' ? 'સમિતિ દ્વારા મંજૂર થયેલા કાર્યક્રમો અહીં દેખાશે. તમે એડમિન પેનલમાંથી નવા કાર્યક્રમ ઉમેરી શકો છો.' : 'Approved community events published by the committee will appear here. Zero placeholder events are shown as live schedules.'}
              action={<Link to="/events"><Button variant="outline">{lang === 'gu' ? 'કાર્યક્રમ કેલેન્ડર ખોલો' : 'Open Events Calendar'}</Button></Link>}
            />
          )}
        </div>
      </section>

      {/* SECTION 5: RECENT INVITATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <SectionHeading
            align="left"
            eyebrow={lang === 'gu' ? 'ડિજિટલ આમંત્રણો' : 'Digital Circulation'}
            title={t(lang, 'sectionInvitationsTitle')}
            subtitle={t(lang, 'sectionInvitationsSub')}
          />
          <Link to="/invitations/new" className="shrink-0">
            <Button variant="gold">{t(lang, 'quickInvitation')}</Button>
          </Link>
        </div>
        {approvedInvitations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {approvedInvitations.slice(0, 4).map((inv) => {
              const url = `${window.location.origin}/invitations/${inv.slug}`;
              const wa = buildWhatsAppUrl(
                formatInvitationWhatsApp(
                  { title: inv.title_en, eventDate: inv.event_date, eventTime: inv.event_time, venue: inv.venue, hostName: inv.host_name, url },
                  lang
                )
              );
              return (
                <Card key={inv.id} className="overflow-hidden border-[#B98B3E]/40">
                  <div className="h-2 bg-[#17413C]" />
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="gold" className="capitalize">{inv.category.replace('_', ' ')}</Badge>
                      <span className="text-xs text-[#4D5553]">{formatDate(inv.event_date, lang)}</span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-[#17413C]">
                      {lang === 'gu' && inv.title_gu ? inv.title_gu : inv.title_en}
                    </h3>
                    <p className="mt-1 text-sm text-[#4D5553]">Hosted by {inv.host_name} · {inv.venue}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Link to={`/invitations/${inv.slug}`}><Button size="sm">Open Card & RSVP</Button></Link>
                      <a href={wa} target="_blank" rel="noreferrer">
                        <Button size="sm" variant="secondary"><Share2 className="h-4 w-4" /> WhatsApp</Button>
                      </a>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={MailOpen}
            title={lang === 'gu' ? 'કોઈ જાહેર આમંત્રણ ઉપલબ્ધ નથી' : 'No Public Invitations Published Yet'}
            description={lang === 'gu' ? 'સભ્યો લૉગિન કરીને આમંત્રણ પત્રિકા સબમિટ કરી શકે છે. સમિતિની મંજૂરી બાદ તે અહીં દેખાશે.' : 'Verified members can submit marriage, engagement, religious, or family invitations for committee review and WhatsApp circulation.'}
            action={<Link to="/invitations/new"><Button>{t(lang, 'quickInvitation')}</Button></Link>}
          />
        )}
      </section>

      {/* SECTION 6: COMMUNITY NEWS */}
      <section className="bg-heritage-pattern border-t border-[#E4DDD0] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={lang === 'gu' ? 'સમાજ લેખો' : 'Editorial & Updates'}
            title={t(lang, 'sectionNewsTitle')}
            subtitle={t(lang, 'sectionNewsSub')}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {publishedNews.slice(0, 2).map((n) => (
              <Card key={n.id} className="overflow-hidden flex flex-col">
                {n.cover_image_url && (
                  <img src={n.cover_image_url} alt={n.title_en} loading="lazy" className="h-52 w-full object-cover" />
                )}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-xs text-[#4D5553]">
                    <Badge tone="burgundy">{n.category}</Badge>
                    <span>{formatDate(n.published_at, lang)}</span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-semibold text-[#1E2423]">
                    {lang === 'gu' ? n.title_gu : n.title_en}
                  </h3>
                  <p className="mt-2 text-sm text-[#4D5553] leading-relaxed flex-1">
                    {lang === 'gu' ? n.summary_gu : n.summary_en}
                  </p>
                  <Link to="/news" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#17413C] hover:underline">
                    {t(lang, 'readMore')} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: OUR ORGANIZATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SectionHeading
          eyebrow={lang === 'gu' ? 'સંસ્થાકીય માળખું' : 'Institutional Heritage'}
          title={t(lang, 'sectionOrgTitle')}
          subtitle={t(lang, 'sectionOrgSub')}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.orgs.slice(0, 6).map((org) => (
            <Card key={org.id} className="p-5 hover:border-[#B98B3E] transition-colors">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 shrink-0 rounded-lg bg-[#17413C]/10 text-[#17413C] flex items-center justify-center">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[#1E2423] leading-snug">
                    {lang === 'gu' ? org.name_gu : org.name_en}
                  </h3>
                  <p className="mt-1 text-xs text-[#6F511C] font-medium">{org.city}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link to="/organization">
            <Button variant="outline">
              {lang === 'gu' ? 'તમામ ૨૨ સંલગ્ન ટ્રસ્ટો અને સંસ્થાઓ જુઓ' : 'View All 22 Affiliated Trusts & Institutions'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* SECTION 8: VERIFIED COMMUNITY STATISTICS */}
      <section className="bg-[#17413C] text-[#FCFAF5] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E6CE97] inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t(lang, 'sectionStatsTitle')}</span>
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-white">
              {lang === 'gu' ? 'પારદર્શક અને ચકાસાયેલ આંકડા' : 'Live Verified Database Counts'}
            </h2>
            <p className="mt-2 text-sm text-[#F2EDE2]/85">{t(lang, 'sectionStatsSub')}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: lang === 'gu' ? 'નોંધાયેલ પરિવારો' : 'Registered Families', value: verifiedFamiliesCount },
              { label: lang === 'gu' ? 'નોંધાયેલ સભ્યો' : 'Registered Members', value: verifiedMembersCount },
              { label: lang === 'gu' ? 'લગ્ન પ્રોફાઇલ્સ' : 'Matrimonial Profiles', value: verifiedMatCount },
              { label: lang === 'gu' ? 'સમાજ ઝોન' : 'Official Zones', value: OFFICIAL_ZONES.length },
              { label: lang === 'gu' ? 'આગામી કાર્યક્રમો' : 'Upcoming Events', value: publishedEvents.length },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                className={`rounded-xl border border-[#E6CE97]/30 bg-white/5 p-5 text-center ${idx === 4 ? 'col-span-2 md:col-span-1' : ''}`}
              >
                <div className="font-display text-3xl sm:text-4xl font-bold text-[#E6CE97]">{stat.value}</div>
                <div className="mt-1 text-xs sm:text-sm text-[#F2EDE2]/90">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Transparent Historical 2022 Printed Reference */}
          <div className="mt-8 rounded-xl border border-[#E6CE97]/25 bg-[#0F2E2A]/70 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm">
            <div className="flex items-start gap-3">
              <Database className="h-5 w-5 text-[#E6CE97] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#E6CE97]">{t(lang, 'historicalLabel')}</p>
                <p className="text-[#F2EDE2]/90 mt-0.5">
                  {lang === 'gu' ? (
                    <>
                      {HISTORICAL_2022_SUMMARY.edition_gu}:{' '}
                      <strong>{HISTORICAL_2022_SUMMARY.total_families.toLocaleString('en-IN')}</strong> પરિવારો ·{' '}
                      <strong>{HISTORICAL_2022_SUMMARY.total_members.toLocaleString('en-IN')}</strong> સભ્યો ({HISTORICAL_2022_SUMMARY.male.toLocaleString('en-IN')} પુ. / {HISTORICAL_2022_SUMMARY.female.toLocaleString('en-IN')} સ્ત્રી) — ૧૦ ઝોન. ઉપરના આંકડા ચકાસાયેલ ડેટાબેઝ રેકોર્ડમાંથી આપમેળે અપડેટ થાય છે.
                    </>
                  ) : (
                    <>
                      {HISTORICAL_2022_SUMMARY.edition_en}:{' '}
                      <strong>{HISTORICAL_2022_SUMMARY.total_families.toLocaleString()}</strong> families ·{' '}
                      <strong>{HISTORICAL_2022_SUMMARY.total_members.toLocaleString()}</strong> members ({HISTORICAL_2022_SUMMARY.male.toLocaleString()} M / {HISTORICAL_2022_SUMMARY.female.toLocaleString()} F) across 10 zones. Live database counts above update automatically as records are verified &amp; imported.
                    </>
                  )}
                </p>
              </div>
            </div>
            <Link to="/about" className="shrink-0 text-[#E6CE97] font-semibold underline underline-offset-4">
              {lang === 'gu' ? 'વિગત જુઓ' : 'Zone Breakdown'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
