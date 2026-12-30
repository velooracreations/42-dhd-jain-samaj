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
  const navRef = useRef<HTMLElement>(null);

  const isHome = location.pathname === '/';
  const isShokMode = location.pathname.startsWith('/shok-sandesh');
  const isAdmin = ['super_admin', 'main_admin', 'committee_admin', 'content_editor'].includes(
    state.session?.role || ''
  );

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
    <div className={cn('min-h-[100dvh] flex flex-col', isShokMode ? 'bg-[#F4F3F1] text-[#1F1F1F]' : 'bg-[#F7F3EC] text-[#1C1614]')}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-[#1C1614] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* FLUID FLOATING ISLAND NAVBAR (detached glass pill, zero glued top bar clutter!) */}
      <header className="no-print fixed top-3 sm:top-4 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div
          className={cn(
            'pointer-events-auto max-w-6xl mx-auto rounded-full backdrop-blur-2xl px-3.5 sm:px-5 h-[58px] sm:h-[62px] flex items-center justify-between gap-3 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]',
            isShokMode
              ? 'bg-white/95 ring-1 ring-[#1F1F1F]/15 shadow-[0_8px_28px_rgba(0,0,0,0.08)]'
              : 'bg-white/95 ring-1 ring-[#1C1614]/[0.12] shadow-[0_10px_34px_-12px_rgba(28,22,20,0.2)]'
          )}
        >
          <Link to="/" onClick={() => setMobileOpen(false)} className="pl-1 shrink-0">
            <BrandLogo calm={isShokMode} size="sm" />
          </Link>

          {/* Desktop Center Nav (xl+ prevents crowded pill on iPad landscape 1024px) */}
          <nav ref={navRef} className="hidden xl:flex items-center gap-0.5" aria-label="Main navigation">
            {navGroups.map((group) => (
              <div
                key={group.label}
                className="relative"
                onMouseEnter={() => setOpenMenu(group.label)}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === group.label ? null : group.label)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-sm font-medium text-[#1C1614] hover:bg-[#1C1614]/[0.06] transition-colors cursor-pointer whitespace-nowrap"
                  aria-expanded={openMenu === group.label}
                  aria-haspopup="menu"
                >
                  {group.label}
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" strokeWidth={1.6} aria-hidden="true" />
                </button>
                {openMenu === group.label && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-56 z-50" role="menu">
                    <div className="rounded-2xl bg-white/95 backdrop-blur-xl ring-1 ring-[#1C1614]/10 shadow-[0_20px_50px_-15px_rgba(28,22,20,0.22)] p-1.5">
                      {group.children!.map((child) => (
                        <Link
                          key={child.to}
                          to={child.to}
                          role="menuitem"
                          onClick={() => setOpenMenu(null)}
                          className={cn(
                            'block px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors',
                            location.pathname === child.to
                              ? isShokMode
                                ? 'bg-[#EBEAE6] text-[#1F1F1F]'
                                : 'bg-[#1C1614] text-[#F7F3EC]'
                              : 'text-[#1C1614] hover:bg-[#F7F3EC]'
                          )}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="inline-flex items-center rounded-full bg-[#1C1614]/[0.05] p-0.5" role="group" aria-label="Language switcher">
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={cn(
                  'px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors',
                  lang === 'en'
                    ? isShokMode ? 'bg-[#1F1F1F] text-white' : 'bg-[#1C1614] text-[#F7F3EC]'
                    : 'text-[#433A34] hover:text-[#1C1614]'
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('gu')}
                aria-pressed={lang === 'gu'}
                className={cn(
                  'px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors',
                  lang === 'gu'
                    ? isShokMode ? 'bg-[#1F1F1F] text-white' : 'bg-[#1C1614] text-[#F7F3EC]'
                    : 'text-[#433A34] hover:text-[#1C1614]'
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium bg-[#EDE7DC] text-[#1C1614] hover:bg-[#E2DBD0]"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{t(lang, 'navDashboard')}</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium bg-[#8F3B29] text-white hover:bg-[#6E2A1C]"
                    >
                      <Shield className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{t(lang, 'navAdmin')}</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label={t(lang, 'navLogout')}
                    className="h-9 w-9 rounded-full text-[#433A34] hover:bg-[#1C1614]/8 flex items-center justify-center cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className={cn(
                    'group inline-flex items-center gap-2.5 rounded-full pl-4 pr-1.5 py-1.5 text-[13px] font-semibold transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]',
                    isShokMode
                      ? 'bg-[#1F1F1F] text-white hover:bg-[#383838]'
                      : 'bg-[#1C1614] text-[#F7F3EC] hover:bg-[#2D2420]'
                  )}
                >
                  <span>{t(lang, 'navLogin')}</span>
                  <span className="h-7 w-7 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium bg-[#EDE7DC] text-[#1C1614] hover:bg-[#E2DBD0]"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{t(lang, 'navDashboard')}</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-medium bg-[#8F3B29] text-white hover:bg-[#6E2A1C]"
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
                    'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors',
                    isShokMode
                      ? 'bg-[#1F1F1F] text-white hover:bg-[#383838]'
                      : 'bg-[#1C1614] text-[#F7F3EC] hover:bg-[#2D2420]'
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
              className="xl:hidden relative h-10 w-10 rounded-full bg-[#1C1614] text-[#F7F3EC] flex items-center justify-center cursor-pointer shrink-0"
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
          'no-print fixed inset-0 z-30 xl:hidden backdrop-blur-3xl bg-[#1C1614]/94 text-[#F7F3EC] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] overflow-y-auto pt-24 pb-28 px-6 md:px-10',
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        aria-hidden={!mobileOpen}
      >
        <div className="max-w-md md:max-w-3xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-10 space-y-1 md:space-y-0">
            {[
              { label: t(lang, 'navHome'), to: '/' },
              { label: t(lang, 'navDirectory'), to: '/directory' },
              { label: t(lang, 'navFamilyTree'), to: '/family-tree' },
              { label: t(lang, 'navMatrimonial'), to: '/matrimonial' },
              { label: t(lang, 'navInvitations'), to: '/invitations' },
              { label: t(lang, 'navShokSandesh'), to: '/shok-sandesh' },
              { label: t(lang, 'navOrganization'), to: '/organization' },
              { label: t(lang, 'navScholarships'), to: '/scholarships' },
              { label: t(lang, 'navDownloads'), to: '/downloads' },
              { label: t(lang, 'navEvents'), to: '/events' },
              { label: t(lang, 'navNews'), to: '/news' },
              { label: t(lang, 'navContact'), to: '/contact' },
            ].map((item, idx) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                style={{ transitionDelay: mobileOpen ? `${idx * 28}ms` : '0ms' }}
                className={cn(
                  'py-3 border-b border-white/10 font-display text-2xl font-medium flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:text-[#E8CCA0]',
                  mobileOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                )}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-4 w-4 text-[#E8CCA0]" strokeWidth={1.4} />
              </Link>
            ))}
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-3 pt-2">
            {state.session ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-3 rounded-full bg-[#F7F3EC] text-[#1C1614] text-sm font-semibold">
                  {t(lang, 'navDashboard')}
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="md:px-6 text-center py-3 rounded-full bg-[#8F3B29] text-white text-sm font-semibold">
                    {t(lang, 'navAdmin')}
                  </Link>
                )}
                <button type="button" onClick={handleLogout} className="px-5 py-3 rounded-full ring-1 ring-white/25 text-sm font-medium cursor-pointer">
                  {t(lang, 'navLogout')}
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="w-full md:flex-1 text-center py-3.5 rounded-full bg-[#E8CCA0] text-[#1C1614] text-sm font-semibold">
                {t(lang, 'navLogin')}
              </Link>
            )}
            <button
              type="button"
              onClick={toggleSeniorFont}
              className="w-full md:w-auto md:px-6 py-2.5 md:py-3 rounded-full ring-1 ring-white/20 text-xs text-white/85 cursor-pointer"
            >
              {seniorFont ? t(lang, 'seniorTextOff') : t(lang, 'seniorTextOn')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content (top padding automatically accounts for floating island header on inner pages; Home hero is full-bleed!) */}
      <main id="main-content" className={cn('flex-1', isHome ? '' : 'pt-20 sm:pt-24')}>
        {children}
      </main>

      {/* Architectural Dark Footer */}
      <footer
        className={cn(
          'no-print pb-24 lg:pb-0',
          isShokMode ? 'bg-[#1F1F1F] text-[#E5E3DF]' : 'bg-[#1C1614] text-[#EDE7DC]'
        )}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-5 space-y-5">
              <BrandLogo calm={isShokMode} dark={true} size="lg" />
              <p className="text-sm text-[#EDE7DC] leading-relaxed max-w-sm">
                {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en}
              </p>
              <p className={cn('text-xs font-mono uppercase tracking-[0.14em]', isShokMode ? 'text-[#B8B5B0]' : 'text-[#E8CCA0]')}>
                {ORG_CONTACT.motto_en}
              </p>
            </div>

            <div className="lg:col-span-2">
              <h3 className={cn('text-xs font-mono uppercase tracking-[0.16em] mb-4', isShokMode ? 'text-white' : 'text-[#E8CCA0]')}>
                {t(lang, 'footerLinks')}
              </h3>
              <ul className="space-y-3 text-sm text-[#F2ECE3]">
                <li><Link to="/about" className="hover:text-white transition-colors">{t(lang, 'navAbout')}</Link></li>
                <li><Link to="/organization" className="hover:text-white transition-colors">{t(lang, 'navOrganization')}</Link></li>
                <li><Link to="/news" className="hover:text-white transition-colors">{t(lang, 'navNews')}</Link></li>
                <li><Link to="/events" className="hover:text-white transition-colors">{t(lang, 'navEvents')}</Link></li>
                <li><Link to="/scholarships" className="hover:text-white transition-colors">{t(lang, 'navScholarships')}</Link></li>
                <li><Link to="/downloads" className="hover:text-white transition-colors">{t(lang, 'navDownloads')}</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className={cn('text-xs font-mono uppercase tracking-[0.16em] mb-4', isShokMode ? 'text-white' : 'text-[#E8CCA0]')}>
                {t(lang, 'footerServices')}
              </h3>
              <ul className="space-y-3 text-sm text-[#F2ECE3]">
                <li><Link to="/directory" className="hover:text-white transition-colors">{t(lang, 'navDirectory')}</Link></li>
                <li><Link to="/family-tree" className="hover:text-white transition-colors">{t(lang, 'navFamilyTree')}</Link></li>
                <li><Link to="/matrimonial" className="hover:text-white transition-colors">{t(lang, 'navMatrimonial')}</Link></li>
                <li><Link to="/invitations" className="hover:text-white transition-colors">{t(lang, 'navInvitations')}</Link></li>
                <li><Link to="/shok-sandesh" className="hover:text-white transition-colors">{t(lang, 'navShokSandesh')}</Link></li>
                <li><Link to="/admin" className="hover:text-white transition-colors">{t(lang, 'navAdmin')}</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3.5 text-sm text-[#F2ECE3]">
              <h3 className={cn('text-xs font-mono uppercase tracking-[0.16em] mb-4', isShokMode ? 'text-white' : 'text-[#E8CCA0]')}>
                {t(lang, 'footerContact')}
              </h3>
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 mt-1 shrink-0 text-[#E8CCA0]" strokeWidth={1.4} />
                <span>{lang === 'gu' ? ORG_CONTACT.address_gu : ORG_CONTACT.address_en}</span>
              </p>
              <a href={`tel:${ORG_CONTACT.phone_raw}`} className="flex items-center gap-2.5 hover:text-white">
                <Phone className="h-4 w-4 text-[#E8CCA0]" strokeWidth={1.4} />
                <span>{ORG_CONTACT.phone}</span>
              </a>
              <a href={`mailto:${ORG_CONTACT.email}`} className="flex items-center gap-2.5 hover:text-white">
                <Mail className="h-4 w-4 text-[#E8CCA0]" strokeWidth={1.4} />
                <span>{ORG_CONTACT.email}</span>
              </a>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E2DBD0]">
            <p>© {new Date().getFullYear()} {ORG_CONTACT.full_trust_en}.</p>
            <div className="flex items-center gap-5">
              <Link to="/contact#privacy" className="hover:text-white">{t(lang, 'footerPrivacy')}</Link>
              <Link to="/contact#terms" className="hover:text-white">{t(lang, 'footerTerms')}</Link>
              <Link to="/contact#dpdp" className="hover:text-white">{t(lang, 'footerDpdp')}</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Slim Floating Bottom Dock on Mobile & Tablet Portrait (< lg) */}
      <nav
        aria-label="Mobile and tablet quick dock"
        className="no-print lg:hidden fixed bottom-3 md:bottom-4 inset-x-3 z-40 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-sm md:max-w-lg mx-auto rounded-full bg-[#1C1614]/92 backdrop-blur-2xl ring-1 ring-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.28)] grid grid-cols-5 px-1.5 md:px-3 py-1.5 md:py-2 gap-0.5 md:gap-1">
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
                className={cn(
                  'flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-1.5 rounded-full py-1.5 md:py-2 text-xs font-medium transition-colors',
                  active ? 'bg-white/15 text-[#E8CCA0]' : 'text-white/75 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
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
                : 'bg-[#1C1614] text-[#F7F3EC] ring-white/15'
            )}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
