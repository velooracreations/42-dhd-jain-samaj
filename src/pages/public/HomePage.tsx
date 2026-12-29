import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Share2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { HISTORICAL_2022_SUMMARY, OFFICIAL_ZONES, ORG_CONTACT } from '@/lib/verifiedData';
import { buildGoogleCalendarUrl, buildWhatsAppUrl, formatDate, formatInvitationWhatsApp } from '@/lib/utils';
import { Button } from '@/components/ui/Primitives';

export function HomePage() {
  const { lang, state } = useApp();
  const [noticeFilter, setNoticeFilter] = useState<'all' | 'Important Announcements' | 'Educational Updates' | 'shok'>('all');

  const approvedInvitations = state.invitations.filter((i) => i.status === 'approved' && i.visibility === 'public');
  const approvedShok = state.shokSandesh.filter((s) => s.status === 'approved' && s.visibility === 'public');
  const publishedEvents = state.events.filter((e) => e.status === 'published');
  const publishedNews = state.news.filter((n) => n.status === 'published');

  // Strict honesty: live DB counts come exclusively from verified records
  const verifiedFamiliesCount = state.families.filter((f) => f.verification_status === 'verified').length;
  const verifiedMembersCount = state.members.filter((m) => m.status === 'verified').length;
  const verifiedMatCount = state.matrimonialProfiles.filter((p) => p.status === 'verified').length;

  const featuredStory = publishedNews[0];
  const noticeList =
    noticeFilter === 'all' || noticeFilter === 'shok'
      ? publishedNews
      : publishedNews.filter((n) => n.category === noticeFilter);

  const indexLinks = [
    { label: lang === 'gu' ? 'ઈ‑વસ્તીપત્રક' : 'E‑Vastipatrak', to: '/directory' },
    { label: lang === 'gu' ? 'પરિવાર વૃક્ષ' : 'Family Tree', to: '/family-tree' },
    { label: lang === 'gu' ? 'લગ્ન પરિચય' : 'Matrimonial', to: '/matrimonial' },
    { label: lang === 'gu' ? 'આમંત્રણો' : 'Invitations', to: '/invitations' },
    { label: lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh', to: '/shok-sandesh' },
    { label: lang === 'gu' ? 'શિષ્યવૃત્તિ' : 'Scholarships', to: '/scholarships' },
    { label: lang === 'gu' ? 'ડાઉનલોડ' : 'Downloads', to: '/downloads' },
  ];

  // Top 6 zones for honest proportional historical bar (2022 printed book)
  const topZones = OFFICIAL_ZONES.slice(0, 6);
  const maxZoneFam = topZones[0]?.historical_2022_families || 354;

  return (
    <div className="bg-[#FCFAF5] text-[#19201F]">
      {/* 1. EDITORIAL HERITAGE HERO — Mobile-first framing & clear background artwork */}
      <section className="relative bg-[#FCFAF5] overflow-hidden">
        <div className="relative min-h-[520px] sm:min-h-[560px] lg:min-h-[620px] flex flex-col justify-between">
          {/* Full-bleed background illustration sitting behind the hero typography */}
          <img
            src="/images/hero-vignette.webp"
            alt="Watercolor landscape of white marble Digambar Jain temple domes in Gujarat and a multi-generational family walking toward sunrise"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[42%_bottom] sm:object-bottom mix-blend-multiply pointer-events-none select-none"
          />
          {/* Stronger alabaster top wash on mobile for crisp readability, gentler on desktop */}
          <div
            className="absolute inset-0 pointer-events-none sm:hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(252,250,245,0.95) 0%, rgba(252,250,245,0.88) 46%, rgba(252,250,245,0.22) 76%, rgba(252,250,245,0.0) 100%)',
            }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 pointer-events-none hidden sm:block"
            style={{
              background:
                'linear-gradient(180deg, rgba(252,250,245,0.88) 0%, rgba(252,250,245,0.68) 40%, rgba(252,250,245,0.12) 72%, rgba(252,250,245,0.0) 100%)',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-9 sm:pt-16 lg:pt-20 pb-40 sm:pb-48 lg:pb-56">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-end">
              <div className="lg:col-span-7 animate-hero-in">
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#6F511C] mb-3 sm:mb-4">
                  {lang === 'gu'
                    ? 'શ્રી બેતાલીસ દશા હુમ્મડ દિગંબર જૈન ચોખલા પંચ'
                    : 'Est. Community Trust · Gujarat & Maharashtra'}
                </p>
                <h1 className="font-display text-[34px] sm:text-6xl lg:text-[66px] font-medium tracking-[-0.025em] leading-[1.08] text-[#0F2E2A]">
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
              </div>

              <div className="lg:col-span-5 lg:pb-2 animate-hero-in space-y-5">
                <p className="text-[15px] sm:text-[17px] text-[#283130] leading-[1.65] max-w-md">
                  {lang === 'gu'
                    ? '૪૨ દશા હુમ્મડ દિગંબર જૈન સમાજનું સત્તાવાર ડિજિટલ પ્લેટફોર્મ — ઈ\u2011વસ્તીપત્રક, પરિવાર વૃક્ષ, લગ્ન પરિચય, આમંત્રણો અને શૈક્ષણિક સહાય માટે એક જ વિશ્વસનીય સ્થળ.'
                    : 'The official digital registry and community house of the 42 Dasha Hummad Digambar Jain Samaj — built to keep verified family records, lineage, matrimonial introductions, and welfare notices accessible across generations.'}
                </p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4">
                  <Link to="/directory" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto">
                      {lang === 'gu' ? 'ઈ\u2011વસ્તીપત્રક ખોલો' : 'Enter E\u2011Vastipatrak'}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <div className="flex items-center justify-center sm:justify-start gap-6 pt-1 sm:pt-0">
                    <Link
                      to="/login"
                      className="text-sm font-medium text-[#17413C] border-b border-[#17413C]/50 hover:border-[#17413C] py-1 transition-colors"
                    >
                      {t(lang, 'heroCtaLogin')}
                    </Link>
                    <Link
                      to="/matrimonial"
                      className="text-sm font-medium text-[#283130] hover:text-[#17413C] py-1 transition-colors"
                    >
                      {lang === 'gu' ? 'લગ્ન પરિચય' : 'Matrimonial'}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. SERVICE DIRECTORY BAR — Touch-friendly 2-col grid on mobile, ruled horizontal bar on desktop */}
        <nav
          aria-label={lang === 'gu' ? 'ઝડપી સેવાઓ' : 'Quick service index'}
          className="relative z-10 border-y border-[#DBD4C6] bg-[#FCFAF5]/95 backdrop-blur-sm"
        >
          <div className="max-w-7xl mx-auto px-0 md:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:flex md:items-center divide-x divide-y md:divide-y-0 divide-[#DBD4C6]">
              {indexLinks.map((item, idx) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap px-4 md:px-5 py-3.5 md:py-4 text-sm font-medium text-[#19201F] hover:text-[#17413C] hover:bg-[#F3EEE3]/70 transition-colors flex items-center justify-between md:justify-start gap-1.5 min-h-[48px] ${
                    idx === indexLinks.length - 1 ? 'col-span-2 md:col-span-1' : ''
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#6F511C] opacity-75 shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </nav>
      </section>

      {/* 3. ASYMMETRIC EDITORIAL SPREAD — Featured Update & Community Dispatches */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DBD4C6]">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#6F511C]">
              {lang === 'gu' ? 'સમાજ પ્રકાશન' : 'Dispatches & Notices'}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0F2E2A]">
              {t(lang, 'sectionAnnouncementsTitle')}
            </h2>
          </div>
          <div className="flex flex-wrap gap-5 text-sm">
            {[
              { id: 'all', label: lang === 'gu' ? 'બધું' : 'All' },
              { id: 'Important Announcements', label: lang === 'gu' ? 'સૂચનાઓ' : 'Notices' },
              { id: 'Educational Updates', label: lang === 'gu' ? 'શિક્ષણ' : 'Education' },
              { id: 'shok', label: lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setNoticeFilter(tab.id as typeof noticeFilter)}
                className={`pb-1.5 border-b-2 transition-colors cursor-pointer font-medium ${
                  noticeFilter === tab.id
                    ? 'border-[#17413C] text-[#0F2E2A]'
                    : 'border-transparent text-[#4C5452] hover:text-[#17413C]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left 7 cols — Featured Editorial Piece */}
          {featuredStory && (
            <article className="lg:col-span-7">
              {featuredStory.cover_image_url && (
                <Link to="/news" className="block overflow-hidden bg-[#F3EEE3]">
                  <img
                    src={featuredStory.cover_image_url}
                    alt={lang === 'gu' ? featuredStory.title_gu : featuredStory.title_en}
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-[16/10] object-cover hover:scale-[1.015] transition-transform duration-500"
                  />
                </Link>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-mono text-[#6F511C]">
                <span className="uppercase tracking-[0.08em]">{featuredStory.category}</span>
                <span className="text-[#DBD4C6]">|</span>
                <span className="text-[#4C5452]">{formatDate(featuredStory.published_at, lang)}</span>
              </div>
              <h3 className="mt-3 font-display text-2xl sm:text-4xl font-medium leading-[1.18] tracking-[-0.015em] text-[#19201F]">
                <Link to="/news" className="hover:text-[#17413C] transition-colors">
                  {lang === 'gu' ? featuredStory.title_gu : featuredStory.title_en}
                </Link>
              </h3>
              <p className="mt-3 text-base text-[#4C5452] leading-relaxed max-w-2xl">
                {lang === 'gu' ? featuredStory.summary_gu : featuredStory.summary_en}
              </p>
              <Link
                to="/news"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#17413C] hover:underline underline-offset-4"
              >
                {t(lang, 'readMore')} <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          )}

          {/* Right 5 cols — Ruled Ledger List */}
          <div className="lg:col-span-5 lg:border-l lg:border-[#DBD4C6] lg:pl-10">
            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#4C5452] pb-3 border-b border-[#DBD4C6]">
              {noticeFilter === 'shok'
                ? (lang === 'gu' ? 'શોક સંદેશ નોંધ' : 'Condolence Ledger')
                : (lang === 'gu' ? 'તાજેતરની નોંધ' : 'Latest Ledger')}
            </h3>

            {noticeFilter === 'shok' ? (
              approvedShok.length > 0 ? (
                <div className="divide-y divide-[#DBD4C6]">
                  {approvedShok.map((item) => (
                    <Link key={item.id} to={`/shok-sandesh/${item.slug}`} className="block py-5 group">
                      <p className="text-xs font-mono text-[#555555]">{formatDate(item.date_of_passing, lang)}</p>
                      <p className="mt-1 font-display text-xl font-medium text-[#1F1F1F] group-hover:underline">
                        {lang === 'gu' && item.deceased_name_gu ? item.deceased_name_gu : item.deceased_name_en}
                      </p>
                      <p className="mt-0.5 text-sm text-[#555555]">{item.family_name}</p>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-8 space-y-3">
                  <p className="text-sm text-[#4C5452] leading-relaxed">
                    {lang === 'gu'
                      ? 'હાલમાં કોઈ ચકાસાયેલ શોક સંદેશ પ્રકાશિત નથી.'
                      : 'No verified condolence notices are currently published.'}
                  </p>
                  <Link to="/shok-sandesh" className="inline-flex items-center gap-1 text-sm font-medium text-[#19201F] underline underline-offset-4">
                    {lang === 'gu' ? 'શોક સંદેશ વિભાગ ખોલો' : 'Open Shok Sandesh Desk'}
                  </Link>
                </div>
              )
            ) : (
              <div className="divide-y divide-[#DBD4C6]">
                {noticeList.map((article) => (
                  <article key={article.id} className="py-5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#6F511C]">
                      <span>{article.category}</span>
                      <span className="text-[#4C5452]">{formatDate(article.published_at, lang)}</span>
                    </div>
                    <h4 className="mt-2 font-display text-xl font-medium leading-snug text-[#19201F]">
                      <Link to="/news" className="hover:text-[#17413C] transition-colors">
                        {lang === 'gu' ? article.title_gu : article.title_en}
                      </Link>
                    </h4>
                    <p className="mt-1.5 text-sm text-[#4C5452] leading-relaxed line-clamp-2">
                      {lang === 'gu' ? article.summary_gu : article.summary_en}
                    </p>
                  </article>
                ))}
                <div className="pt-5">
                  <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#17413C] hover:underline underline-offset-4">
                    {lang === 'gu' ? 'તમામ સમાચાર જુઓ' : 'Browse All News & Articles'} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. OPEN DUAL-COLUMN DESK: Events Calendar & Digital Invitations */}
      <section className="bg-[#F3EEE3] border-y border-[#DBD4C6] py-16 lg:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-14">
          {/* Calendar Column */}
          <div>
            <div className="flex items-end justify-between gap-4 pb-4 border-b border-[#C9C1B2]">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#6F511C]">
                  {lang === 'gu' ? 'કાર્યક્રમો' : 'Calendar'}
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-medium text-[#0F2E2A]">
                  {t(lang, 'sectionEventsTitle')}
                </h2>
              </div>
              <Link to="/events" className="text-sm font-medium text-[#17413C] hover:underline underline-offset-4 shrink-0">
                {t(lang, 'viewAll')}
              </Link>
            </div>

            {publishedEvents.length > 0 ? (
              <div className="divide-y divide-[#C9C1B2]">
                {publishedEvents.slice(0, 4).map((ev) => (
                  <div key={ev.id} className="py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-mono text-[#6F511C] flex items-center gap-2">
                        <CalendarDays className="h-3.5 w-3.5" />
                        <span>{formatDate(ev.event_date, lang)} · {ev.start_time}</span>
                      </p>
                      <h3 className="font-display text-xl font-medium text-[#19201F]">
                        {lang === 'gu' ? ev.title_gu : ev.title_en}
                      </h3>
                      <p className="text-sm text-[#4C5452] flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0" /> {ev.venue}
                      </p>
                    </div>
                    <a
                      href={buildGoogleCalendarUrl({ title: ev.title_en, details: ev.description_en, location: ev.venue, date: ev.event_date, startTime: ev.start_time })}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#17413C] hover:underline underline-offset-4 shrink-0"
                    >
                      {t(lang, 'addToCalendar')} →
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 border-b border-[#C9C1B2] space-y-4">
                <p className="text-sm text-[#4C5452] leading-relaxed">
                  {lang === 'gu'
                    ? 'સમિતિ દ્વારા મંજૂર થયેલા આગામી કાર્યક્રમો અહીં નોંધાશે. હાલમાં કોઈ કાર્યક્રમ પ્રકાશિત નથી.'
                    : 'No upcoming community events are currently scheduled in the verified database. Approved gatherings appear here automatically.'}
                </p>
                <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#17413C] hover:underline underline-offset-4">
                  {lang === 'gu' ? 'કાર્યક્રમ કેલેન્ડર ખોલો' : 'Open Events Calendar'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Invitations Column */}
          <div>
            <div className="flex items-end justify-between gap-4 pb-4 border-b border-[#C9C1B2]">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#6F511C]">
                  {lang === 'gu' ? 'આમંત્રણ પત્રિકા' : 'Circulation'}
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-medium text-[#0F2E2A]">
                  {t(lang, 'sectionInvitationsTitle')}
                </h2>
              </div>
              <Link to="/invitations/new" className="text-sm font-medium text-[#17413C] hover:underline underline-offset-4 shrink-0">
                {lang === 'gu' ? '+ નવું આમંત્રણ' : '+ Submit'}
              </Link>
            </div>

            {approvedInvitations.length > 0 ? (
              <div className="divide-y divide-[#C9C1B2]">
                {approvedInvitations.slice(0, 4).map((inv) => {
                  const url = `${window.location.origin}/invitations/${inv.slug}`;
                  const wa = buildWhatsAppUrl(
                    formatInvitationWhatsApp(
                      { title: inv.title_en, eventDate: inv.event_date, eventTime: inv.event_time, venue: inv.venue, hostName: inv.host_name, url },
                      lang
                    )
                  );
                  return (
                    <div key={inv.id} className="py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-mono text-[#6F511C]">{formatDate(inv.event_date, lang)} · {inv.city}</p>
                        <h3 className="mt-1 font-display text-xl font-medium text-[#19201F]">
                          <Link to={`/invitations/${inv.slug}`} className="hover:text-[#17413C]">
                            {lang === 'gu' && inv.title_gu ? inv.title_gu : inv.title_en}
                          </Link>
                        </h3>
                        <p className="text-sm text-[#4C5452]">{inv.host_name}</p>
                      </div>
                      <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#17413C] hover:underline shrink-0">
                        <Share2 className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 border-b border-[#C9C1B2] space-y-4">
                <p className="text-sm text-[#4C5452] leading-relaxed">
                  {lang === 'gu'
                    ? 'ચકાસાયેલ સભ્યો લગ્ન, સગાઈ, ધાર્મિક અથવા પારિવારિક પ્રસંગના આમંત્રણો મંજૂરી માટે મોકલી શકે છે.'
                    : 'Verified members may submit marriage, engagement, religious, or family ceremony invitations for committee verification and WhatsApp sharing.'}
                </p>
                <div className="flex flex-wrap gap-5">
                  <Link to="/invitations/new" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#17413C] hover:underline underline-offset-4">
                    {t(lang, 'quickInvitation')} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/shok-sandesh" className="text-sm font-medium text-[#4C5452] hover:text-[#19201F]">
                    {t(lang, 'navShokSandesh')}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. ARCHITECTURAL INSTITUTIONAL REGISTRY — 22 Affiliated Trusts (clean ledger, zero icon boxes) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#6F511C]">
              {lang === 'gu' ? 'સંસ્થાકીય માળખું' : 'Institutional Registry'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0F2E2A]">
              {t(lang, 'sectionOrgTitle')}
            </h2>
            <p className="text-sm sm:text-base text-[#4C5452] leading-relaxed">
              {t(lang, 'sectionOrgSub')}
            </p>
            <div className="pt-2 flex flex-col gap-3 items-start">
              <Link to="/organization" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#17413C] border-b border-[#17413C]/40 hover:border-[#17413C] pb-0.5">
                {lang === 'gu' ? 'તમામ ૨૨ સંલગ્ન ટ્રસ્ટો જુઓ' : 'View Full 22-Trust Directory'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/scholarships" className="text-sm text-[#4C5452] hover:text-[#17413C]">
                {lang === 'gu' ? 'શિક્ષણ અને શિષ્યવૃત્તિ યોજનાઓ →' : 'Scholarships & Welfare Funds →'}
              </Link>
              <Link to="/downloads" className="text-sm text-[#4C5452] hover:text-[#17413C]">
                {lang === 'gu' ? 'બંધારણ અને ફોર્મ ડાઉનલોડ →' : 'Bandharan & Official Forms →'}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 border-t border-[#DBD4C6] divide-y divide-[#DBD4C6]">
            {state.orgs.slice(0, 8).map((org, idx) => (
              <div key={org.id} className="py-4 sm:py-5 flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="text-xs font-mono text-[#6F511C] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-medium text-[#19201F] leading-snug">
                      {lang === 'gu' ? org.name_gu : org.name_en}
                    </h3>
                    {lang === 'en' && (
                      <p className="text-xs text-[#4C5452] mt-0.5 truncate">{org.name_gu}</p>
                    )}
                  </div>
                </div>
                <span className="text-xs font-mono text-[#4C5452] shrink-0 hidden sm:inline">
                  {org.city}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. DARK FOREST CENSUS & VERIFIED RECORD BAND — Calm architectural numerals */}
      <section className="bg-[#0F2E2A] text-[#FCFAF5] py-16 lg:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-6">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#E6CE97]">
                {t(lang, 'sectionStatsTitle')}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-white">
                {lang === 'gu' ? 'ચકાસાયેલ ડેટાબેઝ સ્થિતિ' : 'Verified Registry Counts'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#DCE3E1] max-w-sm">
              {t(lang, 'sectionStatsSub')}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-white/15">
            {[
              { label: lang === 'gu' ? 'નોંધાયેલ પરિવારો' : 'Verified Families', value: verifiedFamiliesCount },
              { label: lang === 'gu' ? 'નોંધાયેલ સભ્યો' : 'Verified Members', value: verifiedMembersCount },
              { label: lang === 'gu' ? 'લગ્ન પ્રોફાઇલ્સ' : 'Matrimonial Profiles', value: verifiedMatCount },
              { label: lang === 'gu' ? 'સમાજ ઝોન' : 'Official Zones', value: OFFICIAL_ZONES.length },
              { label: lang === 'gu' ? 'આગામી કાર્યક્રમો' : 'Published Events', value: publishedEvents.length },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                className={`py-5 md:py-2 md:px-6 first:md:pl-0 last:md:pr-0 ${idx === 4 ? 'col-span-2 md:col-span-1' : ''}`}
              >
                <div className="font-display text-4xl sm:text-5xl font-normal text-[#E6CE97] tabular-nums">
                  {stat.value}
                </div>
                <div className="mt-2 text-xs font-mono uppercase tracking-[0.06em] text-[#DCE3E1]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Transparent Historical 2022 Printed Reference — quiet editorial bar chart */}
          <div className="pt-8 border-t border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-2">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#E6CE97]">
                {t(lang, 'historicalLabel')}
              </p>
              <p className="text-sm text-[#DCE3E1] leading-relaxed">
                {lang === 'gu' ? (
                  <>
                    {HISTORICAL_2022_SUMMARY.edition_gu}:{' '}
                    <strong className="text-white">{HISTORICAL_2022_SUMMARY.total_families.toLocaleString('en-IN')}</strong> પરિવારો ·{' '}
                    <strong className="text-white">{HISTORICAL_2022_SUMMARY.total_members.toLocaleString('en-IN')}</strong> સભ્યો ({HISTORICAL_2022_SUMMARY.male.toLocaleString('en-IN')} પુ. / {HISTORICAL_2022_SUMMARY.female.toLocaleString('en-IN')} સ્ત્રી). આ ફક્ત ઐતિહાસિક પુસ્તકનો સંદર્ભ છે.
                  </>
                ) : (
                  <>
                    {HISTORICAL_2022_SUMMARY.edition_en}:{' '}
                    <strong className="text-white">{HISTORICAL_2022_SUMMARY.total_families.toLocaleString()}</strong> families ·{' '}
                    <strong className="text-white">{HISTORICAL_2022_SUMMARY.total_members.toLocaleString()}</strong> members ({HISTORICAL_2022_SUMMARY.male.toLocaleString()} M / {HISTORICAL_2022_SUMMARY.female.toLocaleString()} F) across 10 zones. Printed reference only; live counts above update from Supabase.
                  </>
                )}
              </p>
              <Link to="/about" className="inline-block pt-2 text-xs font-mono uppercase tracking-[0.1em] text-[#E6CE97] hover:underline underline-offset-4">
                {lang === 'gu' ? 'તમામ ૧૦ ઝોન જુઓ →' : 'View All 10 Zones →'}
              </Link>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {topZones.map((z) => {
                const pct = Math.max(8, Math.round((z.historical_2022_families / maxZoneFam) * 100));
                return (
                  <div key={z.slug} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <span className="col-span-4 sm:col-span-3 text-[#F3EEE3] truncate">
                      {lang === 'gu' ? z.name_gu : z.name_en}
                    </span>
                    <div className="col-span-6 sm:col-span-7 h-1.5 bg-white/10">
                      <div className="h-full bg-[#B98B3E]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="col-span-2 text-right font-mono text-[#E6CE97]">
                      {z.historical_2022_families}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
