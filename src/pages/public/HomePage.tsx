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
import { supabase } from '@/lib/supabase';
import { HISTORICAL_2022_SUMMARY, OFFICIAL_ZONES, ORG_CONTACT } from '@/lib/verifiedData';
import { buildGoogleCalendarUrl, buildWhatsAppUrl, formatDate, formatInvitationWhatsApp } from '@/lib/utils';
import { useReveal } from '@/lib/useReveal';
import { IslandLink } from '@/components/ui/Primitives';

const HERO_SLIDES = [
  {
    src: '/images/chaitanyadham-hero.webp',
    alt: 'Chaitanyadham Digambar Jain Teerth-Dham — Shree Kund-Kund Kahan Swadhyay Bhavan, Dhanap, Gandhinagar',
    position: 'object-[50%_20%] sm:object-[50%_25%] lg:object-[50%_28%]',
    taglineEn: 'Timeless Values. Connected Generations.',
    taglineGu: 'શાશ્વત મૂલ્યો. જોડાયેલી પેઢીઓ.',
  },
  {
    src: '/images/hero-chaitanyadham-courtyard.jpg',
    alt: 'Chaitanyadham Digambar Jain Teerth-Dham courtyard, statue, and Swadhyay Bhavan',
    position: 'object-[50%_45%]',
  },
  {
    src: '/images/hero-chaitanyadham-steps.jpg',
    alt: 'Community members gathered on the grand marble steps of Chaitanyadham temple',
    position: 'object-[50%_38%]',
  },
  {
    src: '/images/hero-chaitanyadham-archway.jpg',
    alt: 'Carved ivory entrance archway leading to Chaitanyadham Digambar Jain Temple',
    position: 'object-[50%_42%]',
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

  const [liveStats, setLiveStats] = useState<{
    registered_families: number;
    registered_members: number;
    matrimonial_profiles: number;
    community_zones: number;
    upcoming_events: number;
    affiliated_trusts?: number;
  } | null>(null);
  const [liveZones, setLiveZones] = useState<
    { slug: string; name_en: string; name_gu: string; count: number }[] | null
  >(null);

  useEffect(() => {
    let active = true;
    if (!supabase) return () => { active = false; };
    const client = supabase;
    (async () => {
      try {
        const [statsRes, orgsRes, zonesRes] = await Promise.all([
          client.rpc('get_verified_public_stats'),
          client.from('public_organizations_view').select('*', { count: 'exact', head: true }),
          client.rpc('get_public_zone_counts'),
        ]);
        if (!active) return;
        if (statsRes.data && typeof statsRes.data === 'object') {
          const s = statsRes.data as Record<string, number>;
          setLiveStats({
            registered_families: Number(s.registered_families ?? 0),
            registered_members: Number(s.registered_members ?? 0),
            matrimonial_profiles: Number(s.matrimonial_profiles ?? 0),
            community_zones: Number(s.community_zones ?? OFFICIAL_ZONES.length),
            upcoming_events: Number(s.upcoming_events ?? 0),
            affiliated_trusts: typeof orgsRes.count === 'number' ? orgsRes.count : undefined,
          });
        }
        if (Array.isArray(zonesRes.data) && zonesRes.data.length > 0 && !zonesRes.error) {
          setLiveZones(
            (zonesRes.data as { slug: string; name_en: string; name_gu: string; live_families: number }[]).map(
              (z) => ({
                slug: z.slug,
                name_en: z.name_en,
                name_gu: z.name_gu,
                count: Number(z.live_families ?? 0),
              })
            )
          );
        }
      } catch {
        // Keep graceful fallback to local state / verified 2022 reference
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const approvedInvitations = state.invitations.filter((i) => i.status === 'approved' && i.visibility === 'public');
  const approvedShok = state.shokSandesh.filter((s) => s.status === 'approved' && s.visibility === 'public');
  const publishedEvents = state.events.filter((e) => e.status === 'published');
  const publishedNews = state.news.filter((n) => n.status === 'published');

  const localFamiliesCount = state.families.filter((f) => f.verification_status === 'verified').length;
  const localMembersCount = state.members.filter((m) => m.status === 'verified').length;
  const verifiedFamiliesCount = liveStats ? liveStats.registered_families : localFamiliesCount;
  const verifiedMembersCount = liveStats ? liveStats.registered_members : localMembersCount;
  const verifiedMatCount = liveStats
    ? liveStats.matrimonial_profiles
    : state.matrimonialProfiles.filter((p) => p.status === 'verified').length;
  const displayZonesCount = liveStats?.community_zones ?? OFFICIAL_ZONES.length;
  const displayOrgsCount = liveStats?.affiliated_trusts ?? state.orgs.length;

  const filteredNotices =
    noticeFilter === 'all'
      ? publishedNews
      : noticeFilter === 'notices'
      ? publishedNews.filter((n) => n.category === 'Important Announcements')
      : noticeFilter === 'education'
      ? publishedNews.filter((n) => n.category === 'Educational Updates')
      : [];

  const usingLiveZones = Boolean(liveZones && liveZones.length > 0 && liveZones.some((z) => z.count > 0));
  const topZones = usingLiveZones
    ? liveZones!.slice(0, 6)
    : OFFICIAL_ZONES.slice(0, 6).map((z) => ({
        slug: z.slug,
        name_en: z.name_en,
        name_gu: z.name_gu,
        count: z.historical_2022_families,
      }));
  const maxZoneFam = Math.max(1, topZones[0]?.count || 354);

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
                fetchPriority={idx === 0 ? 'high' : 'low'}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className={`h-full w-full object-cover ${slide.position} ${
                  active ? 'animate-ken-burns' : ''
                }`}
              />
              {idx === 0 && slide.taglineEn && (
                <div className="pointer-events-none absolute inset-x-0 top-20 sm:top-24 md:top-16 lg:top-20 px-5 sm:px-8 lg:px-14 xl:px-20 flex justify-center md:justify-end">
                  <div
                    className={`flex flex-col items-center md:items-end text-center md:text-right max-w-[340px] sm:max-w-[460px] lg:max-w-[540px] transition-all duration-700 ${
                      active ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                    }`}
                  >
                    <p
                      className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] leading-[1.08] text-[#1D327A]"
                      style={{
                        textShadow: '0 1px 12px rgba(255,255,255,0.92), 0 0 26px rgba(255,255,255,0.68)',
                      }}
                    >
                      {lang === 'gu' ? 'શાશ્વત મૂલ્યો.' : 'Timeless Values.'}
                    </p>

                    {/* Unique minimalist lotus + hairline ornament (100% transparent) */}
                    <div className="my-1.5 sm:my-2 flex items-center gap-2.5 w-full max-w-[210px] sm:max-w-[260px] justify-center md:justify-end">
                      <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#C28E36] to-[#B45309] opacity-85" />
                      <svg
                        viewBox="0 0 32 18"
                        className="h-4 w-7 shrink-0 drop-shadow-[0_1px_6px_rgba(255,255,255,0.9)]"
                        aria-hidden="true"
                      >
                        <path
                          d="M16 1C13.5 5.2 13.5 10.5 16 14C18.5 10.5 18.5 5.2 16 1Z"
                          fill="#C28E36"
                        />
                        <path
                          d="M15.2 14C11.2 12.6 8.2 9.4 7.2 4.8C11.2 6.2 13.8 9.4 15.2 14Z"
                          fill="#E04F26"
                          opacity="0.88"
                        />
                        <path
                          d="M16.8 14C20.8 12.6 23.8 9.4 24.8 4.8C20.8 6.2 18.2 9.4 16.8 14Z"
                          fill="#E04F26"
                          opacity="0.88"
                        />
                        <path
                          d="M14.4 14.5C9.4 14.6 5.2 13.2 2.2 10.5C6.8 10 11 11.4 14.4 14.5Z"
                          fill="#263B8C"
                          opacity="0.78"
                        />
                        <path
                          d="M17.6 14.5C22.6 14.6 26.8 13.2 29.8 10.5C25.2 10 21 11.4 17.6 14.5Z"
                          fill="#263B8C"
                          opacity="0.78"
                        />
                      </svg>
                      <span className="h-[1.5px] w-6 bg-gradient-to-r from-[#B45309] to-transparent opacity-85" />
                    </div>

                    <p
                      className="font-display italic text-xl sm:text-3xl lg:text-[2.25rem] font-semibold tracking-[-0.015em] leading-[1.12] text-[#7C3A1E]"
                      style={{
                        textShadow: '0 1px 12px rgba(255,255,255,0.92), 0 0 26px rgba(255,255,255,0.68)',
                      }}
                    >
                      {lang === 'gu' ? 'જોડાયેલી પેઢીઓ.' : 'Connected Generations.'}
                    </p>
                  </div>
                </div>
              )}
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

          {/* Symmetrical 4x2 Editorial Gallery Grid — uniform height, photo ratio & alignment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                to: '/directory',
                title: lang === 'gu' ? 'ઈ\u2011વસ્તીપત્રક' : 'Digital E\u2011Vastipatrak',
                desc: lang === 'gu'
                  ? 'નામ, ગોત્ર, વતન, શહેર અથવા બ્લડ ગ્રુપ દ્વારા ચકાસાયેલ પરિવારો શોધો.'
                  : 'Search verified families by name, village, gotra, city, or blood group.',
                tag: lang === 'gu' ? `${OFFICIAL_ZONES.length} ઝોન` : `${OFFICIAL_ZONES.length} Zones`,
                meta: lang === 'gu' ? `${verifiedMembersCount} ચકાસાયેલ` : `${verifiedMembersCount} Verified`,
                img: '/images/card-custom-vastipatrak.jpg',
                alt: 'E-Vastipatrak digital community directory artwork',
                icon: Users,
                calm: false,
              },
              {
                to: '/matrimonial',
                title: lang === 'gu' ? 'લગ્ન પરિચય' : 'Matrimonial',
                desc: lang === 'gu'
                  ? 'ફોન નંબર ગુપ્ત. બંને પક્ષની સંમતિ પછી જ સંપર્ક વિગતો ખુલે.'
                  : 'Hidden contact defaults. Details unlock only upon mutual consent.',
                tag: lang === 'gu' ? 'ગોપનીય' : 'Private',
                meta: lang === 'gu' ? `${verifiedMatCount} સક્રિય` : `${verifiedMatCount} Active`,
                img: '/images/card-custom-matrimonial.jpg',
                alt: 'JainSetu Matrimonial artwork',
                icon: Heart,
                calm: false,
              },
              {
                to: '/family-tree',
                title: lang === 'gu' ? 'પરિવાર વૃક્ષ' : 'Family Tree',
                desc: lang === 'gu'
                  ? 'ઝૂમ, શાખા શોધ અને PDF એક્સપોર્ટ સાથે બહુ-પેઢી વંશાવળી.'
                  : 'Interactive multi-generation lineage graph with zoom & PDF export.',
                tag: lang === 'gu' ? 'વંશાવળી' : 'Lineage',
                meta: lang === 'gu' ? 'ખોલો' : 'Explore',
                img: '/images/card-custom-family-tree.jpg',
                alt: 'Family Tree — Our Family, Our Roots, Our Legacy artwork',
                icon: GitBranch,
                calm: false,
              },
              {
                to: '/invitations',
                title: lang === 'gu' ? 'આમંત્રણ પત્રિકા' : 'Invitations',
                desc: lang === 'gu'
                  ? 'લગ્ન, જન્મદિવસ, સીમંત, ગૃહપ્રવેશ માટે તૈયાર ટેમ્પ્લેટ અને RSVP.'
                  : 'Readymade templates, RSVP & WhatsApp cards for every occasion.',
                tag: lang === 'gu' ? 'ટેમ્પ્લેટ' : 'Templates',
                meta: lang === 'gu' ? 'જુઓ / બનાવો' : 'View & Create',
                img: '/images/card-custom-invitations.jpg',
                alt: 'Ornate floral archway invitation backdrop',
                icon: MailOpen,
                calm: false,
              },
              {
                to: '/shok-sandesh',
                title: lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh',
                desc: lang === 'gu'
                  ? 'વિનમ્ર તૈયાર ટેમ્પ્લેટ અને સમિતિ દ્વારા ચકાસાયેલ બેસણાની સૂચનાઓ.'
                  : 'Dignified readymade templates & verified condolence notices.',
                tag: lang === 'gu' ? 'શાંત વિભાગ' : 'Verified',
                meta: lang === 'gu' ? 'વિભાગ ખોલો' : 'Open Desk',
                img: '/images/card-custom-shok-sandesh.jpg',
                alt: 'Shok Sandesh dignified notice artwork',
                icon: Flame,
                calm: true,
              },
              {
                to: '/scholarships',
                title: lang === 'gu' ? 'શિક્ષણ અને શિષ્યવૃત્તિ' : 'Education & Scholarships',
                desc: lang === 'gu'
                  ? 'કેળવણી મંડળ, તલોદ ફંડ, JITO અને સરકારી શિષ્યવૃત્તિ માર્ગદર્શન.'
                  : 'Kelvani Mandal, Talod Funds, JITO & government scholarships.',
                tag: lang === 'gu' ? 'શિક્ષણ' : 'Scholarships',
                meta: lang === 'gu' ? 'અરજી / વિગત' : 'Apply / Details',
                img: '/images/card-custom-scholarships.jpg',
                alt: 'Education and Scholarship artwork',
                icon: GraduationCap,
                calm: false,
              },
              {
                to: '/downloads',
                title: lang === 'gu' ? 'ડાઉનલોડ સેન્ટર' : 'Downloads',
                desc: lang === 'gu'
                  ? 'બંધારણ, સભ્ય ફોર્મ, શિષ્યવૃત્તિ ફોર્મ અને સમાજ પ્રકાશનો.'
                  : 'Bandharan, family forms, scholarship forms & publications.',
                tag: lang === 'gu' ? 'આર્કાઇવ' : 'Archive',
                meta: lang === 'gu' ? 'ડાઉનલોડ કરો' : 'Browse Files',
                img: '/images/card-custom-downloads.jpg',
                alt: 'Downloads center artwork with PDF, image, Excel, and Word files',
                icon: Download,
                calm: false,
              },
              {
                to: '/events',
                title: lang === 'gu' ? 'કાર્યક્રમો અને કેલેન્ડર' : 'Events',
                desc: lang === 'gu'
                  ? 'સમાજ મેળાવડા, ધાર્મિક પ્રસંગો અને Google Calendar RSVP.'
                  : 'Gatherings & religious events with direct Google Calendar RSVP.',
                tag: lang === 'gu' ? 'કેલેન્ડર' : 'Calendar',
                meta: lang === 'gu' ? `${publishedEvents.length} પ્રકાશિત` : `${publishedEvents.length} Scheduled`,
                img: '/images/card-custom-events.jpg',
                alt: 'Events — Connect, Participate, Celebrate artwork',
                icon: CalendarDays,
                calm: false,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className={`group rounded-2xl overflow-hidden flex flex-col border transition-all duration-300 hover:-translate-y-0.5 ${
                    card.calm
                      ? 'bg-[#F9FAFB] border-[#D1D5DB] hover:border-[#6B7280] hover:shadow-[0_12px_28px_-14px_rgba(75,85,99,0.22)]'
                      : 'bg-white border-[#E2E8F0] hover:border-[#263B8C]/40 hover:shadow-[0_12px_28px_-14px_rgba(38,59,140,0.20)]'
                  }`}
                >
                  <div className="relative aspect-[3/2] w-full overflow-hidden bg-white border-b border-[#F1F5F9]">
                    <img
                      src={card.img}
                      alt={card.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 rounded-full backdrop-blur-md px-2.5 py-0.5 text-[10px] font-mono font-medium uppercase tracking-[0.1em] border ${
                        card.calm
                          ? 'bg-white/85 text-[#4B5563] border-[#D1D5DB]'
                          : 'bg-white/88 text-[#263B8C] border-white/90'
                      }`}
                    >
                      {card.tag}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            card.calm
                              ? 'bg-[#E5E7EB] text-[#6B7280]'
                              : 'bg-[#263B8C]/[0.08] text-[#263B8C]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </span>
                        <h2
                          className={`font-display text-[15px] font-semibold leading-snug ${
                            card.calm ? 'text-[#374151]' : 'text-[#263B8C]'
                          }`}
                        >
                          {card.title}
                        </h2>
                      </div>
                      <p
                        className={`mt-2 text-xs leading-relaxed line-clamp-2 ${
                          card.calm ? 'text-[#6B7280]' : 'text-[#64748B]'
                        }`}
                      >
                        {card.desc}
                      </p>
                    </div>

                    <div
                      className={`flex items-center justify-between pt-2.5 border-t ${
                        card.calm ? 'border-[#E5E7EB]' : 'border-[#F1F5F9]'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-mono ${
                          card.calm ? 'text-[#6B7280]' : 'text-[#475569]'
                        }`}
                      >
                        {card.meta}
                      </span>
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-200 ${
                          card.calm
                            ? 'bg-[#E5E7EB] text-[#4B5563] group-hover:bg-[#4B5563] group-hover:text-white'
                            : 'bg-[#F1F5F9] text-[#263B8C] group-hover:bg-[#263B8C] group-hover:text-white'
                        }`}
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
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
              {liveStats
                ? lang === 'gu'
                  ? `લાઇવ DB: ${verifiedFamiliesCount.toLocaleString()} પરિવારો · ${verifiedMembersCount.toLocaleString()} સભ્યો. ચકાસાયેલ આંકડા.`
                  : `Live DB: ${verifiedFamiliesCount.toLocaleString()} families · ${verifiedMembersCount.toLocaleString()} members. Verified Supabase counts.`
                : lang === 'gu'
                ? `સંદર્ભ: ${HISTORICAL_2022_SUMMARY.total_families.toLocaleString()} પરિવારો · ${HISTORICAL_2022_SUMMARY.total_members.toLocaleString()} સભ્યો (૨૦૨૨ બુક).`
                : `Live DB: ${verifiedFamiliesCount} families · ${verifiedMembersCount} members. Zero fabricated counts.`}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[
              { num: displayZonesCount.toLocaleString(), label: lang === 'gu' ? 'સત્તાવાર ઝોન' : 'Official Zones' },
              { num: displayOrgsCount.toLocaleString(), label: lang === 'gu' ? 'સંલગ્ન ટ્રસ્ટો' : 'Affiliated Trusts' },
              {
                num: (liveStats ? verifiedFamiliesCount : HISTORICAL_2022_SUMMARY.total_families).toLocaleString(),
                label: liveStats
                  ? lang === 'gu' ? 'ચકાસાયેલ પરિવારો (લાઇવ)' : 'Verified Families (Live)'
                  : lang === 'gu' ? 'પરિવારો (૨૦૨૨ બુક)' : 'Families (2022 Ref)',
              },
              {
                num: (liveStats ? verifiedMembersCount : HISTORICAL_2022_SUMMARY.total_members).toLocaleString(),
                label: liveStats
                  ? lang === 'gu' ? 'ચકાસાયેલ સભ્યો (લાઇવ)' : 'Verified Members (Live)'
                  : lang === 'gu' ? 'સભ્યો (૨૦૨૨ બુક)' : 'Members (2022 Ref)',
              },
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

          <div className="space-y-2.5 pt-4 border-t border-white/15">
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#CBD5E1]">
              {usingLiveZones
                ? lang === 'gu' ? 'ઝોન મુજબ લાઇવ પરિવારો' : 'Live Families by Zone'
                : lang === 'gu' ? 'ઝોન મુજબ પરિવારો (૨૦૨૨ સંદર્ભ)' : 'Families by Zone (2022 Reference)'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
              {topZones.map((z) => (
                <div key={z.slug} className="flex items-center gap-4 text-xs">
                  <span className="w-28 truncate text-white">{lang === 'gu' ? z.name_gu : z.name_en}</span>
                  <div className="flex-1 h-[3px] rounded-full bg-white/18 overflow-hidden">
                    <div
                      className="h-full bg-[#E04F26]"
                      style={{ width: `${Math.max(10, Math.round((z.count / maxZoneFam) * 100))}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono text-[#FDE68A]">{z.count}</span>
                </div>
              ))}
            </div>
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
