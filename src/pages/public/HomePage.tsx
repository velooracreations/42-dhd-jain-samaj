import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Users,
  GitBranch,
  Heart,
  MailOpen,
  Flame,
  CalendarDays,
  GraduationCap,
  Download,
  Building2,
  MapPin,
  Share2,
  Bell,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { HISTORICAL_2022_SUMMARY, OFFICIAL_ZONES, ORG_CONTACT } from '@/lib/verifiedData';
import { buildGoogleCalendarUrl, buildWhatsAppUrl, formatDate, formatInvitationWhatsApp } from '@/lib/utils';
import { Button } from '@/components/ui/Primitives';

export function HomePage() {
  const { lang, state } = useApp();
  const [noticeTab, setNoticeTab] = useState<'all' | 'notices' | 'education' | 'shok'>('all');

  const approvedInvitations = state.invitations.filter((i) => i.status === 'approved' && i.visibility === 'public');
  const approvedShok = state.shokSandesh.filter((s) => s.status === 'approved' && s.visibility === 'public');
  const publishedEvents = state.events.filter((e) => e.status === 'published');
  const publishedNews = state.news.filter((n) => n.status === 'published');

  const verifiedFamiliesCount = state.families.filter((f) => f.verification_status === 'verified').length;
  const verifiedMembersCount = state.members.filter((m) => m.status === 'verified').length;
  const verifiedMatCount = state.matrimonialProfiles.filter((p) => p.status === 'verified').length;

  const services = [
    { label: lang === 'gu' ? 'ઈ‑વસ્તીપત્રક' : 'E‑Vastipatrak', sub: lang === 'gu' ? 'પરિવાર ડિરેક્ટરી' : 'Member Directory', to: '/directory', icon: Users },
    { label: lang === 'gu' ? 'પરિવાર વૃક્ષ' : 'Family Tree', sub: lang === 'gu' ? 'બહુ-પેઢી વંશાવળી' : 'Multi-Gen Lineage', to: '/family-tree', icon: GitBranch },
    { label: lang === 'gu' ? 'લગ્ન પરિચય' : 'Matrimonial', sub: lang === 'gu' ? 'ખાનગી અને ચકાસાયેલ' : 'Verified & Private', to: '/matrimonial', icon: Heart },
    { label: lang === 'gu' ? 'આમંત્રણો' : 'Invitations', sub: lang === 'gu' ? 'RSVP અને શેર' : 'Share & RSVP', to: '/invitations', icon: MailOpen },
    { label: lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh', sub: lang === 'gu' ? 'બેસણું સૂચનાઓ' : 'Condolence Notices', to: '/shok-sandesh', icon: Flame, calm: true },
    { label: lang === 'gu' ? 'કાર્યક્રમો' : 'Events', sub: lang === 'gu' ? 'સમાજ કેલેન્ડર' : 'Samaj Calendar', to: '/events', icon: CalendarDays },
    { label: lang === 'gu' ? 'શિષ્યવૃત્તિ' : 'Scholarships', sub: lang === 'gu' ? 'કેળવણી અને સહાય' : 'Education & Aid', to: '/scholarships', icon: GraduationCap },
    { label: lang === 'gu' ? 'ડાઉનલોડ' : 'Downloads', sub: lang === 'gu' ? 'ફોર્મ અને PDF' : 'Forms & Bandharan', to: '/downloads', icon: Download },
  ];

  const noticeItems =
    noticeTab === 'all'
      ? publishedNews
      : noticeTab === 'notices'
      ? publishedNews.filter((n) => n.category === 'Important Announcements')
      : noticeTab === 'education'
      ? publishedNews.filter((n) => n.category === 'Educational Updates')
      : [];

  const topZones = OFFICIAL_ZONES.slice(0, 6);
  const maxZoneFam = topZones[0]?.historical_2022_families || 354;

  return (
    <div className="bg-white text-[#211B19]">
      {/* 1. MODERN INSTITUTIONAL SPLIT HERO — Clean photography, concise mobile copy */}
      <section className="bg-[#F8F5F0] border-b border-[#E6DED4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-5 animate-hero-in">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8B3A2B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C59643]" aria-hidden="true" />
                <span>{lang === 'gu' ? '૪૨ દ.હુ. જૈન ચોખલા પંચ' : '42 DHD Jain Chokhla Panch'}</span>
              </p>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-[-0.02em] leading-[1.1] text-[#211B19]">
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

              {/* Ultra-concise on mobile, complete institutional intro on sm+ */}
              <p className="sm:hidden text-[15px] text-[#5A504B] leading-relaxed">
                {lang === 'gu'
                  ? 'સમાજના પરિવારો, વંશાવળી અને સેવાઓ માટેનું સત્તાવાર ડિજિટલ મંચ.'
                  : 'Official digital platform for families, lineage, and Samaj services.'}
              </p>
              <p className="hidden sm:block text-base lg:text-[17px] text-[#5A504B] leading-relaxed max-w-xl">
                {lang === 'gu'
                  ? 'શ્રી બેતાલીસ દશા હુમ્મડ દિગંબર જૈન ચોખલા પંચ — ઈ\u2011વસ્તીપત્રક, પરિવાર વૃક્ષ, લગ્ન પરિચય, આમંત્રણો અને શૈક્ષણિક સહાય માટે એક જ વિશ્વસનીય ડિજિટલ મંચ.'
                  : 'The unified community portal of Shree Betalis Dasha Hummad Digamber Jain Chokhla Panch — built for verified family records, lineage, matrimonial, invitations, and education.'}
              </p>

              <div className="pt-1 flex flex-row flex-wrap gap-3">
                <Link to="/directory" className="flex-1 sm:flex-none">
                  <Button size="lg" className="w-full sm:w-auto">
                    {lang === 'gu' ? 'ઈ\u2011વસ્તીપત્રક' : 'E\u2011Vastipatrak'}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/login" className="flex-1 sm:flex-none">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto bg-white">
                    {t(lang, 'heroCtaLogin')}
                  </Button>
                </Link>
              </div>

              {/* Clean mini trust strip (desktop & tablet only to keep mobile crisp) */}
              <div className="hidden sm:flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-[#E6DED4] text-xs font-medium text-[#5A504B]">
                <span><strong className="text-[#211B19] font-mono">10</strong> {lang === 'gu' ? 'સત્તાવાર ઝોન' : 'Official Zones'}</span>
                <span><strong className="text-[#211B19] font-mono">22</strong> {lang === 'gu' ? 'સંલગ્ન ટ્રસ્ટો' : 'Affiliated Trusts'}</span>
                <span><strong className="text-[#211B19] font-mono">1,001</strong> {lang === 'gu' ? 'પરિવારો (૨૦૨૨ બુક)' : 'Families (2022 Book)'}</span>
              </div>
            </div>

            {/* Right Real Photography Column */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-[#E6DED4] bg-white shadow-[0_12px_36px_rgba(33,27,25,0.08)]">
                <img
                  src="/images/hero-heritage.webp"
                  alt="White marble Digambar Jain temple archway at golden sunrise"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full aspect-[16/10] lg:aspect-[5/4] object-cover"
                />
                <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-white border-t border-[#E6DED4] flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-[#211B19] truncate">
                    {lang === 'gu' ? ORG_CONTACT.full_trust_gu : 'Shree 42 DHD Jain Mumukshu Samaj Trust'}
                  </span>
                  <span className="font-mono text-[#825D1F] uppercase tracking-wider shrink-0">
                    {lang === 'gu' ? 'અમદાવાદ' : 'Ahmedabad HQ'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SYMMETRIC 8-TILE SERVICE HUB (2×4 compact mobile, 4×2 desktop) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-5 sm:mb-8">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#825D1F]">
              {lang === 'gu' ? 'ઝડપી સેવાઓ' : 'Portal Services'}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#211B19]">
              {lang === 'gu' ? 'ડિજિટલ સેવા કેન્દ્ર' : 'Community Services'}
            </h2>
          </div>
          <Link to="/about" className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-[#8B3A2B] hover:underline">
            {lang === 'gu' ? 'સમાજ પરિચય' : 'About Samaj'} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {services.map((svc) => {
            const Icon = svc.icon;
            return (
              <Link
                key={svc.to}
                to={svc.to}
                className="group rounded-xl bg-white border border-[#E6DED4] p-4 sm:p-5 hover:border-[#8B3A2B] hover:shadow-[0_6px_20px_rgba(139,58,43,0.08)] transition-all flex items-center sm:items-start gap-3 min-h-[68px] sm:min-h-[96px]"
              >
                <div
                  className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    svc.calm
                      ? 'bg-[#EBEAE6] text-[#1F1F1F]'
                      : 'bg-[#8B3A2B]/[0.08] text-[#8B3A2B] group-hover:bg-[#8B3A2B] group-hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm sm:text-base text-[#211B19] leading-snug">
                    {svc.label}
                  </h3>
                  <p className="hidden sm:block mt-0.5 text-xs text-[#5A504B]">{svc.sub}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. LIVE NOTICE BOARD + FEATURED STORY (Asymmetric Modern Portal Split) */}
      <section className="bg-[#F8F5F0] border-y border-[#E6DED4] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Notice Board Panel */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-2xl overflow-hidden bg-white border border-[#E6DED4] flex-1 flex flex-col">
              <div className="bg-[#8B3A2B] text-white px-5 py-4 flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#E9CA88]" />
                  <span>{lang === 'gu' ? 'તાજેતરની સૂચનાઓ' : 'Notice Board'}</span>
                </h2>
                <Link to="/news" className="text-xs font-medium text-[#E9CA88] hover:underline">
                  {t(lang, 'viewAll')}
                </Link>
              </div>

              <div className="flex border-b border-[#E6DED4] bg-[#F8F5F0]/60 text-xs font-medium overflow-x-auto">
                {[
                  { id: 'all', label: lang === 'gu' ? 'બધું' : 'All' },
                  { id: 'notices', label: lang === 'gu' ? 'નોટિસ' : 'Notices' },
                  { id: 'education', label: lang === 'gu' ? 'શિક્ષણ' : 'Education' },
                  { id: 'shok', label: lang === 'gu' ? 'શોક સંદેશ' : 'Shok' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setNoticeTab(tab.id as typeof noticeTab)}
                    className={`flex-1 whitespace-nowrap px-3 py-2.5 border-b-2 cursor-pointer transition-colors ${
                      noticeTab === tab.id
                        ? 'border-[#8B3A2B] text-[#8B3A2B] bg-white'
                        : 'border-transparent text-[#5A504B] hover:text-[#211B19]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-[#E6DED4] p-2 sm:p-3 flex-1">
                {noticeTab === 'shok' ? (
                  approvedShok.length > 0 ? (
                    approvedShok.map((item) => (
                      <Link key={item.id} to={`/shok-sandesh/${item.slug}`} className="block p-3 rounded-lg hover:bg-[#F8F5F0]">
                        <p className="text-xs font-mono text-[#555555]">{formatDate(item.date_of_passing, lang)}</p>
                        <p className="mt-0.5 text-sm font-semibold text-[#1F1F1F]">
                          {lang === 'gu' && item.deceased_name_gu ? item.deceased_name_gu : item.deceased_name_en}
                        </p>
                      </Link>
                    ))
                  ) : (
                    <div className="p-5 text-center space-y-2">
                      <p className="text-sm text-[#5A504B]">
                        {lang === 'gu' ? 'કોઈ પ્રકાશિત શોક સંદેશ નથી.' : 'No verified condolence notices published.'}
                      </p>
                      <Link to="/shok-sandesh" className="inline-block text-xs font-semibold text-[#8B3A2B] hover:underline">
                        {lang === 'gu' ? 'શોક સંદેશ ખોલો →' : 'Open Shok Sandesh →'}
                      </Link>
                    </div>
                  )
                ) : noticeItems.length > 0 ? (
                  noticeItems.map((n) => (
                    <Link key={n.id} to="/news" className="block p-3 rounded-lg hover:bg-[#F8F5F0] transition-colors">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#825D1F]">
                        <span className="truncate">{n.category}</span>
                        <span className="text-[#5A504B] shrink-0">{formatDate(n.published_at, lang)}</span>
                      </div>
                      <h3 className="mt-1 text-sm font-semibold text-[#211B19] leading-snug">
                        {lang === 'gu' ? n.title_gu : n.title_en}
                      </h3>
                      <p className="hidden sm:block mt-1 text-xs text-[#5A504B] line-clamp-2">
                        {lang === 'gu' ? n.summary_gu : n.summary_en}
                      </p>
                    </Link>
                  ))
                ) : (
                  <p className="p-5 text-sm text-[#5A504B] text-center">{t(lang, 'noRecords')}</p>
                )}
              </div>
            </div>
          </div>

          {/* Featured News Cards */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#211B19]">
                {lang === 'gu' ? 'સમાજ સમાચાર' : 'Community News'}
              </h2>
              <Link to="/news" className="text-sm font-semibold text-[#8B3A2B] hover:underline shrink-0">
                {t(lang, 'viewAll')} →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publishedNews.slice(0, 2).map((n) => (
                <article key={n.id} className="rounded-2xl overflow-hidden bg-white border border-[#E6DED4] flex flex-col">
                  {n.cover_image_url && (
                    <img
                      src={n.cover_image_url}
                      alt={lang === 'gu' ? n.title_gu : n.title_en}
                      loading="lazy"
                      decoding="async"
                      className="w-full aspect-[16/10] object-cover"
                    />
                  )}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col">
                    <p className="text-[11px] font-mono text-[#825D1F]">{formatDate(n.published_at, lang)}</p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-[#211B19] leading-snug">
                      {lang === 'gu' ? n.title_gu : n.title_en}
                    </h3>
                    <p className="hidden sm:block mt-2 text-sm text-[#5A504B] line-clamp-2 flex-1">
                      {lang === 'gu' ? n.summary_gu : n.summary_en}
                    </p>
                    <Link to="/news" className="mt-3 text-xs font-semibold text-[#8B3A2B] hover:underline inline-flex items-center gap-1">
                      {t(lang, 'readMore')} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. UPCOMING EVENTS & RECENT INVITATIONS (Compact clean split) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6DED4] mb-4">
              <h2 className="font-display text-2xl font-bold text-[#211B19]">{t(lang, 'sectionEventsTitle')}</h2>
              <Link to="/events" className="text-sm font-semibold text-[#8B3A2B] hover:underline">{t(lang, 'viewAll')}</Link>
            </div>
            {publishedEvents.length > 0 ? (
              <div className="space-y-3">
                {publishedEvents.slice(0, 3).map((ev) => (
                  <div key={ev.id} className="rounded-xl bg-[#F8F5F0] border border-[#E6DED4] p-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-[#8B3A2B]">{formatDate(ev.event_date, lang)} · {ev.start_time}</p>
                      <h3 className="mt-1 font-semibold text-sm sm:text-base text-[#211B19]">{lang === 'gu' ? ev.title_gu : ev.title_en}</h3>
                      <p className="mt-0.5 text-xs text-[#5A504B] flex items-center gap-1"><MapPin className="h-3.5 w-3.5 shrink-0" /> {ev.venue}</p>
                    </div>
                    <a
                      href={buildGoogleCalendarUrl({ title: ev.title_en, details: ev.description_en, location: ev.venue, date: ev.event_date, startTime: ev.start_time })}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#8B3A2B] hover:underline shrink-0"
                    >
                      + Cal
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-[#F8F5F0] border border-[#E6DED4] p-5 flex items-center justify-between gap-4">
                <p className="text-sm text-[#5A504B]">{lang === 'gu' ? 'કોઈ આગામી કાર્યક્રમ નથી.' : 'No upcoming events published.'}</p>
                <Link to="/events" className="text-sm font-semibold text-[#8B3A2B] shrink-0">{lang === 'gu' ? 'જુઓ →' : 'Calendar →'}</Link>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6DED4] mb-4">
              <h2 className="font-display text-2xl font-bold text-[#211B19]">{t(lang, 'sectionInvitationsTitle')}</h2>
              <Link to="/invitations/new" className="text-sm font-semibold text-[#8B3A2B] hover:underline">
                {lang === 'gu' ? '+ મોકલો' : '+ Submit'}
              </Link>
            </div>
            {approvedInvitations.length > 0 ? (
              <div className="space-y-3">
                {approvedInvitations.slice(0, 3).map((inv) => {
                  const url = `${window.location.origin}/invitations/${inv.slug}`;
                  const wa = buildWhatsAppUrl(
                    formatInvitationWhatsApp(
                      { title: inv.title_en, eventDate: inv.event_date, eventTime: inv.event_time, venue: inv.venue, hostName: inv.host_name, url },
                      lang
                    )
                  );
                  return (
                    <div key={inv.id} className="rounded-xl bg-[#F8F5F0] border border-[#E6DED4] p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-[#825D1F]">{formatDate(inv.event_date, lang)} · {inv.city}</p>
                        <Link to={`/invitations/${inv.slug}`} className="mt-1 block font-semibold text-sm sm:text-base text-[#211B19] hover:text-[#8B3A2B]">
                          {lang === 'gu' && inv.title_gu ? inv.title_gu : inv.title_en}
                        </Link>
                      </div>
                      <a href={wa} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[#8B3A2B] inline-flex items-center gap-1 shrink-0">
                        <Share2 className="h-3.5 w-3.5" /> WA
                      </a>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl bg-[#F8F5F0] border border-[#E6DED4] p-5 flex items-center justify-between gap-4">
                <p className="text-sm text-[#5A504B]">{lang === 'gu' ? 'કોઈ જાહેર આમંત્રણ નથી.' : 'No public invitations yet.'}</p>
                <Link to="/invitations/new" className="text-sm font-semibold text-[#8B3A2B] shrink-0">{lang === 'gu' ? 'મોકલો →' : 'Share →'}</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. AFFILIATED TRUSTS PREVIEW (Compact 4 on mobile, 6 on desktop) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#825D1F]">
              {lang === 'gu' ? 'સંસ્થાઓ' : 'Institutions'}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#211B19]">
              {lang === 'gu' ? '૨૨ સંલગ્ન ટ્રસ્ટો' : 'Affiliated Trusts'}
            </h2>
          </div>
          <Link to="/organization" className="text-sm font-semibold text-[#8B3A2B] hover:underline shrink-0">
            {lang === 'gu' ? 'તમામ ૨૨ →' : 'All 22 →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {state.orgs.slice(0, 6).map((org, idx) => (
            <div
              key={org.id}
              className={`rounded-xl border border-[#E6DED4] bg-white p-4 items-start gap-3 ${idx >= 4 ? 'hidden sm:flex' : 'flex'}`}
            >
              <Building2 className="h-4 w-4 text-[#8B3A2B] shrink-0 mt-1" />
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#211B19] leading-snug line-clamp-2">
                  {lang === 'gu' ? org.name_gu : org.name_en}
                </h3>
                <p className="mt-1 text-xs font-mono text-[#825D1F]">{org.city}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. DEEP SANDSTONE VERIFIED STATISTICS BAND */}
      <section className="bg-[#5C2218] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6">
            {[
              { label: lang === 'gu' ? 'પરિવારો' : 'Verified Families', value: verifiedFamiliesCount },
              { label: lang === 'gu' ? 'સભ્યો' : 'Verified Members', value: verifiedMembersCount },
              { label: lang === 'gu' ? 'લગ્ન પ્રોફાઇલ' : 'Matrimonial', value: verifiedMatCount },
              { label: lang === 'gu' ? 'સમાજ ઝોન' : 'Zones', value: OFFICIAL_ZONES.length },
              { label: lang === 'gu' ? 'કાર્યક્રમો' : 'Events', value: publishedEvents.length },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                className={`rounded-xl border border-white/15 bg-white/[0.06] p-4 text-center ${idx === 4 ? 'col-span-2 md:col-span-1' : ''}`}
              >
                <div className="font-display text-3xl sm:text-4xl font-bold text-[#E9CA88] tabular-nums">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs text-[#F1DFD6]">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#E9CA88]">
                {t(lang, 'historicalLabel')}
              </p>
              <p className="mt-1 text-sm text-[#F1DFD6]">
                <strong className="text-white">{HISTORICAL_2022_SUMMARY.total_families.toLocaleString()}</strong>{' '}
                {lang === 'gu' ? 'પરિવારો' : 'families'} ·{' '}
                <strong className="text-white">{HISTORICAL_2022_SUMMARY.total_members.toLocaleString()}</strong>{' '}
                {lang === 'gu' ? 'સભ્યો (૨૦૨૨ પુસ્તક સંદર્ભ)' : 'members (2022 book reference)'}
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
              {topZones.map((z, idx) => (
                <div key={z.slug} className={`items-center gap-3 ${idx >= 4 ? 'hidden sm:flex' : 'flex'}`}>
                  <span className="w-24 truncate text-[#F8F5F0]">{lang === 'gu' ? z.name_gu : z.name_en}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div className="h-full bg-[#C59643]" style={{ width: `${Math.max(10, Math.round((z.historical_2022_families / maxZoneFam) * 100))}%` }} />
                  </div>
                  <span className="w-8 text-right font-mono text-[#E9CA88]">{z.historical_2022_families}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
