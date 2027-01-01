import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Users,
  GitBranch,
  Heart,
  MailOpen,
  Flame,
  GraduationCap,
  Download,
  CalendarDays,
  MapPin,
  Share2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { HISTORICAL_2022_SUMMARY, OFFICIAL_ZONES, ORG_CONTACT } from '@/lib/verifiedData';
import { buildGoogleCalendarUrl, buildWhatsAppUrl, formatDate, formatInvitationWhatsApp } from '@/lib/utils';
import { useReveal } from '@/lib/useReveal';
import { IslandLink } from '@/components/ui/Primitives';

const HERO_SLIDES = [
  {
    src: '/images/hero-heritage.webp',
    alt: 'Warm ivory marble Jain temple archway in daylight',
    position: 'object-[70%_28%] sm:object-[66%_22%] lg:object-[62%_20%]',
  },
  {
    src: '/images/marble-pillars-hd.jpg',
    alt: 'Intricately carved marble temple pillars (Representative Heritage · Photo: Banerjeedebasis, CC BY-SA 4.0)',
    position: 'object-center',
  },
  {
    src: '/images/community-gathering.webp',
    alt: 'Warm marble courtyard and community gathering hall',
    position: 'object-center',
  },
];

export function HomePage() {
  const { lang, state } = useApp();
  const [noticeFilter, setNoticeFilter] = useState<'all' | 'notices' | 'education' | 'shok'>('all');
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const bentoReveal = useReveal();
  const impactReveal = useReveal();
  const storiesReveal = useReveal();
  const trustReveal = useReveal();

  useEffect(() => {
    if (paused) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [paused]);

  const approvedInvitations = state.invitations.filter((i) => i.status === 'approved' && i.visibility === 'public');
  const approvedShok = state.shokSandesh.filter((s) => s.status === 'approved' && s.visibility === 'public');
  const publishedEvents = state.events.filter((e) => e.status === 'published');
  const publishedNews = state.news.filter((n) => n.status === 'published');

  const verifiedFamiliesCount = state.families.filter((f) => f.verification_status === 'verified').length;
  const verifiedMembersCount = state.members.filter((m) => m.status === 'verified').length;
  const verifiedMatCount = state.matrimonialProfiles.filter((p) => p.status === 'verified').length;

  const filteredNotices =
    noticeFilter === 'all'
      ? publishedNews
      : noticeFilter === 'notices'
      ? publishedNews.filter((n) => n.category === 'Important Announcements')
      : noticeFilter === 'education'
      ? publishedNews.filter((n) => n.category === 'Educational Updates')
      : [];

  const topZones = OFFICIAL_ZONES.slice(0, 6);
  const maxZoneFam = topZones[0]?.historical_2022_families || 354;

  const nextSlide = () => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);
  const prevSlide = () => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  return (
    <div className="bg-[#F8FAFC] text-[#334155]">
      {/* =====================================================================
          1. CLEAN TEXT-FREE ANIMATED TEMPLE HERO SHOWCASE
             (No text clutter over temple images; smooth crossfade + Ken Burns)
      ===================================================================== */}
      <section
        aria-label="Temple photo showcase"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative w-full h-[100svh] min-h-[480px] overflow-hidden bg-[#E2E8F0]"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const active = idx === slideIdx;
          return (
            <div
              key={slide.src}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                active ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                decoding="async"
                className={`h-full w-full object-cover ${slide.position} ${
                  active ? 'animate-ken-burns' : ''
                }`}
              />
            </div>
          );
        })}

        {/* Minimal discreet slide controls (arrows + dots only, ZERO text!) */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous temple image"
          className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-white/75 backdrop-blur-md text-[#334155] border border-white/80 hover:bg-white transition-colors flex items-center justify-center cursor-pointer shadow-sm"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next temple image"
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-white/75 backdrop-blur-md text-[#334155] border border-white/80 hover:bg-white transition-colors flex items-center justify-center cursor-pointer shadow-sm"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Subtle bottom grey gradient scrim for readability (no white box, no black!) */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44 sm:h-40 z-10 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(71, 85, 105, 0.72) 0%, rgba(71, 85, 105, 0.34) 55%, rgba(71, 85, 105, 0) 100%)',
          }}
        />

        {/* Bottom Floating Transparent Trust & Action Bar directly over Hero Image */}
        <div className="absolute bottom-20 lg:bottom-5 inset-x-0 z-20 px-4 sm:px-6 lg:px-8">
          {/* Slide Progress Dots perched cleanly above the bar */}
          <div className="flex justify-center mb-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#475569]/45 backdrop-blur-sm px-3 py-1.5">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`View slide ${idx + 1}`}
                  aria-current={idx === slideIdx ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === slideIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="min-w-0 drop-shadow-[0_1px_4px_rgba(51,65,85,0.65)]">
              <p className="text-xs sm:text-sm font-semibold text-white leading-snug truncate">
                {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en}
              </p>
              <p className="text-[10.5px] sm:text-[11px] font-mono text-white/90 mt-0.5 truncate">
                {lang === 'gu'
                  ? `${ORG_CONTACT.motto_gu} · રજી. ${ORG_CONTACT.reg_no_gu}`
                  : `${ORG_CONTACT.motto_en} · Reg. ${ORG_CONTACT.reg_no_en}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <IslandLink to="/directory" tone="sandstone">
                {lang === 'gu' ? 'ઈ\u2011વસ્તીપત્રક ખોલો' : 'E\u2011Vastipatrak'}
              </IslandLink>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white bg-white/20 backdrop-blur-md border border-white/60 hover:bg-white/35 transition-colors min-h-[38px]"
              >
                {t(lang, 'heroCtaLogin')}
              </Link>
              <Link
                to="/matrimonial"
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white bg-[#E04F26]/90 border border-[#E04F26] hover:bg-[#E04F26] transition-colors min-h-[38px]"
              >
                <span>{t(lang, 'heroCtaMatrimonial')}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. ECOSYSTEM BENTO — Every Card Has Its Own Suitable Minimal HD Image
      ===================================================================== */}
      <section className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10 lg:py-12">
        <div ref={bentoReveal.ref} className={bentoReveal.className}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5 sm:mb-6">
            <div>
              <span className="inline-block rounded-full bg-[#F1F5F9] ring-1 ring-[#CBD5E1] px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#E04F26] mb-2">
                {lang === 'gu' ? 'ડિજિટલ સેવાઓ' : 'The Ecosystem'}
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] leading-[1.18] text-[#263B8C]">
                {lang === 'gu' ? 'એક સમાજ. દરેક સેવા.' : 'One Samaj. Every Essential.'}
              </h1>
            </div>
            <p className="hidden md:block text-xs sm:text-sm text-[#475569] max-w-xs leading-relaxed">
              {lang === 'gu'
                ? 'સુરક્ષિત, દ્વિભાષી અને સમિતિ દ્વારા ચકાસાયેલ સેવાઓ.'
                : 'Private, bilingual, and committee-verified tools built for generations.'}
            </p>
          </div>

          {/* 8-Card Editorial Bento Grid — ALL cards feature matching HD photography/art */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Digital E-Vastipatrak (wide 2-col card) */}
            <Link to="/directory" className="group sm:col-span-2 bezel-outer block transition-transform duration-300 hover:-translate-y-0.5">
              <div className="bezel-inner h-full overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-6 p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="h-8 w-8 rounded-full bg-[#263B8C]/10 text-[#263B8C] flex items-center justify-center mb-2.5">
                      <Users className="h-4 w-4" strokeWidth={1.6} />
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-semibold text-[#263B8C]">
                      {lang === 'gu' ? 'ઈ\u2011વસ્તીપત્રક' : 'Digital E\u2011Vastipatrak'}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {lang === 'gu'
                        ? 'નામ, ગોત્ર, વતન, શહેર અથવા બ્લડ ગ્રુપ દ્વારા ચકાસાયેલ પરિવારો શોધો.'
                        : 'Search families by name, village, gotra, city, or blood group with strict privacy masks.'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0]">
                    <span className="text-[11px] font-mono text-[#64748B]">
                      {verifiedMembersCount} Verified · {OFFICIAL_ZONES.length} Zones
                    </span>
                    <span className="h-7 w-7 rounded-full bg-[#263B8C] text-white flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </span>
                  </div>
                </div>
                <div className="sm:col-span-6 h-40 sm:h-auto sm:min-h-[190px] overflow-hidden bg-[#F1F5F9]">
                  <img
                    src="/images/community-gathering.webp"
                    alt="Warm heritage hall representing Digital E-Vastipatrak"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </div>
            </Link>

            {/* 2. Matrimonial (renamed from "Jain Matrimonial", Logo Royal Blue + image!) */}
            <Link to="/matrimonial" className="group sm:col-span-2 bezel-outer block transition-transform duration-300 hover:-translate-y-0.5">
              <div className="bezel-inner-dark h-full overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-6 p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="h-8 w-8 rounded-full bg-white/15 text-[#FDE68A] flex items-center justify-center">
                        <Heart className="h-4 w-4" strokeWidth={1.6} />
                      </div>
                      <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#FDE68A]">Private</span>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
                      {lang === 'gu' ? 'લગ્ન પરિચય' : 'Matrimonial'}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
                      {lang === 'gu'
                        ? 'ફોન નંબર ગુપ્ત. બંને પક્ષની સંમતિ પછી જ સંપર્ક.'
                        : 'Hidden contact defaults. Details unlock only upon mutual consent.'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2.5 border-t border-white/15">
                    <span className="text-[11px] font-mono text-[#FDE68A]">{verifiedMatCount} Active</span>
                    <span className="h-7 w-7 rounded-full bg-white/15 text-white flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </span>
                  </div>
                </div>
                <div className="sm:col-span-6 h-40 sm:h-auto sm:min-h-[190px] overflow-hidden bg-[#1D2D6E]">
                  <img
                    src="/images/card-matrimonial.jpg"
                    alt="Minimalist floral wedding garlands and gold rings representing Matrimonial"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </div>
            </Link>

            {/* 3. Family Tree */}
            <Link to="/family-tree" className="group bezel-outer block transition-transform duration-300 hover:-translate-y-0.5">
              <div className="bezel-inner h-full overflow-hidden flex flex-col">
                <div className="h-32 w-full overflow-hidden bg-[#F8FAFC]">
                  <img
                    src="/images/card-family-tree.jpg"
                    alt="Minimalist heritage banyan tree illustration representing Family Tree"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#263B8C] flex items-center gap-1.5">
                      <GitBranch className="h-3.5 w-3.5 text-[#E04F26]" strokeWidth={1.8} />
                      {lang === 'gu' ? 'પરિવાર વૃક્ષ' : 'Family Tree'}
                    </h2>
                    <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                      {lang === 'gu' ? 'બહુ-પેઢી વંશાવળી અને PDF એક્સપોર્ટ.' : 'Interactive lineage graph with zoom & PDF export.'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#263B8C]">
                    {lang === 'gu' ? 'ખોલો' : 'Explore'} <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Link>

            {/* 4. Invitations */}
            <Link to="/invitations" className="group bezel-outer block transition-transform duration-300 hover:-translate-y-0.5">
              <div className="bezel-inner h-full overflow-hidden flex flex-col">
                <div className="h-32 w-full overflow-hidden bg-[#F8FAFC]">
                  <img
                    src="/images/invitation-motif.webp"
                    alt="Ceremonial ivory and gold invitation motif"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#263B8C] flex items-center gap-1.5">
                      <MailOpen className="h-3.5 w-3.5 text-[#E04F26]" strokeWidth={1.8} />
                      {lang === 'gu' ? 'આમંત્રણ પત્રિકા' : 'Invitations'}
                    </h2>
                    <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                      {lang === 'gu' ? 'તૈયાર ટેમ્પ્લેટ, RSVP અને WhatsApp શેરિંગ.' : 'Readymade templates, RSVP & WhatsApp cards.'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#263B8C]">
                    {lang === 'gu' ? 'જુઓ / બનાવો' : 'View & Create'} <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Link>

            {/* 5. Shok Sandesh (Calm Minimal Soft Grey — zero black!) */}
            <Link to="/shok-sandesh" className="group bezel-outer block transition-transform duration-300 hover:-translate-y-0.5">
              <div className="bezel-inner-calm h-full overflow-hidden flex flex-col">
                <div className="h-32 w-full overflow-hidden bg-[#E5E7EB]">
                  <img
                    src="/images/card-shok-sandesh.jpg"
                    alt="Peaceful brass diya lamp and white lotus on pale grey marble"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover grayscale-[35%] transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#374151] flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.8} />
                      {lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh'}
                    </h2>
                    <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
                      {lang === 'gu' ? 'વિનમ્ર તૈયાર ટેમ્પ્લેટ અને ચકાસાયેલ સૂચનાઓ.' : 'Dignified readymade templates & verified notices.'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4B5563]">
                    {lang === 'gu' ? 'વિભાગ ખોલો' : 'Open Desk'} <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Link>

            {/* 6. Education & Scholarships */}
            <Link to="/scholarships" className="group bezel-outer block transition-transform duration-300 hover:-translate-y-0.5">
              <div className="bezel-inner h-full overflow-hidden flex flex-col">
                <div className="h-32 w-full overflow-hidden bg-[#F1F5F9]">
                  <img
                    src="/images/education-heritage.webp"
                    alt="Scholarly library representing Education & Scholarships"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#263B8C] flex items-center gap-1.5">
                      <GraduationCap className="h-3.5 w-3.5 text-[#E04F26]" strokeWidth={1.8} />
                      {lang === 'gu' ? 'શિક્ષણ અને શિષ્યવૃત્તિ' : 'Education & Scholarships'}
                    </h2>
                    <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                      {lang === 'gu' ? 'કેળવણી મંડળ, તલોદ ફંડ, JITO અને MYSY.' : 'Kelvani Mandal, Talod Funds, JITO & MYSY.'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#263B8C]">
                    Apply / Details <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Link>

            {/* 7. Downloads (2-col balanced lower row) */}
            <Link to="/downloads" className="group sm:col-span-1 lg:col-span-2 bezel-outer block transition-transform duration-300 hover:-translate-y-0.5">
              <div className="bezel-inner h-full overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-7 p-4 flex flex-col justify-between gap-2.5">
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-semibold text-[#263B8C] flex items-center gap-1.5">
                      <Download className="h-4 w-4 text-[#E04F26]" strokeWidth={1.7} />
                      {lang === 'gu' ? 'ડાઉનલોડ સેન્ટર' : 'Downloads'}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {lang === 'gu' ? 'બંધારણ, સભ્ય ફોર્મ અને સમાજ પ્રકાશનો.' : 'Bandharan, family forms, scholarship forms & publications.'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#263B8C]">
                    Archive <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
                <div className="sm:col-span-5 h-32 sm:h-auto sm:min-h-[140px] overflow-hidden bg-[#F1F5F9]">
                  <img
                    src="/images/card-downloads.jpg"
                    alt="Stacked cream documents and royal blue ribbon scroll representing Downloads"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </div>
            </Link>

            {/* 8. Events (2-col balanced lower row) */}
            <Link to="/events" className="group sm:col-span-1 lg:col-span-2 bezel-outer block transition-transform duration-300 hover:-translate-y-0.5">
              <div className="bezel-inner h-full overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-7 p-4 flex flex-col justify-between gap-2.5">
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-semibold text-[#263B8C] flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-[#E04F26]" strokeWidth={1.7} />
                      {lang === 'gu' ? 'કાર્યક્રમો અને કેલેન્ડર' : 'Events'}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {publishedEvents.length} {lang === 'gu' ? 'પ્રકાશિત કાર્યક્રમો — Google Calendar RSVP સાથે.' : 'scheduled — RSVP & add directly to Google Calendar.'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#263B8C]">
                    Calendar <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
                <div className="sm:col-span-5 h-32 sm:h-auto sm:min-h-[140px] overflow-hidden bg-[#F1F5F9]">
                  <img
                    src="/images/card-events.jpg"
                    alt="Marble courtyard archway decorated with marigold garlands and brass kalash"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. LOGO ROYAL BLUE IMPACT BAND (ZERO BLACK — Logo Palette!)
      ===================================================================== */}
      <section className="bg-[#263B8C] text-white py-8 sm:py-10 lg:py-12">
        <div ref={impactReveal.ref} className={`max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 space-y-6 ${impactReveal.className}`}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/15 pb-5">
            <div>
              <span className="inline-block rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#FDE68A] mb-2">
                {lang === 'gu' ? 'પારદર્શક આંકડા' : 'Community Scale'}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
                {lang === 'gu' ? 'વિશ્વસનીય વારસો, ચકાસાયેલ ડેટા.' : 'Rooted in Trust. Built for Generations.'}
              </h2>
            </div>
            <p className="text-[11px] font-mono text-[#E2E8F0] max-w-xs leading-relaxed">
              Live DB: {verifiedFamiliesCount} families · {verifiedMembersCount} members. Zero fabricated counts.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[
              { num: OFFICIAL_ZONES.length, label: lang === 'gu' ? 'સત્તાવાર ઝોન' : 'Official Zones' },
              { num: state.orgs.length, label: lang === 'gu' ? 'સંલગ્ન ટ્રસ્ટો' : 'Affiliated Trusts' },
              { num: HISTORICAL_2022_SUMMARY.total_families.toLocaleString(), label: lang === 'gu' ? 'પરિવારો (૨૦૨૨ બુક)' : 'Families (2022 Ref)' },
              { num: HISTORICAL_2022_SUMMARY.total_members.toLocaleString(), label: lang === 'gu' ? 'સભ્યો (૨૦૨૨ બુક)' : 'Members (2022 Ref)' },
            ].map((stat) => (
              <div key={stat.label} className="space-y-1 border-l border-white/25 pl-4">
                <div className="font-display text-2xl sm:text-4xl font-medium text-[#FDE68A] tabular-nums">
                  {stat.num}
                </div>
                <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#E2E8F0]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3 pt-4 border-t border-white/15">
            {topZones.map((z) => (
              <div key={z.slug} className="flex items-center gap-4 text-xs">
                <span className="w-28 truncate text-white">{lang === 'gu' ? z.name_gu : z.name_en}</span>
                <div className="flex-1 h-[3px] rounded-full bg-white/18 overflow-hidden">
                  <div
                    className="h-full bg-[#E04F26]"
                    style={{ width: `${Math.max(10, Math.round((z.historical_2022_families / maxZoneFam) * 100))}%` }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-[#FDE68A]">{z.historical_2022_families}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. EDITORIAL STORIES, NOTICES & INVITATIONS
      ===================================================================== */}
      <section className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10 lg:py-12">
        <div ref={storiesReveal.ref} className={storiesReveal.className}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#CBD5E1] pb-4 mb-5">
            <div>
              <span className="inline-block rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#E04F26] mb-2">
                {lang === 'gu' ? 'અપડેટ્સ' : 'Journal & Notices'}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#263B8C]">
                {lang === 'gu' ? 'તાજેતરના સમાચાર અને સૂચનાઓ' : 'Latest Dispatches'}
              </h2>
            </div>
            <div className="flex flex-wrap gap-4 text-xs sm:text-sm">
              {[
                { id: 'all', label: lang === 'gu' ? 'બધું' : 'All' },
                { id: 'notices', label: lang === 'gu' ? 'સૂચના' : 'Notices' },
                { id: 'education', label: lang === 'gu' ? 'શિક્ષણ' : 'Education' },
                { id: 'shok', label: lang === 'gu' ? 'શોક સંદેશ' : 'Shok' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setNoticeFilter(tab.id as typeof noticeFilter)}
                  className={`pb-1.5 border-b-2 text-sm font-medium transition-colors cursor-pointer ${
                    noticeFilter === tab.id
                      ? 'border-[#263B8C] text-[#263B8C]'
                      : 'border-transparent text-[#64748B] hover:text-[#334155]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {publishedNews[0] && (
              <article className="lg:col-span-6 group">
                <Link to="/news" className="block bezel-outer">
                  <div className="bezel-inner overflow-hidden">
                    {publishedNews[0].cover_image_url && (
                      <img
                        src={publishedNews[0].cover_image_url}
                        alt={publishedNews[0].title_en}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-44 sm:h-52 lg:h-60 object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    )}
                    <div className="p-4 sm:p-5">
                      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#E04F26]">
                        {publishedNews[0].category} · {formatDate(publishedNews[0].published_at, lang)}
                      </p>
                      <h3 className="mt-1.5 font-display text-base sm:text-xl font-semibold text-[#334155] leading-snug">
                        {lang === 'gu' ? publishedNews[0].title_gu : publishedNews[0].title_en}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-2 sm:line-clamp-3">
                        {lang === 'gu' ? publishedNews[0].summary_gu : publishedNews[0].summary_en}
                      </p>
                    </div>
                  </div>
                </Link>
              </article>
            )}

            <div className="lg:col-span-6 divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] lg:border-t-0">
              {noticeFilter === 'shok' ? (
                approvedShok.length > 0 ? (
                  approvedShok.map((s) => (
                    <Link key={s.id} to={`/shok-sandesh/${s.slug}`} className="block py-3.5 group">
                      <p className="text-[11px] font-mono text-[#6B7280]">{formatDate(s.date_of_passing, lang)}</p>
                      <h3 className="mt-1 font-display text-sm sm:text-[15px] font-semibold text-[#4B5563] group-hover:underline leading-snug">
                        {lang === 'gu' && s.deceased_name_gu ? s.deceased_name_gu : s.deceased_name_en}
                      </h3>
                    </Link>
                  ))
                ) : (
                  <p className="py-5 text-sm text-[#64748B]">No verified condolence notices published.</p>
                )
              ) : (
                filteredNotices.map((n) => (
                  <Link key={n.id} to="/news" className="block py-3.5 group">
                    <p className="text-[11px] font-mono text-[#E04F26]">{formatDate(n.published_at, lang)}</p>
                    <h3 className="mt-1 font-display text-sm sm:text-[15px] font-semibold text-[#334155] group-hover:text-[#263B8C] transition-colors leading-snug">
                      {lang === 'gu' ? n.title_gu : n.title_en}
                    </h3>
                  </Link>
                ))
              )}

              {approvedInvitations.slice(0, 1).map((inv) => {
                const url = `${window.location.origin}/invitations/${inv.slug}`;
                return (
                  <div key={inv.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono text-[#E04F26]">INVITATION · {formatDate(inv.event_date, lang)}</p>
                      <Link to={`/invitations/${inv.slug}`} className="block mt-0.5 font-display text-sm sm:text-[15px] font-semibold text-[#334155] hover:text-[#263B8C] leading-snug">
                        {lang === 'gu' && inv.title_gu ? inv.title_gu : inv.title_en}
                      </Link>
                    </div>
                    <a
                      href={buildWhatsAppUrl(formatInvitationWhatsApp({ title: inv.title_en, eventDate: inv.event_date, eventTime: inv.event_time, venue: inv.venue, hostName: inv.host_name, url }, lang))}
                      target="_blank"
                      rel="noreferrer"
                      className="h-8 w-8 rounded-full bg-[#F1F5F9] text-[#334155] flex items-center justify-center shrink-0 hover:bg-[#E2E8F0]"
                      aria-label="Share on WhatsApp"
                    >
                      <Share2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </a>
                  </div>
                );
              })}

              {publishedEvents.slice(0, 1).map((ev) => (
                <div key={ev.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-[#E04F26]">EVENT · {formatDate(ev.event_date, lang)}</p>
                    <p className="mt-0.5 font-display text-sm sm:text-[15px] font-semibold text-[#334155] leading-snug">
                      {lang === 'gu' && ev.title_gu ? ev.title_gu : ev.title_en}
                    </p>
                    <p className="text-xs text-[#64748B] flex items-center gap-1 mt-1"><MapPin className="h-3 w-3 shrink-0" /> {ev.venue}</p>
                  </div>
                  <a
                    href={buildGoogleCalendarUrl({ title: ev.title_en, details: ev.description_en, location: ev.venue, date: ev.event_date, startTime: ev.start_time })}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-[#263B8C] shrink-0"
                  >
                    + Cal
                  </a>
                </div>
              ))}

              <div className="pt-5">
                <IslandLink to="/news" tone="sandstone">
                  {lang === 'gu' ? 'તમામ સમાચાર જુઓ' : 'Read All Dispatches'}
                </IslandLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. AFFILIATED INSTITUTIONS (Clean open archive preview)
      ===================================================================== */}
      <section className="bg-[#F1F5F9] py-8 sm:py-10 lg:py-12">
        <div ref={trustReveal.ref} className={`max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 ${trustReveal.className}`}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-block rounded-full bg-white ring-1 ring-[#CBD5E1] px-3 py-0.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#E04F26] mb-2">
                {lang === 'gu' ? 'સંલગ્ન સંસ્થાઓ' : 'Institutional Family'}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#263B8C]">
                {lang === 'gu' ? '૨૨ ટ્રસ્ટો, મંદિરો અને ફોરમ.' : '22 Affiliated Trusts & Institutions.'}
              </h2>
            </div>
            <IslandLink to="/organization" tone="sandstone">
              {lang === 'gu' ? 'સંપૂર્ણ યાદી જુઓ' : 'Explore All 22'}
            </IslandLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-12 border-t border-[#CBD5E1] divide-y md:divide-y-0 divide-[#CBD5E1]">
            {state.orgs.slice(0, 8).map((org, idx) => (
              <div
                key={org.id}
                className={`py-3.5 md:border-b md:border-[#CBD5E1] items-baseline justify-between gap-4 ${idx >= 4 ? 'hidden md:flex' : 'flex'}`}
              >
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="text-[11px] font-mono text-[#E04F26] shrink-0">{String(idx + 1).padStart(2, '0')}</span>
                  <h3 className="font-medium text-xs sm:text-[13px] text-[#334155] leading-snug line-clamp-2">
                    {lang === 'gu' ? org.name_gu : org.name_en}
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-[#64748B] shrink-0">{org.city}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
