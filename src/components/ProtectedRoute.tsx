import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldAlert, Clock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { AppRole } from '@/lib/types';
import { Button, Card } from './ui/Primitives';

export function ProtectedRoute({
  children,
  requireAdmin = false,
  requireMatrimonial = false,
  allowedRoles,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
  requireMatrimonial?: boolean;
  allowedRoles?: AppRole[];
}) {
  const { lang, state } = useApp();
  const session = state.session;

  if (!session) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <Card className="p-8 text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-[#8F3B29]/10 text-[#8F3B29] flex items-center justify-center">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#8F3B29]">
            {lang === 'gu' ? 'અધિકૃત પ્રવેશ આવશ્યક' : 'Authorized Access Only'}
          </h1>
          <p className="mt-3 text-sm text-[#5E534C] leading-relaxed">
            This section protects private community records, family trees, and matrimonial profiles.
            Public visitors and search engines cannot access this page.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/login">
              <Button>Member Login</Button>
            </Link>
            <Link to="/register">
              <Button variant="outline">Register</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (session.member_status === 'pending') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <Card className="p-8 text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1C1614]">Verification Pending</h1>
          <p className="mt-3 text-sm text-[#5E534C] leading-relaxed">
            Your registration is awaiting approval by an authorized committee administrator or family representative.
          </p>
        </Card>
      </div>
    );
  }

  if (requireAdmin && !['super_admin', 'main_admin', 'committee_admin', 'content_editor'].includes(session.role)) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <Card className="p-8 text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1C1614]">Admin Role Required</h1>
          <p className="mt-3 text-sm text-[#5E534C]">
            Your current role (<strong>{session.role}</strong>) does not have administrator permissions.
          </p>
        </Card>
      </div>
    );
  }

  if (requireMatrimonial && !session.matrimonial_eligible) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <Card className="p-8 text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-[#8F3B29]/10 text-[#8F3B29] flex items-center justify-center">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#8F3B29]">Matrimonial Access Gated</h1>
          <p className="mt-3 text-sm text-[#5E534C]">
            Only verified eligible members can view Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj Matrimonial profiles. Request access in your profile settings.
          </p>
        </Card>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <Card className="p-8 text-center">
          <ShieldAlert className="mx-auto mb-4 h-10 w-10 text-red-700" />
          <h1 className="font-display text-2xl font-semibold">Insufficient Permissions</h1>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
