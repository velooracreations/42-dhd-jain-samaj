import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_META: Record<string, { title: string; desc: string; noindex?: boolean }> = {
  '/': {
    title: '42 DHD Jain Chokhla Panch — Digital Community Platform',
    desc: 'Official digital platform of Shree Betalis Dasha Hummad Digamber Jain Chokhla Panch Mumukshu Samaj Trust.',
  },
  '/about': {
    title: 'About Samaj & 10 Official Zones | 42 DHD Jain Chokhla Panch',
    desc: 'Heritage, mission, values, and verified community zone structure of the 42 Dasha Hummad Digambar Jain Samaj.',
  },
  '/organization': {
    title: 'Organization & 22 Affiliated Trusts | 42 DHD Jain Chokhla Panch',
    desc: 'Affiliated charitable trusts, temples, dharamshalas, youth forums, and women forums of 42 DHD Jain Samaj.',
  },
  '/news': {
    title: 'Community News & Announcements | 42 DHD Jain Chokhla Panch',
    desc: 'Latest Samaj news, religious updates, and educational articles in Gujarati and English.',
  },
  '/events': {
    title: 'Events & Community Calendar | 42 DHD Jain Chokhla Panch',
    desc: 'Upcoming gatherings, religious programs, and youth events with RSVP and Google Calendar integration.',
  },
  '/invitations': {
    title: 'Digital Invitations | 42 DHD Jain Chokhla Panch',
    desc: 'Approved community and family invitations ready for RSVP and respectful WhatsApp sharing.',
  },
  '/shok-sandesh': {
    title: 'Shok Sandesh | શોક સંદેશ — 42 DHD Jain Chokhla Panch',
    desc: 'Verified condolence and Besna announcements presented in a dignified, ad-free format.',
  },
  '/scholarships': {
    title: 'Education & Scholarships | 42 DHD Jain Chokhla Panch',
    desc: 'Jain Kelvani Mandal scholarships, Shield Puraskar, affiliated education funds, and government schemes.',
  },
  '/downloads': {
    title: 'Download Center & Forms | 42 DHD Jain Chokhla Panch',
    desc: 'Scholarship forms, Jivan Surbhi Yojana, Kutumb Suraksha, Vardhman Utkarsh, and community documents.',
  },
  '/gallery': {
    title: 'Community Gallery | 42 DHD Jain Chokhla Panch',
    desc: 'Verified heritage and event photographs of 42 DHD Jain Chokhla Panch.',
  },
  '/contact': {
    title: 'Contact HQ & Privacy Policy | 42 DHD Jain Chokhla Panch',
    desc: 'Ahmedabad headquarters contact, inquiry form, Privacy Policy, Terms, and DPDP Act consent.',
  },
  '/login': { title: 'Member Login | 42 DHD Jain Chokhla Panch', desc: 'Secure member login.', noindex: true },
  '/register': { title: 'New Member Registration | 42 DHD Jain Chokhla Panch', desc: 'Register for verification.', noindex: true },
  '/forgot-password': { title: 'Reset Password | 42 DHD Jain Chokhla Panch', desc: 'Recover account access.', noindex: true },
  '/verify': { title: 'Account Verification | 42 DHD Jain Chokhla Panch', desc: 'Verify email or mobile.', noindex: true },
  '/dashboard': { title: 'Member Dashboard | 42 DHD Jain Chokhla Panch', desc: 'Private member portal.', noindex: true },
  '/directory': { title: 'E-Vastipatrak | 42 DHD Jain Chokhla Panch', desc: 'Private member directory.', noindex: true },
  '/family': { title: 'My Family & QR Card | 42 DHD Jain Chokhla Panch', desc: 'Private family profile.', noindex: true },
  '/family-tree': { title: 'Interactive Family Tree | 42 DHD Jain Chokhla Panch', desc: 'Private genealogy tree.', noindex: true },
  '/matrimonial': { title: '42 DHD Jain Matrimonial | Private Portal', desc: 'Private matrimonial portal.', noindex: true },
  '/invitations/new': { title: 'Submit Invitation | 42 DHD Jain Chokhla Panch', desc: 'Submit invitation for review.', noindex: true },
  '/shok-sandesh/new': { title: 'Submit Shok Sandesh | 42 DHD Jain Chokhla Panch', desc: 'Submit condolence notice.', noindex: true },
  '/settings': { title: 'Privacy & Settings | 42 DHD Jain Chokhla Panch', desc: 'Manage privacy controls.', noindex: true },
  '/business': { title: 'Business & Youth Hub | 42 DHD Jain Chokhla Panch', desc: 'Member business network.', noindex: true },
  '/admin': { title: 'Admin Control Panel | 42 DHD Jain Chokhla Panch', desc: 'Administrator dashboard.', noindex: true },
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

    const title = exact?.title || (pathname.startsWith('/shok-sandesh/') ? 'Shok Sandesh Notice | 42 DHD Jain Samaj' : pathname.startsWith('/invitations/') ? 'Digital Invitation | 42 DHD Jain Samaj' : '42 DHD Jain Chokhla Panch');
    const desc = exact?.desc || '42 Dasha Hummad Digambar Jain Chokhla Panch community portal.';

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
