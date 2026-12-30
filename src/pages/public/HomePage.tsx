import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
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

export function HomePage() {
  const { lang, state } = useApp();
  const [noticeFilter, setNoticeFilter] = useState<'all' | 'notices' | 'education' | 'shok'>('all');

  const bentoReveal = useReveal();
  const impactReveal = useReveal();
  const storiesReveal = useReveal();
  const trustReveal = useReveal();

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

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      {/* =====================================================================
          1. FULL-BLEED RESPONSIVE ARCHITECTURAL HERO (Mobile / Tablet / Laptop / Desktop)
      ===================================================================== */}
      <section className="relative w-full min-h-[72svh] sm:min-h-[68svh] md:min-h-[62svh] lg:h-[100svh] lg:min-h-[580px] lg:max-h-[960px] xl:max-h-[1080px] flex flex-col justify-end overflow-hidden bg-[#0F172A]">
        <img
          src="/images/hero-prestige.webp"
          alt="White Makrana marble Digambar Jain temple courtyard glowing softly at twilight"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[64%_26%] sm:object-[60%_20%] lg:object-[50%_15%] xl:object-[50%_20%]"
        />
        {/* Balanced directional scrim: preserves temple spires & golden glow while keeping text crisp */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(15,23,42,0.92) 0%, rgba(15,23,42,0.62) 30%, rgba(15,23,42,0.12) 58%, rgba(15,23,42,0.22) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1440px] 2xl:max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 xl:px-10 pt-24 sm:pt-28 pb-10 sm:pb-12 lg:pb-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
            <div className="max-w-2xl animate-hero-in">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0F172A]/80 backdrop-blur-md ring-1 ring-[#E7C88B]/45 px-3 py-1 text-[11px] font-semibold leading-snug tracking-[0.04em] text-[#F4DDA9] max-w-full">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C28E36] shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en}
                </span>
              </span>

              <h1 className="mt-3 sm:mt-4 font-display text-[26px] sm:text-4xl lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.14] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.48)]">
                {lang === 'gu' ? (
                  <>
                    પરિવારોને જોડતો,
                    <br />
                    <span className="text-[#F4DDA9]">વારસાને</span> જાળવતો સેતુ.
                  </>
                ) : (
                  <>
                    Connecting Families.
                    <br />
                    <span className="text-[#F4DDA9]">Preserving</span> Heritage.
                  </>
                )}
              </h1>

              <p className="mt-3 max-w-lg text-sm sm:text-[15px] text-[#F8FAFC] leading-relaxed font-normal [text-shadow:0_1px_10px_rgba(0,0,0,0.55)]">
                {lang === 'gu'
                  ? 'ઈ\u2011વસ્તીપત્રક, પરિવાર વૃક્ષ, લગ્ન પરિચય અને સમાજ સેવા માટેનું સત્તાવાર ડિજિટલ ઘર.'
                  : 'One trusted digital sanctuary for E\u2011Vastipatrak, lineage, matrimonial, and Samaj seva.'}
              </p>

              <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <IslandLink to="/directory" tone="light">
                  {lang === 'gu' ? 'ઈ\u2011વસ્તીપત્રક ખોલો' : 'Enter E\u2011Vastipatrak'}
                </IslandLink>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F172A]/70 ring-1 ring-white/50 hover:bg-[#0F172A]/90 transition-colors min-h-[40px]"
                >
                  {t(lang, 'heroCtaLogin')}
                </Link>
                <Link
                  to="/matrimonial"
                  className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs sm:text-sm font-semibold text-[#F4DDA9] hover:text-white hover:bg-white/10 transition-colors min-h-[38px]"
                >
                  <span>{t(lang, 'heroCtaMatrimonial')}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </Link>
              </div>
            </div>

            <div className="hidden md:flex flex-col items-start lg:items-end gap-1.5 text-left lg:text-right text-xs font-mono text-[#F8FAFC] animate-hero-in pb-1 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
              <span className="text-[#F4DDA9] font-medium uppercase tracking-[0.16em]">
                {lang === 'gu' ? ORG_CONTACT.motto_gu : ORG_CONTACT.motto_en}
              </span>
              <span>
                {lang === 'gu'
                  ? `રજી. ઓફિસ: ચૈતન્યધામ, ધણપ · ${ORG_CONTACT.reg_no_gu}`
                  : `Chaitanyadham, Dhanap · Reg. ${ORG_CONTACT.reg_no_en}`}
              </span>
              <span className="text-[#F1F5F9]">
                {OFFICIAL_ZONES.length} Zones · 22 Trusts · {HISTORICAL_2022_SUMMARY.total_families.toLocaleString()} Families (2022 Ref)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. ASYMMETRICAL DOUBLE-BEZEL BENTO (Signature Agency Ecosystem)
      ===================================================================== */}
      <section className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-11 lg:py-12">
        <div ref={bentoReveal.ref} className={bentoReveal.className}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5 sm:mb-6">
            <div>
              <span className="inline-block rounded-full bg-[#0F172A]/[0.05] ring-1 ring-[#0F172A]/[0.07] px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#92400E] mb-2">
                {lang === 'gu' ? 'ડિજિટલ સેવાઓ' : 'The Ecosystem'}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] leading-[1.18] text-[#0F172A]">
                {lang === 'gu' ? 'એક સમાજ. દરેક સેવા.' : 'One Samaj. Every Essential.'}
              </h2>
            </div>
            <p className="hidden md:block text-xs sm:text-sm text-[#334155] max-w-xs leading-relaxed">
              {lang === 'gu'
                ? 'સુરક્ષિત, દ્વિભાષી અને સમિતિ દ્વારા ચકાસાયેલ સેવાઓ.'
                : 'Private, bilingual, and committee-verified tools built for generations.'}
            </p>
          </div>

          {/* Asymmetrical Bento Grid (1-col mobile, spacious 2-col tablet portrait, 8/4+4/4/4+6/6 desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4">
            {/* Tile 1: E-Vastipatrak (Full-width tablet, col-span-8 desktop) */}
            <Link to="/directory" className="group md:col-span-12 lg:col-span-8 bezel-outer block transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5">
              <div className="bezel-inner h-full overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div>
                    <div className="h-9 w-9 rounded-full bg-[#1E3A8A]/[0.09] text-[#1E3A8A] flex items-center justify-center mb-3.5">
                      <Users className="h-4 w-4" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A]">
                      {lang === 'gu' ? 'ઈ\u2011વસ્તીપત્રક' : 'Digital E\u2011Vastipatrak'}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#334155] leading-relaxed">
                      {lang === 'gu'
                        ? 'નામ, ગોત્ર, વતન, શહેર અથવા બ્લડ ગ્રુપ દ્વારા ચકાસાયેલ પરિવારો શોધો.'
                        : 'Search families by name, village, gotra, city, or blood group with strict privacy masks.'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#0F172A]/[0.07]">
                    <span className="text-[11px] font-mono text-[#92400E]">
                      {verifiedMembersCount} Verified · {OFFICIAL_ZONES.length} Zones
                    </span>
                    <span className="h-7 w-7 rounded-full bg-[#0F172A] text-[#F8FAFC] flex items-center justify-center transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </span>
                  </div>
                </div>
                <div className="sm:col-span-5 relative h-48 sm:h-auto sm:min-h-[210px] overflow-hidden">
                  <img
                    src="/images/community-gathering.webp"
                    alt="Warm heritage hall representing the Jain community"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
                  />
                </div>
              </div>
            </Link>

            {/* Tile 2: Matrimonial (Obsidian Luxury Dark Tile — col-span-6 tablet, col-span-4 desktop) */}
            <Link to="/matrimonial" className="group md:col-span-6 lg:col-span-4 bezel-outer block transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5">
              <div className="bezel-inner-dark h-full p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="h-9 w-9 rounded-full bg-white/10 text-[#E7C88B] flex items-center justify-center">
                      <Heart className="h-4 w-4" strokeWidth={1.5} />
                    </div>
                    <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#E7C88B]">Private</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-white leading-tight">
                    {lang === 'gu' ? 'લગ્ન પરિચય' : 'Jain Matrimonial'}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
                    {lang === 'gu'
                      ? 'ફોન નંબર ગુપ્ત. બંને પક્ષની સંમતિ પછી જ સંપર્ક.'
                      : 'Hidden contact defaults. Details unlock only upon mutual consent.'}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/12">
                  <span className="text-[11px] font-mono text-[#E7C88B]">{verifiedMatCount} Active</span>
                  <span className="h-7 w-7 rounded-full bg-white/12 text-white flex items-center justify-center transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </span>
                </div>
              </div>
            </Link>

            {/* Tile 3: Family Tree */}
            <Link to="/family-tree" className="group md:col-span-6 lg:col-span-4 bezel-outer block transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5">
              <div className="bezel-inner h-full p-4 sm:p-5 flex flex-col justify-between gap-3.5">
                <div>
                  <div className="h-8 w-8 rounded-full bg-[#0F172A]/[0.05] text-[#0F172A] flex items-center justify-center mb-3">
                    <GitBranch className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                    {lang === 'gu' ? 'પરિવાર વૃક્ષ' : 'Family Tree'}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#334155]">
                    {lang === 'gu' ? 'બહુ-પેઢી વંશાવળી અને PDF એક્સપોર્ટ.' : 'Interactive lineage graph with zoom & PDF export.'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1E3A8A]">
                  {lang === 'gu' ? 'ખોલો' : 'Explore'} <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            {/* Tile 4: Digital Invitations */}
            <Link to="/invitations" className="group md:col-span-6 lg:col-span-4 bezel-outer block transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5">
              <div className="bezel-inner h-full p-4 sm:p-5 flex flex-col justify-between gap-3.5">
                <div>
                  <div className="h-8 w-8 rounded-full bg-[#C28E36]/[0.16] text-[#78350F] flex items-center justify-center mb-3">
                    <MailOpen className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                    {lang === 'gu' ? 'આમંત્રણ પત્રિકા' : 'Invitations'}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#334155]">
                    {lang === 'gu' ? 'RSVP અને WhatsApp શેરિંગ સાથે.' : 'Unique share links, RSVP & WhatsApp cards.'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1E3A8A]">
                  {lang === 'gu' ? 'જુઓ / મોકલો' : 'View & Share'} <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            {/* Tile 5: Shok Sandesh (Calm Monochrome Stone) */}
            <Link to="/shok-sandesh" className="group md:col-span-6 lg:col-span-4 bezel-outer block transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5">
              <div className="bezel-inner-calm h-full p-4 sm:p-5 flex flex-col justify-between gap-3.5">
                <div>
                  <div className="h-8 w-8 rounded-full bg-black/[0.06] text-[#1F1F1F] flex items-center justify-center mb-3">
                    <Flame className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#1F1F1F]">
                    {lang === 'gu' ? 'શોક સંદેશ' : 'Shok Sandesh'}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                    {lang === 'gu' ? 'ચકાસાયેલ બેસણું અને શ્રદ્ધાંજલિ સૂચનાઓ.' : 'Dignified, ad-free verified condolence notices.'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1F1F1F]">
                  {lang === 'gu' ? 'વિભાગ ખોલો' : 'Open Desk'} <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            {/* Tile 6: Scholarships (full-width tablet, col-span-6 desktop with warm photo strip) */}
            <Link to="/scholarships" className="group md:col-span-12 lg:col-span-6 bezel-outer block transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5">
              <div className="bezel-inner h-full overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div>
                    <GraduationCap className="h-4 w-4 text-[#1E3A8A] mb-2.5" strokeWidth={1.5} />
                    <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                      {lang === 'gu' ? 'શિક્ષણ અને શિષ્યવૃત્તિ' : 'Education & Scholarships'}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#334155]">
                      {lang === 'gu' ? 'કેળવણી મંડળ, તલોદ ફંડ, JITO અને MYSY.' : 'Kelvani Mandal, Talod Funds, JITO & MYSY.'}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1E3A8A]">Apply / Details →</span>
                </div>
                <div className="sm:col-span-5 h-40 sm:h-auto sm:min-h-[160px] overflow-hidden">
                  <img
                    src="/images/education-heritage.webp"
                    alt="Warm scholarly library representing Jain education"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </div>
            </Link>

            {/* Tile 7: Downloads & Events quick split (full-width tablet, col-span-6 desktop) */}
            <div className="md:col-span-12 lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <Link to="/downloads" className="group bezel-outer block transition-transform duration-700 hover:-translate-y-0.5">
                <div className="bezel-inner h-full p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div>
                    <Download className="h-4 w-4 text-[#0F172A] mb-2.5" strokeWidth={1.5} />
                    <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                      {lang === 'gu' ? 'ડાઉનલોડ' : 'Downloads'}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#334155]">
                      {lang === 'gu' ? 'બંધારણ અને ફોર્મ' : 'Forms & Bandharan'}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1E3A8A]">Archive →</span>
                </div>
              </Link>
              <Link to="/events" className="group bezel-outer block transition-transform duration-700 hover:-translate-y-0.5">
                <div className="bezel-inner h-full p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div>
                    <CalendarDays className="h-4 w-4 text-[#0F172A] mb-2.5" strokeWidth={1.5} />
                    <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                      {lang === 'gu' ? 'કાર્યક્રમો' : 'Events'}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#334155]">
                      {publishedEvents.length} {lang === 'gu' ? 'પ્રકાશિત' : 'Scheduled'}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1E3A8A]">Calendar →</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. OBSIDIAN IMPACT BAND — Architectural numerals & 2022 zone distribution
      ===================================================================== */}
      <section className="bg-[#0F172A] text-[#F8FAFC] py-8 sm:py-11 lg:py-12">
        <div ref={impactReveal.ref} className={`max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 space-y-6 ${impactReveal.className}`}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#E7C88B] mb-2">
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
              <div key={stat.label} className="space-y-1 border-l border-white/15 pl-4">
                <div className="font-display text-2xl sm:text-4xl font-medium text-[#E7C88B] tabular-nums">
                  {stat.num}
                </div>
                <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#E2E8F0]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3 pt-4 border-t border-white/10">
            {topZones.map((z) => (
              <div key={z.slug} className="flex items-center gap-4 text-xs">
                <span className="w-28 truncate text-[#F8FAFC]">{lang === 'gu' ? z.name_gu : z.name_en}</span>
                <div className="flex-1 h-[2px] bg-white/15">
                  <div
                    className="h-full bg-[#C28E36]"
                    style={{ width: `${Math.max(10, Math.round((z.historical_2022_families / maxZoneFam) * 100))}%` }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-[#E7C88B]">{z.historical_2022_families}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. EDITORIAL STORIES, NOTICES & INVITATIONS (Spacious magazine rhythm)
      ===================================================================== */}
      <section className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-11 lg:py-12">
        <div ref={storiesReveal.ref} className={storiesReveal.className}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0F172A]/12 pb-4 mb-5">
            <div>
              <span className="inline-block rounded-full bg-[#0F172A]/[0.05] px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#92400E] mb-2">
                {lang === 'gu' ? 'અપડેટ્સ' : 'Journal & Notices'}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A]">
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
                      ? 'border-[#1E3A8A] text-[#0F172A]'
                      : 'border-transparent text-[#334155] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Featured */}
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
                      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#92400E]">
                        {publishedNews[0].category} · {formatDate(publishedNews[0].published_at, lang)}
                      </p>
                      <h3 className="mt-1.5 font-display text-base sm:text-xl font-semibold text-[#0F172A] leading-snug">
                        {lang === 'gu' ? publishedNews[0].title_gu : publishedNews[0].title_en}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#334155] leading-relaxed line-clamp-2 sm:line-clamp-3">
                        {lang === 'gu' ? publishedNews[0].summary_gu : publishedNews[0].summary_en}
                      </p>
                    </div>
                  </div>
                </Link>
              </article>
            )}

            {/* Right Clean Ledger */}
            <div className="lg:col-span-6 divide-y divide-[#0F172A]/12 border-t border-[#0F172A]/12 lg:border-t-0">
              {noticeFilter === 'shok' ? (
                approvedShok.length > 0 ? (
                  approvedShok.map((s) => (
                    <Link key={s.id} to={`/shok-sandesh/${s.slug}`} className="block py-3.5 group">
                      <p className="text-[11px] font-mono text-[#555555]">{formatDate(s.date_of_passing, lang)}</p>
                      <h3 className="mt-1 font-display text-sm sm:text-[15px] font-semibold text-[#1F1F1F] group-hover:underline leading-snug">
                        {lang === 'gu' && s.deceased_name_gu ? s.deceased_name_gu : s.deceased_name_en}
                      </h3>
                    </Link>
                  ))
                ) : (
                  <p className="py-5 text-sm text-[#334155]">No verified condolence notices published.</p>
                )
              ) : (
                filteredNotices.map((n) => (
                  <Link key={n.id} to="/news" className="block py-3.5 group">
                    <p className="text-[11px] font-mono text-[#92400E]">{formatDate(n.published_at, lang)}</p>
                    <h3 className="mt-1 font-display text-sm sm:text-[15px] font-semibold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors leading-snug">
                      {lang === 'gu' ? n.title_gu : n.title_en}
                    </h3>
                  </Link>
                ))
              )}

              {/* Upcoming Invitations / Events compact link */}
              {approvedInvitations.slice(0, 1).map((inv) => {
                const url = `${window.location.origin}/invitations/${inv.slug}`;
                return (
                  <div key={inv.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono text-[#92400E]">INVITATION · {formatDate(inv.event_date, lang)}</p>
                      <Link to={`/invitations/${inv.slug}`} className="block mt-0.5 font-display text-sm sm:text-[15px] font-semibold text-[#0F172A] hover:text-[#1E3A8A] leading-snug">
                        {lang === 'gu' && inv.title_gu ? inv.title_gu : inv.title_en}
                      </Link>
                    </div>
                    <a
                      href={buildWhatsAppUrl(formatInvitationWhatsApp({ title: inv.title_en, eventDate: inv.event_date, eventTime: inv.event_time, venue: inv.venue, hostName: inv.host_name, url }, lang))}
                      target="_blank"
                      rel="noreferrer"
                      className="h-8 w-8 rounded-full bg-[#0F172A]/[0.06] flex items-center justify-center shrink-0"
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
                    <p className="text-[11px] font-mono text-[#92400E]">EVENT · {formatDate(ev.event_date, lang)}</p>
                    <p className="mt-0.5 font-display text-sm sm:text-[15px] font-semibold text-[#0F172A] leading-snug">
                      {lang === 'gu' && ev.title_gu ? ev.title_gu : ev.title_en}
                    </p>
                    <p className="text-xs text-[#475569] flex items-center gap-1 mt-1"><MapPin className="h-3 w-3 shrink-0" /> {ev.venue}</p>
                  </div>
                  <a
                    href={buildGoogleCalendarUrl({ title: ev.title_en, details: ev.description_en, location: ev.venue, date: ev.event_date, startTime: ev.start_time })}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-[#1E3A8A] shrink-0"
                  >
                    + Cal
                  </a>
                </div>
              ))}

              <div className="pt-5">
                <IslandLink to="/news" tone="dark">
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
      <section className="bg-[#F1F5F9] py-8 sm:py-11 lg:py-12">
        <div ref={trustReveal.ref} className={`max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 ${trustReveal.className}`}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-block rounded-full bg-[#0F172A]/[0.06] px-3 py-0.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#92400E] mb-2">
                {lang === 'gu' ? 'સંલગ્ન સંસ્થાઓ' : 'Institutional Family'}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A]">
                {lang === 'gu' ? '૨૨ ટ્રસ્ટો, મંદિરો અને ફોરમ.' : '22 Affiliated Trusts & Institutions.'}
              </h2>
            </div>
            <IslandLink to="/organization" tone="sandstone">
              {lang === 'gu' ? 'સંપૂર્ણ યાદી જુઓ' : 'Explore All 22'}
            </IslandLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-12 border-t border-[#0F172A]/15 divide-y md:divide-y-0 divide-[#0F172A]/15">
            {state.orgs.slice(0, 8).map((org, idx) => (
              <div
                key={org.id}
                className={`py-3.5 md:border-b md:border-[#0F172A]/15 items-baseline justify-between gap-4 ${idx >= 4 ? 'hidden md:flex' : 'flex'}`}
              >
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="text-[11px] font-mono text-[#92400E] shrink-0">{String(idx + 1).padStart(2, '0')}</span>
                  <h3 className="font-medium text-xs sm:text-[13px] text-[#0F172A] leading-snug line-clamp-2">
                    {lang === 'gu' ? org.name_gu : org.name_en}
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-[#475569] shrink-0">{org.city}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
