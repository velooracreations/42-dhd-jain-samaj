import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const BRAND = 'Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj';

const ROUTE_META: Record<string, { title: string; desc: string; noindex?: boolean }> = {
  '/': {
    title: `${BRAND} — Digital Community Platform`,
    desc: `Official digital platform of ${BRAND}.`,
  },
  '/about': {
    title: `About Samaj & 10 Official Zones | ${BRAND}`,
    desc: `Heritage, mission, values, and verified community zone structure of ${BRAND}.`,
  },
  '/organization': {
    title: `Organization & 22 Affiliated Trusts | ${BRAND}`,
    desc: `Affiliated charitable trusts, temples, dharamshalas, youth forums, and women forums of ${BRAND}.`,
  },
  '/news': {
    title: `Community News & Announcements | ${BRAND}`,
    desc: 'Latest Samaj news, religious updates, and educational articles in Gujarati and English.',
  },
  '/events': {
    title: `Events & Community Calendar | ${BRAND}`,
    desc: 'Upcoming gatherings, religious programs, and youth events with RSVP and Google Calendar integration.',
  },
  '/invitations': {
    title: `Digital Invitations | ${BRAND}`,
    desc: 'Approved community and family invitations ready for RSVP and respectful WhatsApp sharing.',
  },
  '/shok-sandesh': {
    title: `Shok Sandesh | શોક સંદેશ — ${BRAND}`,
    desc: 'Verified condolence and Besna announcements presented in a dignified, ad-free format.',
  },
  '/scholarships': {
    title: `Education & Scholarships | ${BRAND}`,
    desc: 'Jain Kelvani Mandal scholarships, Shield Puraskar, affiliated education funds, and government schemes.',
  },
  '/downloads': {
    title: `Download Center & Forms | ${BRAND}`,
    desc: 'Scholarship forms, Jivan Surbhi Yojana, Kutumb Suraksha, Vardhman Utkarsh, and community documents.',
  },
  '/gallery': {
    title: `Community Gallery | ${BRAND}`,
    desc: `Verified heritage and event photographs of ${BRAND}.`,
  },
  '/contact': {
    title: `Contact HQ & Privacy Policy | ${BRAND}`,
    desc: 'Ahmedabad headquarters contact, inquiry form, Privacy Policy, Terms, and DPDP Act consent.',
  },
  '/login': { title: `Member Login | ${BRAND}`, desc: 'Secure member login.', noindex: true },
  '/register': { title: `New Member Registration | ${BRAND}`, desc: 'Register for verification.', noindex: true },
  '/forgot-password': { title: `Reset Password | ${BRAND}`, desc: 'Recover account access.', noindex: true },
  '/verify': { title: `Account Verification | ${BRAND}`, desc: 'Verify email or mobile.', noindex: true },
  '/dashboard': { title: `Member Dashboard | ${BRAND}`, desc: 'Private member portal.', noindex: true },
  '/directory': { title: `E-Vastipatrak | ${BRAND}`, desc: 'Private member directory.', noindex: true },
  '/family': { title: `My Family & QR Card | ${BRAND}`, desc: 'Private family profile.', noindex: true },
  '/family-tree': { title: `Interactive Family Tree | ${BRAND}`, desc: 'Private genealogy tree.', noindex: true },
  '/matrimonial': { title: `Matrimonial | ${BRAND}`, desc: 'Private matrimonial portal.', noindex: true },
  '/invitations/new': { title: `Submit Invitation | ${BRAND}`, desc: 'Submit invitation for review.', noindex: true },
  '/shok-sandesh/new': { title: `Submit Shok Sandesh | ${BRAND}`, desc: 'Submit condolence notice.', noindex: true },
  '/settings': { title: `Privacy & Settings | ${BRAND}`, desc: 'Manage privacy controls.', noindex: true },
  '/business': { title: `Business & Youth Hub | ${BRAND}`, desc: 'Member business network.', noindex: true },
  '/admin': { title: `Admin Control Panel | ${BRAND}`, desc: 'Administrator dashboard.', noindex: true },
};

const PRIVATE_PREFIXES = [
  '/admin',
  '/dashboard',
  '/directory',
  '/family',
  '/family-tree',
  '/matrimonial',
  '/settings',
  '/business',
  '/login',
  '/register',
  '/forgot-password',
  '/verify',
  '/invitations/new',
  '/shok-sandesh/new',
];

export function RouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    const exact = ROUTE_META[pathname];
    const isPrivate =
      exact?.noindex || PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'));

    const title = exact?.title || (pathname.startsWith('/shok-sandesh/') ? `Shok Sandesh Notice | ${BRAND}` : pathname.startsWith('/invitations/') ? `Digital Invitation | ${BRAND}` : BRAND);
    const desc = exact?.desc || `${BRAND} community portal.`;

    document.title = title;

    const ensureMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    ensureMeta('description', desc);
    ensureMeta('robots', isPrivate ? 'noindex, nofollow, noarchive' : 'index, follow');

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `https://42dhdjainsamaj.com${pathname}`);
  }, [pathname]);

  return null;
}
