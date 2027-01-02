import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { RouteEffects } from '@/components/PageMeta';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { HomePage } from '@/pages/public/HomePage';

// Route-level code splitting for fast Indian 4G mobile load times
const AboutPage = lazy(() => import('@/pages/public/AboutPage').then((m) => ({ default: m.AboutPage })));
const OrganizationPage = lazy(() => import('@/pages/public/OrganizationPage').then((m) => ({ default: m.OrganizationPage })));
const NewsPage = lazy(() => import('@/pages/public/NewsPage').then((m) => ({ default: m.NewsPage })));
const EventsPage = lazy(() => import('@/pages/public/EventsPage').then((m) => ({ default: m.EventsPage })));
const InvitationsPage = lazy(() => import('@/pages/public/InvitationsPage').then((m) => ({ default: m.InvitationsPage })));
const ShokSandeshPage = lazy(() => import('@/pages/public/ShokSandeshPage').then((m) => ({ default: m.ShokSandeshPage })));
const ScholarshipsPage = lazy(() => import('@/pages/public/ScholarshipsPage').then((m) => ({ default: m.ScholarshipsPage })));
const DownloadsPage = lazy(() => import('@/pages/public/DownloadsPage').then((m) => ({ default: m.DownloadsPage })));
const GalleryPage = lazy(() => import('@/pages/public/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const ContactPage = lazy(() => import('@/pages/public/ContactPage').then((m) => ({ default: m.ContactPage })));

const LoginPage = lazy(() => import('@/pages/auth/AuthPages').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/auth/AuthPages').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/AuthPages').then((m) => ({ default: m.ForgotPasswordPage })));
const VerifyPage = lazy(() => import('@/pages/auth/AuthPages').then((m) => ({ default: m.VerifyPage })));

const DashboardPage = lazy(() => import('@/pages/member/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const DirectoryPage = lazy(() => import('@/pages/member/DirectoryPage').then((m) => ({ default: m.DirectoryPage })));
const FamilyPage = lazy(() => import('@/pages/member/FamilyPage').then((m) => ({ default: m.FamilyPage })));
const FamilyTreePage = lazy(() => import('@/pages/member/FamilyTreePage').then((m) => ({ default: m.FamilyTreePage })));
const MatrimonialPage = lazy(() => import('@/pages/member/MatrimonialPage').then((m) => ({ default: m.MatrimonialPage })));
const SubmitInvitationPage = lazy(() => import('@/pages/member/SubmitInvitationPage').then((m) => ({ default: m.SubmitInvitationPage })));
const SubmitShokPage = lazy(() => import('@/pages/member/SubmitShokPage').then((m) => ({ default: m.SubmitShokPage })));
const ProfileSettingsPage = lazy(() => import('@/pages/member/ProfileSettingsPage').then((m) => ({ default: m.ProfileSettingsPage })));
const BusinessNetworkPage = lazy(() => import('@/pages/member/BusinessNetworkPage').then((m) => ({ default: m.BusinessNetworkPage })));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <div className="text-center space-y-3">
        <div className="mx-auto h-8 w-8 rounded-full border-2 border-[#C28E36] border-t-[#263B8C] animate-spin" aria-hidden="true" />
        <p className="text-sm text-[#475569]">Loading...</p>
      </div>
    </div>
  );
}

export default function App() {
  // Warm frequently-visited route chunks during idle time so clicks feel instant
  useEffect(() => {
    const warm = () => {
      void import('@/pages/member/DashboardPage');
      void import('@/pages/member/DirectoryPage');
      void import('@/pages/member/FamilyPage');
      void import('@/pages/member/FamilyTreePage');
      void import('@/pages/member/ProfileSettingsPage');
      void import('@/pages/admin/AdminDashboardPage');
      void import('@/pages/public/AboutPage');
      void import('@/pages/public/ContactPage');
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(warm, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(warm, 1400);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <AppProvider>
      <BrowserRouter>
        <RouteEffects />
        <Layout>
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
              {/* Public SEO-Indexable Pages */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/organization" element={<OrganizationPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/invitations" element={<InvitationsPage />} />
              <Route path="/invitations/:slug" element={<InvitationsPage />} />
              <Route path="/shok-sandesh" element={<ShokSandeshPage />} />
              <Route path="/shok-sandesh/:slug" element={<ShokSandeshPage />} />
              <Route path="/scholarships" element={<ScholarshipsPage />} />
              <Route path="/downloads" element={<DownloadsPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Auth Pages */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/verify" element={<VerifyPage />} />

              {/* Protected Member Portal */}
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/directory" element={<ProtectedRoute><DirectoryPage /></ProtectedRoute>} />
              <Route path="/family" element={<ProtectedRoute><FamilyPage /></ProtectedRoute>} />
              <Route path="/family-tree" element={<ProtectedRoute><FamilyTreePage /></ProtectedRoute>} />
              <Route path="/matrimonial" element={<ProtectedRoute requireMatrimonial><MatrimonialPage /></ProtectedRoute>} />
              <Route path="/invitations/new" element={<ProtectedRoute><SubmitInvitationPage /></ProtectedRoute>} />
              <Route path="/shok-sandesh/new" element={<ProtectedRoute><SubmitShokPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><ProfileSettingsPage /></ProtectedRoute>} />
              <Route path="/business" element={<ProtectedRoute><BusinessNetworkPage /></ProtectedRoute>} />

              {/* Protected Admin Control Panel */}
              <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboardPage /></ProtectedRoute>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          </ErrorBoundary>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
