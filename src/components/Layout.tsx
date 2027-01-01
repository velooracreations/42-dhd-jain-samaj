import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Phone,
  Mail,
  MapPin,
  Shield,
  Users,
  Heart,
  Flame,
  LogOut,
  LayoutDashboard,
  Home,
  GitBranch,
  ArrowUpRight,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { ORG_CONTACT } from '@/lib/verifiedData';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  to?: string;
  children?: { label: string; to: string }[];
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { lang, setLang, seniorFont, toggleSeniorFont, state, logout, toasts } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollYRef = useRef(0);
  const navRef = useRef<HTMLElement>(null);

  const isHome = location.pathname === '/';
  const isShokMode = location.pathname.startsWith('/shok-sandesh');
  const isAdmin = ['super_admin', 'main_admin', 'committee_admin', 'content_editor'].includes(
    state.session?.role || ''
  );

  // Close menus cleanly and reveal header on any route navigation
  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
    setNavHidden(false);
    lastScrollYRef.current = 0;
  }, [location.pathname]);

  // Frosted glass elevation + smooth auto-hide on scroll down, reveal on scroll up
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const delta = y - lastScrollYRef.current;
      if (y < 64 || mobileOpen || openMenu) {
        setNavHidden(false);
      } else if (delta > 8) {
        setNavHidden(true);
      } else if (delta < -6) {
        setNavHidden(false);
      }
      lastScrollYRef.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen, openMenu]);

  useEffect(() => {
    document.documentElement.classList.toggle('shok-mode', isShokMode);
    return () => {
      document.documentElement.classList.remove('shok-mode');
    };
  }, [isShokMode]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const navGroups: NavItem[] = [
    {
      label: t(lang, 'navAboutGroup'),
      children: [
        { label: t(lang, 'navAbout'), to: '/about' },
        { label: t(lang, 'navOrganization'), to: '/organization' },
        { label: t(lang, 'navGallery'), to: '/gallery' },
      ],
    },
    {
      label: t(lang, 'navCommunityGroup'),
      children: [
        { label: t(lang, 'navDirectory'), to: '/directory' },
        { label: t(lang, 'navFamilyTree'), to: '/family-tree' },
        { label: t(lang, 'navMatrimonial'), to: '/matrimonial' },
        { label: t(lang, 'navBusiness'), to: '/business' },
      ],
    },
    {
      label: t(lang, 'navUpdatesGroup'),
      children: [
        { label: t(lang, 'navNews'), to: '/news' },
        { label: t(lang, 'navEvents'), to: '/events' },
        { label: t(lang, 'navInvitations'), to: '/invitations' },
        { label: t(lang, 'navShokSandesh'), to: '/shok-sandesh' },
      ],
    },
    {
      label: t(lang, 'navResourcesGroup'),
      children: [
        { label: t(lang, 'navScholarships'), to: '/scholarships' },
        { label: t(lang, 'navDownloads'), to: '/downloads' },
        { label: t(lang, 'navContact'), to: '/contact' },
      ],
    },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <div className={cn('min-h-[100dvh] flex flex-col', isShokMode ? 'bg-[#F4F3F1] text-[#374151]' : 'bg-[#F8FAFC] text-[#334155]')}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-[#263B8C] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* SLIM FROSTED GLASS FLOATING NAVBAR (auto-hides on scroll down, reveals on scroll up) */}
      <header
        onFocusCapture={() => setNavHidden(false)}
        className={cn(
          'no-print fixed top-2.5 sm:top-3 inset-x-0 z-40 px-3 sm:px-5 pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          navHidden ? '-translate-y-[140%] opacity-0' : 'translate-y-0 opacity-100'
        )}
      >
        <div
          className={cn(
            'pointer-events-auto max-w-[1440px] 2xl:max-w-[1600px] mx-auto rounded-full backdrop-blur-2xl backdrop-saturate-[1.8] px-2.5 sm:px-4 h-[48px] sm:h-[52px] flex items-center justify-between gap-2 sm:gap-3 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] border',
            isShokMode
              ? cn(
                  scrolled
                    ? 'bg-white/80 border-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_28px_-12px_rgba(0,0,0,0.18)]'
                    : 'bg-white/70 border-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_24px_-12px_rgba(0,0,0,0.12)]'
                )
              : cn(
                  scrolled
                    ? 'bg-white/78 border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_14px_34px_-14px_rgba(15,23,42,0.24)]'
                    : 'bg-white/68 border-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_10px_28px_-12px_rgba(15,23,42,0.20)]'
                )
          )}
        >
          <Link to="/" onClick={() => setMobileOpen(false)} className="pl-0.5 shrink-0 rounded-full">
            <BrandLogo calm={isShokMode} size="sm" />
          </Link>

          {/* Desktop Center Nav (xl+ prevents crowded pill on iPad landscape 1024px) */}
          <nav ref={navRef} className="hidden xl:flex items-center gap-0.5" aria-label="Main navigation">
            {navGroups.map((group) => {
              const groupActive = Boolean(
                group.children?.some((c) => location.pathname === c.to || location.pathname.startsWith(`${c.to}/`))
              );
              return (
                <div
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(group.label)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === group.label ? null : group.label)}
                    className={cn(
                      'inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[13px] transition-colors cursor-pointer whitespace-nowrap min-h-[34px]',
                      groupActive
                        ? isShokMode
                          ? 'bg-[#4B5563]/10 text-[#374151] font-semibold'
                          : 'bg-[#263B8C]/12 text-[#263B8C] font-semibold'
                        : 'font-medium text-[#334155] hover:bg-[#475569]/[0.07]'
                    )}
                    aria-expanded={openMenu === group.label}
                    aria-haspopup="menu"
                  >
                    {group.label}
                    <ChevronDown
                      className={cn('h-3.5 w-3.5 opacity-65 transition-transform duration-300', openMenu === group.label && 'rotate-180')}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </button>
                  {openMenu === group.label && (
                    <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-60 z-50" role="menu">
                      <div className="rounded-2xl bg-white/88 backdrop-blur-2xl backdrop-saturate-150 border border-white/75 shadow-[0_20px_48px_-14px_rgba(15,23,42,0.24)] p-1.5">
                        {group.children!.map((child) => {
                          const childActive =
                            location.pathname === child.to || location.pathname.startsWith(`${child.to}/`);
                          return (
                            <Link
                              key={child.to}
                              to={child.to}
                              role="menuitem"
                              onClick={() => setOpenMenu(null)}
                              className={cn(
                                'flex items-center justify-between px-3.5 py-2 rounded-xl text-[13px] font-medium transition-colors',
                                childActive
                                  ? isShokMode
                                    ? 'bg-[#EBEAE6] text-[#374151] font-semibold'
                                    : 'bg-[#263B8C] text-white'
                                  : 'text-[#334155] hover:bg-[#475569]/[0.06]'
                              )}
                            >
                              <span>{child.label}</span>
                              {childActive && <span className={cn('h-1.5 w-1.5 rounded-full', isShokMode ? 'bg-[#4B5563]' : 'bg-[#E7C88B]')} aria-hidden="true" />}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Desktop A+ Senior Text Toggle */}
            <button
              type="button"
              onClick={toggleSeniorFont}
              aria-pressed={seniorFont}
              aria-label={seniorFont ? t(lang, 'seniorTextOff') : t(lang, 'seniorTextOn')}
              title={seniorFont ? t(lang, 'seniorTextOff') : t(lang, 'seniorTextOn')}
              className={cn(
                'hidden xl:inline-flex items-center justify-center rounded-full px-2.5 h-[30px] text-xs font-semibold cursor-pointer transition-colors border',
                seniorFont
                  ? isShokMode
                    ? 'bg-[#4B5563] text-white border-[#4B5563]'
                    : 'bg-[#263B8C] text-white border-[#263B8C]'
                  : 'bg-white/45 text-[#334155] border-[#CBD5E1]/15 hover:bg-white/80'
              )}
            >
              A+
            </button>

            <div className="inline-flex items-center rounded-full bg-[#475569]/[0.07] p-0.5 border border-white/50" role="group" aria-label="Language switcher">
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={cn(
                  'min-w-[32px] px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors h-[26px] text-center',
                  lang === 'en'
                    ? isShokMode ? 'bg-[#4B5563] text-white' : 'bg-[#263B8C] text-white'
                    : 'text-[#334155]/80 hover:text-[#334155]'
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('gu')}
                aria-pressed={lang === 'gu'}
                className={cn(
                  'min-w-[32px] px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors h-[26px] text-center',
                  lang === 'gu'
                    ? isShokMode ? 'bg-[#4B5563] text-white' : 'bg-[#263B8C] text-white'
                    : 'text-[#334155]/80 hover:text-[#334155]'
                )}
              >
                ગુ
              </button>
            </div>

            {/* Desktop Member / Admin Pill (xl+) */}
            <div className="hidden xl:flex items-center gap-1.5">
              {state.session ? (
                <>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/75 text-[#334155] border border-[#CBD5E1]/12 hover:bg-white h-[32px]"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{t(lang, 'navDashboard')}</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#263B8C] text-white hover:bg-[#1D2D6E] h-[32px]"
                    >
                      <Shield className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{t(lang, 'navAdmin')}</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label={t(lang, 'navLogout')}
                    className="h-8 w-8 rounded-full text-[#334155] hover:bg-[#475569]/10 flex items-center justify-center cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.7} />
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className={cn(
                    'group inline-flex items-center gap-2 rounded-full pl-3.5 pr-1 h-[34px] text-xs font-semibold transition-all duration-300',
                    isShokMode
                      ? 'bg-[#4B5563] text-white hover:bg-[#374151]'
                      : 'bg-[#263B8C] text-white hover:bg-[#263B8C]'
                  )}
                >
                  <span>{t(lang, 'navLogin')}</span>
                  <span className="h-6 w-6 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </span>
                </Link>
              )}
            </div>

            {/* Tablet Quick Action Pill (md → xl) */}
            <div className="hidden md:flex xl:hidden items-center gap-1.5">
              {state.session ? (
                <>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/75 text-[#334155] border border-[#CBD5E1]/12 hover:bg-white h-[32px]"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{t(lang, 'navDashboard')}</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-[#263B8C] text-white hover:bg-[#1D2D6E] h-[32px]"
                      aria-label={t(lang, 'navAdmin')}
                    >
                      <Shield className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span className="hidden lg:inline">{t(lang, 'navAdmin')}</span>
                    </Link>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3.5 h-[32px] text-xs font-semibold transition-colors',
                    isShokMode
                      ? 'bg-[#4B5563] text-white hover:bg-[#374151]'
                      : 'bg-[#263B8C] text-white hover:bg-[#263B8C]'
                  )}
                >
                  <span>{t(lang, 'navLogin')}</span>
                </Link>
              )}
            </div>

            {/* Morphing Hamburger → X Trigger (Mobile & Tablet) */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className={cn(
                'xl:hidden relative h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors',
                isShokMode ? 'bg-[#4B5563] text-white' : 'bg-[#263B8C] text-white'
              )}
            >
              <span className={cn('absolute h-[1.5px] w-4 bg-current transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]', mobileOpen ? 'rotate-45 translate-y-0' : '-translate-y-[4px]')} />
              <span className={cn('absolute h-[1.5px] w-4 bg-current transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]', mobileOpen ? '-rotate-45 translate-y-0' : 'translate-y-[4px]')} />
            </button>
          </div>
        </div>
      </header>

      {/* SCREEN-FILLING GLASS OVERLAY MENU (Mobile 1-col & Tablet 2-col) */}
      <div
        className={cn(
          'no-print fixed inset-0 z-30 xl:hidden backdrop-blur-3xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] overflow-y-auto pt-24 pb-28 px-6 md:px-10',
          isShokMode ? 'bg-[#4B5563]/96 text-[#F4F3F1]' : 'bg-[#475569]/95 text-[#F8FAFC]',
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        aria-hidden={!mobileOpen}
      >
        <div className="max-w-md md:max-w-3xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-10 space-y-0.5 md:space-y-0">
            {[
              { label: t(lang, 'navHome'), to: '/' },
              { label: t(lang, 'navAbout'), to: '/about' },
              { label: t(lang, 'navDirectory'), to: '/directory' },
              { label: t(lang, 'navFamilyTree'), to: '/family-tree' },
              { label: t(lang, 'navMatrimonial'), to: '/matrimonial' },
              { label: t(lang, 'navBusiness'), to: '/business' },
              { label: t(lang, 'navInvitations'), to: '/invitations' },
              { label: t(lang, 'navShokSandesh'), to: '/shok-sandesh' },
              { label: t(lang, 'navOrganization'), to: '/organization' },
              { label: t(lang, 'navGallery'), to: '/gallery' },
              { label: t(lang, 'navScholarships'), to: '/scholarships' },
              { label: t(lang, 'navDownloads'), to: '/downloads' },
              { label: t(lang, 'navEvents'), to: '/events' },
              { label: t(lang, 'navNews'), to: '/news' },
              { label: t(lang, 'navContact'), to: '/contact' },
            ].map((item, idx) => {
              const active =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  style={{ transitionDelay: mobileOpen ? `${idx * 22}ms` : '0ms' }}
                  className={cn(
                    'py-2.5 md:py-3 border-b border-white/12 font-display text-xl sm:text-2xl font-medium flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]',
                    active
                      ? isShokMode ? 'text-white font-semibold' : 'text-[#E7C88B] font-semibold'
                      : isShokMode ? 'text-[#DEDCD7] hover:text-white' : 'text-[#F8FAFC] hover:text-[#E7C88B]',
                    mobileOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                  )}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className={cn('h-4 w-4 shrink-0', isShokMode ? 'text-[#D4D1CC]' : 'text-[#E7C88B]')} strokeWidth={1.5} />
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-3 pt-2">
            {state.session ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-3 rounded-full bg-[#F8FAFC] text-[#334155] text-sm font-semibold min-h-[44px] flex items-center justify-center">
                  {t(lang, 'navDashboard')}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'md:px-6 text-center py-3 rounded-full text-sm font-semibold min-h-[44px] flex items-center justify-center',
                      isShokMode ? 'bg-white/15 text-white ring-1 ring-white/25' : 'bg-[#263B8C] text-white'
                    )}
                  >
                    {t(lang, 'navAdmin')}
                  </Link>
                )}
                <button type="button" onClick={handleLogout} className="px-5 py-3 rounded-full ring-1 ring-white/25 text-sm font-medium cursor-pointer min-h-[44px]">
                  {t(lang, 'navLogout')}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'w-full md:flex-1 text-center py-3.5 rounded-full text-sm font-semibold min-h-[46px] flex items-center justify-center',
                  isShokMode ? 'bg-white text-[#374151]' : 'bg-[#E7C88B] text-[#334155]'
                )}
              >
                {t(lang, 'navLogin')}
              </Link>
            )}
            <button
              type="button"
              onClick={toggleSeniorFont}
              aria-pressed={seniorFont}
              className="w-full md:w-auto md:px-6 py-2.5 md:py-3 rounded-full ring-1 ring-white/25 text-xs font-medium text-white cursor-pointer min-h-[44px]"
            >
              {seniorFont ? t(lang, 'seniorTextOff') : t(lang, 'seniorTextOn')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content (top padding accounts for slim floating glass header on inner pages; Home hero is full-bleed!) */}
      <main id="main-content" className={cn('flex-1', isHome ? '' : 'pt-16 sm:pt-[70px]')}>
        {children}
      </main>

      {/* Architectural Dark Footer */}
      <footer
        className={cn(
          'no-print pb-24 lg:pb-0',
          isShokMode ? 'bg-[#4B5563] text-[#E5E3DF]' : 'bg-[#263B8C] text-[#F1F5F9]'
        )}
      >
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-3">
              <BrandLogo calm={isShokMode} dark={true} size="lg" />
              <div className="space-y-1 text-xs sm:text-sm text-[#F1F5F9] leading-relaxed max-w-md pt-0.5">
                <p>
                  <strong className={cn(isShokMode ? 'text-white' : 'text-[#E7C88B]')}>
                    {lang === 'gu' ? 'રજી. ઓફિસ: ' : 'Reg. Office: '}
                  </strong>
                  {lang === 'gu' ? ORG_CONTACT.reg_office_gu : ORG_CONTACT.reg_office_en}
                </p>
                <p className="text-xs font-mono text-[#E2E8F0]">
                  {lang === 'gu' ? 'રજી. નં.: ' : 'Reg. No.: '}
                  {lang === 'gu' ? ORG_CONTACT.reg_no_gu : ORG_CONTACT.reg_no_en}
                </p>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className={cn('text-xs font-mono uppercase tracking-[0.14em] mb-4 whitespace-nowrap', isShokMode ? 'text-white' : 'text-[#E7C88B]')}>
                {t(lang, 'footerLinks')}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[#E2E8F0]">
                <li><Link to="/about" className="hover:text-white transition-colors">{t(lang, 'navAbout')}</Link></li>
                <li><Link to="/organization" className="hover:text-white transition-colors">{t(lang, 'navOrganization')}</Link></li>
                <li><Link to="/news" className="hover:text-white transition-colors">{t(lang, 'navNews')}</Link></li>
                <li><Link to="/events" className="hover:text-white transition-colors">{t(lang, 'navEvents')}</Link></li>
                <li><Link to="/scholarships" className="hover:text-white transition-colors">{t(lang, 'navScholarships')}</Link></li>
                <li><Link to="/downloads" className="hover:text-white transition-colors">{t(lang, 'navDownloads')}</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className={cn('text-xs font-mono uppercase tracking-[0.14em] mb-4 whitespace-nowrap', isShokMode ? 'text-white' : 'text-[#E7C88B]')}>
                {t(lang, 'footerServices')}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[#E2E8F0]">
                <li><Link to="/directory" className="hover:text-white transition-colors">{t(lang, 'navDirectory')}</Link></li>
                <li><Link to="/family-tree" className="hover:text-white transition-colors">{t(lang, 'navFamilyTree')}</Link></li>
                <li><Link to="/matrimonial" className="hover:text-white transition-colors">{t(lang, 'navMatrimonial')}</Link></li>
                <li><Link to="/invitations" className="hover:text-white transition-colors">{t(lang, 'navInvitations')}</Link></li>
                <li><Link to="/shok-sandesh" className="hover:text-white transition-colors">{t(lang, 'navShokSandesh')}</Link></li>
                <li><Link to="/admin" className="hover:text-white transition-colors">{t(lang, 'navAdmin')}</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-2.5 text-xs sm:text-sm text-[#E2E8F0]">
              <h3 className={cn('text-xs font-mono uppercase tracking-[0.14em] mb-4 whitespace-nowrap', isShokMode ? 'text-white' : 'text-[#E7C88B]')}>
                {t(lang, 'footerContact')}
              </h3>
              <p className="flex items-start gap-2.5">
                <MapPin className={cn('h-4 w-4 mt-1 shrink-0', isShokMode ? 'text-white' : 'text-[#E7C88B]')} strokeWidth={1.4} />
                <span>{lang === 'gu' ? ORG_CONTACT.reg_office_gu : ORG_CONTACT.reg_office_en}</span>
              </p>
              {ORG_CONTACT.phone && (
                <a href={`tel:${ORG_CONTACT.phone_raw}`} className="flex items-center gap-2.5 hover:text-white">
                  <Phone className={cn('h-4 w-4', isShokMode ? 'text-white' : 'text-[#E7C88B]')} strokeWidth={1.4} />
                  <span>{ORG_CONTACT.phone}</span>
                </a>
              )}
              <a href={`mailto:${ORG_CONTACT.email}`} className="flex items-center gap-2.5 hover:text-white break-all">
                <Mail className={cn('h-4 w-4 shrink-0', isShokMode ? 'text-white' : 'text-[#E7C88B]')} strokeWidth={1.4} />
                <span>{ORG_CONTACT.email}</span>
              </a>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#E2E8F0]">
            <p>© {new Date().getFullYear()} {ORG_CONTACT.full_trust_en}.</p>
            <div className="flex items-center gap-5">
              <Link to="/contact#privacy" className="hover:text-white">{t(lang, 'footerPrivacy')}</Link>
              <Link to="/contact#terms" className="hover:text-white">{t(lang, 'footerTerms')}</Link>
              <Link to="/contact#dpdp" className="hover:text-white">{t(lang, 'footerDpdp')}</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Slim Floating Bottom Dock on Mobile & Tablet Portrait (< lg, hides when overlay menu is open) */}
      <nav
        aria-label="Mobile and tablet quick dock"
        className={cn(
          'no-print lg:hidden fixed bottom-3 md:bottom-4 inset-x-3 z-40 pb-[env(safe-area-inset-bottom)] transition-opacity duration-300',
          mobileOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
        )}
      >
        <div
          className={cn(
            'max-w-sm md:max-w-md mx-auto rounded-full backdrop-blur-2xl ring-1 ring-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.28)] grid grid-cols-5 px-1.5 md:px-2.5 py-1.5 gap-0.5 md:gap-1',
            isShokMode ? 'bg-[#4B5563]/95' : 'bg-[#475569]/94'
          )}
        >
          {[
            { to: '/', label: lang === 'gu' ? 'હોમ' : 'Home', icon: Home },
            { to: '/directory', label: lang === 'gu' ? 'ડિરે.' : 'Directory', icon: Users },
            { to: '/family-tree', label: lang === 'gu' ? 'વૃક્ષ' : 'Tree', icon: GitBranch },
            { to: '/matrimonial', label: lang === 'gu' ? 'લગ્ન' : 'Match', icon: Heart },
            { to: '/shok-sandesh', label: lang === 'gu' ? 'શોક' : 'Shok', icon: Flame },
          ].map((item) => {
            const Icon = item.icon;
            const active = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-1.5 rounded-full py-1.5 md:py-2 text-xs font-medium transition-colors min-h-[44px]',
                  active
                    ? isShokMode ? 'bg-white/18 text-white' : 'bg-white/15 text-[#E7C88B]'
                    : 'text-white/80 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Toasts */}
      <div className="no-print fixed bottom-24 lg:bottom-6 right-5 z-[60] flex flex-col gap-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'rounded-2xl px-4 py-3 text-sm font-medium shadow-xl ring-1',
              toast.tone === 'error'
                ? 'bg-[#8F1D2C] text-white ring-red-900'
                : 'bg-[#263B8C] text-[#F8FAFC] ring-white/15'
            )}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
