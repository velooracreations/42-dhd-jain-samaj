import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  Shield,
  Users,
  Heart,
  CalendarPlus,
  Flame,
  LogOut,
  LayoutDashboard,
  Settings,
  Database,
  Globe,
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
    { label: t(lang, 'navHome'), to: '/' },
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
    <div className={cn('min-h-screen flex flex-col', isShokMode ? 'bg-[#F4F3F1] text-[#222222]' : 'bg-[#FAF7F0] text-[#292929]')}>
      {/* Keyboard Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:rounded-lg focus:bg-[#641E32] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Top Institutional Bar */}
      <div
        className={cn(
          'no-print text-xs border-b',
          isShokMode
            ? 'bg-[#2A2A2A] text-[#E5E3DF] border-[#3F3F3F]'
            : 'bg-[#4A1424] text-[#F3EDE0] border-[#641E32]'
        )}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-[40px] py-1 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className={cn('hidden md:inline font-medium tracking-wide', isShokMode ? 'text-[#E5E3DF]' : 'text-[#DFC27E]')}>
              {isShokMode
                ? 'Shok Sandesh | શોક સંદેશ'
                : lang === 'gu'
                ? 'એકતા · સહકાર · વિકાસ'
                : ORG_CONTACT.motto_en}
            </span>
            <a href={`tel:${ORG_CONTACT.phone_raw}`} className="inline-flex items-center gap-1 hover:underline whitespace-nowrap">
              <Phone className="h-3 w-3 shrink-0" />
              <span>{ORG_CONTACT.phone}</span>
            </a>
            <a href={`mailto:${ORG_CONTACT.email}`} className="hidden sm:inline-flex items-center gap-1 hover:underline truncate">
              <Mail className="h-3 w-3 shrink-0" />
              <span>{ORG_CONTACT.email}</span>
            </a>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleSeniorFont}
              aria-pressed={seniorFont}
              aria-label={seniorFont ? 'Switch to normal text size' : 'Switch to larger text size for senior citizens'}
              className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-medium cursor-pointer min-h-[32px]"
            >
              {seniorFont ? t(lang, 'seniorTextOff') : t(lang, 'seniorTextOn')}
            </button>
            <div className="inline-flex items-center rounded bg-white/10 p-0.5" role="group" aria-label="Language switcher">
              <Globe className={cn('h-3 w-3 mx-1', isShokMode ? 'text-[#E5E3DF]' : 'text-[#DFC27E]')} aria-hidden="true" />
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                aria-label="English"
                className={cn(
                  'px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer min-h-[28px]',
                  lang === 'en'
                    ? isShokMode
                      ? 'bg-white text-[#222222]'
                      : 'bg-[#C49A45] text-[#292929]'
                    : 'text-[#F3EDE0] hover:text-white'
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('gu')}
                aria-pressed={lang === 'gu'}
                aria-label="Gujarati"
                className={cn(
                  'px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer min-h-[28px]',
                  lang === 'gu'
                    ? isShokMode
                      ? 'bg-white text-[#222222]'
                      : 'bg-[#C49A45] text-[#292929]'
                    : 'text-[#F3EDE0] hover:text-white'
                )}
              >
                ગુ
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header
        className={cn(
          'no-print sticky top-0 z-40 border-b backdrop-blur-md',
          isShokMode
            ? 'bg-white/95 border-[#D4D1CC]'
            : 'bg-[#FAF7F0]/95 border-[#E5DCCB]'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <Link to="/" className="py-1" onClick={() => setMobileOpen(false)}>
            <BrandLogo calm={isShokMode} />
          </Link>

          {/* Desktop Nav */}
          <nav ref={navRef} className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navGroups.map((group) =>
              group.children ? (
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
                      'inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[40px]',
                      isShokMode ? 'hover:bg-[#E9E7E3] text-[#222222]' : 'hover:bg-[#F3EDE0] text-[#292929]'
                    )}
                    aria-expanded={openMenu === group.label}
                    aria-haspopup="menu"
                  >
                    {group.label}
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                  </button>
                  {openMenu === group.label && (
                    <div className="absolute left-0 top-full pt-1 w-56 z-50" role="menu">
                      <div className={cn('rounded-xl bg-white border shadow-lg p-1.5', isShokMode ? 'border-[#D4D1CC]' : 'border-[#E5DCCB]')}>
                        {group.children.map((child) => (
                          <Link
                            key={child.to}
                            to={child.to}
                            role="menuitem"
                            onClick={() => setOpenMenu(null)}
                            className={cn(
                              'block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors',
                              location.pathname === child.to
                                ? isShokMode
                                  ? 'bg-[#E9E7E3] text-[#222222]'
                                  : 'bg-[#641E32]/10 text-[#641E32]'
                                : 'text-[#292929] hover:bg-[#F3EDE0]'
                            )}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={group.to}
                  to={group.to!}
                  className={cn(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap min-h-[40px] inline-flex items-center',
                    location.pathname === group.to
                      ? isShokMode
                        ? 'bg-[#E9E7E3] text-[#222222]'
                        : 'text-[#641E32] bg-[#641E32]/10'
                      : 'text-[#292929] hover:bg-[#F3EDE0]'
                  )}
                >
                  {group.label}
                </Link>
              )
            )}
          </nav>

          {/* Desktop Auth Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {state.session ? (
              <>
                <Link
                  to="/dashboard"
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border whitespace-nowrap min-h-[40px]',
                    isShokMode
                      ? 'border-[#CFCBC4] bg-white hover:bg-[#E9E7E3] text-[#222222]'
                      : 'border-[#E5DCCB] bg-white hover:bg-[#F3EDE0] text-[#292929]'
                  )}
                >
                  <LayoutDashboard className={cn('h-4 w-4', isShokMode ? 'text-[#222222]' : 'text-[#641E32]')} />
                  <span>{t(lang, 'navDashboard')}</span>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border whitespace-nowrap min-h-[40px]',
                      isShokMode
                        ? 'bg-[#E9E7E3] text-[#222222] border-[#CFCBC4] hover:bg-[#DCDAD5]'
                        : 'bg-[#C49A45]/20 text-[#641E32] border-[#C49A45]/50 hover:bg-[#C49A45]/30'
                    )}
                  >
                    <Shield className="h-4 w-4" />
                    <span>{t(lang, 'navAdmin')}</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t(lang, 'navLogout')}
                  aria-label={t(lang, 'navLogout')}
                  className="p-2.5 rounded-lg text-[#5C5550] hover:bg-[#F3EDE0] cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap min-h-[42px]',
                  isShokMode
                    ? 'bg-[#222222] text-white hover:bg-[#3A3A3A]'
                    : 'bg-[#641E32] text-[#FAF7F0] hover:bg-[#4A1424]'
                )}
              >
                {t(lang, 'navLogin')}
              </Link>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className={cn(
              'lg:hidden p-2 rounded-lg border bg-white text-[#292929] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center',
              isShokMode ? 'border-[#CFCBC4]' : 'border-[#E5DCCB]'
            )}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            id="mobile-nav-drawer"
            className={cn(
              'lg:hidden border-t max-h-[82vh] overflow-y-auto px-4 py-4 space-y-4',
              isShokMode ? 'border-[#D4D1CC] bg-[#F4F3F1]' : 'border-[#E5DCCB] bg-[#FAF7F0]'
            )}
          >
            <div className="grid grid-cols-2 gap-2">
              <Link to="/directory" onClick={() => setMobileOpen(false)} className={cn('flex items-center gap-2 p-3 rounded-lg bg-white border text-sm font-medium', isShokMode ? 'border-[#CFCBC4] text-[#222222]' : 'border-[#E5DCCB] text-[#641E32]')}>
                <Users className="h-4 w-4 shrink-0" /> {t(lang, 'quickVastipatrak')}
              </Link>
              <Link to="/matrimonial" onClick={() => setMobileOpen(false)} className={cn('flex items-center gap-2 p-3 rounded-lg bg-white border text-sm font-medium', isShokMode ? 'border-[#CFCBC4] text-[#222222]' : 'border-[#E5DCCB] text-[#641E32]')}>
                <Heart className="h-4 w-4 shrink-0" /> {t(lang, 'quickMatrimonial')}
              </Link>
              <Link to="/invitations/new" onClick={() => setMobileOpen(false)} className={cn('flex items-center gap-2 p-3 rounded-lg bg-white border text-sm font-medium', isShokMode ? 'border-[#CFCBC4] text-[#222222]' : 'border-[#E5DCCB] text-[#641E32]')}>
                <CalendarPlus className="h-4 w-4 shrink-0" /> {t(lang, 'quickInvitation')}
              </Link>
              <Link to="/shok-sandesh" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 p-3 rounded-lg bg-[#E9E7E3] border border-[#CFCBC4] text-sm font-medium text-[#222222]">
                <Flame className="h-4 w-4 shrink-0" /> {t(lang, 'quickShok')}
              </Link>
            </div>

            <div className={cn('divide-y', isShokMode ? 'divide-[#D4D1CC]' : 'divide-[#E5DCCB]')}>
              {navGroups.map((group) => (
                <div key={group.label} className="py-2">
                  {group.children ? (
                    <>
                      <p className={cn('text-xs font-semibold uppercase tracking-wider px-2 mb-1', isShokMode ? 'text-[#555555]' : 'text-[#7A5B1F]')}>
                        {group.label}
                      </p>
                      <div className="grid grid-cols-1 gap-0.5">
                        {group.children.map((c) => (
                          <Link
                            key={c.to}
                            to={c.to}
                            onClick={() => setMobileOpen(false)}
                            className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#292929] hover:bg-white/80 min-h-[44px] flex items-center"
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    </>
                  ) : (
                    <Link
                      to={group.to!}
                      onClick={() => setMobileOpen(false)}
                      className={cn('px-3 py-2.5 rounded-lg text-sm font-semibold min-h-[44px] flex items-center', isShokMode ? 'text-[#222222]' : 'text-[#641E32]')}
                    >
                      {group.label}
                    </Link>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-col gap-2">
              {state.session ? (
                <>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className={cn('flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-sm min-h-[44px]', isShokMode ? 'bg-[#222222] text-white' : 'bg-[#641E32] text-[#FAF7F0]')}>
                    <LayoutDashboard className="h-4 w-4" /> {t(lang, 'navDashboard')}
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)} className={cn('flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-sm min-h-[44px]', isShokMode ? 'bg-[#E9E7E3] text-[#222222] border border-[#CFCBC4]' : 'bg-[#C49A45] text-[#292929]')}>
                      <Shield className="h-4 w-4" /> {t(lang, 'navAdmin')}
                    </Link>
                  )}
                  <Link to="/settings" onClick={() => setMobileOpen(false)} className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-[#D8CCB7] bg-white text-sm font-medium min-h-[44px]">
                    <Settings className="h-4 w-4" /> {lang === 'gu' ? 'ગોપનીયતા અને સેટિંગ્સ' : 'Privacy & Settings'}
                  </Link>
                  <button type="button" onClick={handleLogout} className="py-2.5 rounded-lg border border-red-200 text-red-700 text-sm font-medium cursor-pointer min-h-[44px]">
                    {t(lang, 'navLogout')}
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className={cn('flex items-center justify-center py-3 rounded-lg font-semibold text-sm min-h-[44px]', isShokMode ? 'bg-[#222222] text-white' : 'bg-[#641E32] text-[#FAF7F0]')}>
                  {t(lang, 'navLogin')}
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Honest Database Connectivity Indicator */}
      {state.dbStatus === 'schema_pending' && !isShokMode && (
        <div className="no-print bg-[#F3EDE0] border-b border-[#D8CCB7] px-4 py-2 text-xs text-[#4E4742]">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <Database className="h-3.5 w-3.5 text-[#7A5B1F] shrink-0" />
              <span>{t(lang, 'sandboxBanner')}</span>
            </span>
            <Link to="/admin" className="font-semibold text-[#641E32] underline underline-offset-2 whitespace-nowrap">
              {lang === 'gu' ? 'સેટઅપ માર્ગદર્શિકા' : 'View Setup Guide'}
            </Link>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Footer — High-contrast monochrome on Shok Sandesh, rich institutional burgundy elsewhere */}
      <footer
        className={cn(
          'no-print mt-16 border-t',
          isShokMode
            ? 'bg-[#2A2A2A] text-[#E5E3DF] border-[#3F3F3F]'
            : 'bg-[#4A1424] text-[#F3EDE0] border-[#C49A45]/40'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <BrandLogo calm={isShokMode} dark={true} />
              <p className="text-sm text-[#E5E3DF] leading-relaxed">
                {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en}
              </p>
              <p className={cn('text-xs italic', isShokMode ? 'text-[#D4D1CC]' : 'text-[#DFC27E]')}>
                "{lang === 'gu' ? ORG_CONTACT.principle_gu : ORG_CONTACT.principle_en}"
              </p>
            </div>

            <div>
              <h3 className={cn('font-display text-lg font-semibold mb-4', isShokMode ? 'text-white' : 'text-[#DFC27E]')}>
                {t(lang, 'footerLinks')}
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F3EDE0]/95">
                <li><Link to="/about" className="hover:underline">{t(lang, 'navAbout')}</Link></li>
                <li><Link to="/organization" className="hover:underline">{t(lang, 'navOrganization')}</Link></li>
                <li><Link to="/news" className="hover:underline">{t(lang, 'navNews')}</Link></li>
                <li><Link to="/events" className="hover:underline">{t(lang, 'navEvents')}</Link></li>
                <li><Link to="/scholarships" className="hover:underline">{t(lang, 'navScholarships')}</Link></li>
                <li><Link to="/downloads" className="hover:underline">{t(lang, 'navDownloads')}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className={cn('font-display text-lg font-semibold mb-4', isShokMode ? 'text-white' : 'text-[#DFC27E]')}>
                {t(lang, 'footerServices')}
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F3EDE0]/95">
                <li><Link to="/directory" className="hover:underline">{t(lang, 'navDirectory')}</Link></li>
                <li><Link to="/family-tree" className="hover:underline">{t(lang, 'navFamilyTree')}</Link></li>
                <li><Link to="/matrimonial" className="hover:underline">{t(lang, 'navMatrimonial')}</Link></li>
                <li><Link to="/invitations" className="hover:underline">{t(lang, 'navInvitations')}</Link></li>
                <li><Link to="/shok-sandesh" className="hover:underline">{t(lang, 'navShokSandesh')}</Link></li>
                <li><Link to="/login" className="hover:underline">{t(lang, 'navLogin')}</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className={cn('font-display text-lg font-semibold mb-4', isShokMode ? 'text-white' : 'text-[#DFC27E]')}>
                {t(lang, 'footerContact')}
              </h3>
              <p className="flex items-start gap-2.5 text-sm text-[#F3EDE0]/95">
                <MapPin className={cn('h-4 w-4 mt-1 shrink-0', isShokMode ? 'text-[#D4D1CC]' : 'text-[#DFC27E]')} />
                <span>{lang === 'gu' ? ORG_CONTACT.address_gu : ORG_CONTACT.address_en}</span>
              </p>
              <a href={`tel:${ORG_CONTACT.phone_raw}`} className="flex items-center gap-2.5 text-sm text-[#F3EDE0]/95 hover:underline">
                <Phone className={cn('h-4 w-4', isShokMode ? 'text-[#D4D1CC]' : 'text-[#DFC27E]')} />
                <span>{ORG_CONTACT.phone}</span>
              </a>
              <a href={`mailto:${ORG_CONTACT.email}`} className="flex items-center gap-2.5 text-sm text-[#F3EDE0]/95 hover:underline">
                <Mail className={cn('h-4 w-4', isShokMode ? 'text-[#D4D1CC]' : 'text-[#DFC27E]')} />
                <span>{ORG_CONTACT.email}</span>
              </a>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E5E3DF]">
            <p>
              © {new Date().getFullYear()} {lang === 'gu' ? ORG_CONTACT.full_trust_gu : ORG_CONTACT.full_trust_en}.{' '}
              {lang === 'gu' ? 'સર્વ હક્કો અનામત.' : 'All rights reserved.'}
            </p>
            <div className="flex items-center gap-4">
              <Link to="/contact#privacy" className="hover:underline">{t(lang, 'footerPrivacy')}</Link>
              <Link to="/contact#terms" className="hover:underline">{t(lang, 'footerTerms')}</Link>
              <Link to="/contact#dpdp" className="hover:underline">{t(lang, 'footerDpdp')}</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Toasts */}
      <div className="no-print fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'rounded-xl px-4 py-3 text-sm font-medium shadow-lg border',
              toast.tone === 'error'
                ? 'bg-[#8F1D2C] text-white border-[#6E1521]'
                : toast.tone === 'info'
                ? 'bg-[#292929] text-[#FAF7F0] border-[#4A4A4A]'
                : 'bg-[#641E32] text-[#FAF7F0] border-[#C49A45]/60'
            )}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
