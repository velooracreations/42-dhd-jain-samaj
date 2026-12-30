import { Link } from 'react-router-dom';
import {
  Users,
  GitBranch,
  Heart,
  MailOpen,
  Flame,
  GraduationCap,
  CalendarDays,
  Bell,
  Settings,
  UserCheck,
  QrCode,
  Briefcase,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Button, Card } from '@/components/ui/Primitives';

export function DashboardPage() {
  const { lang, state, markNotificationRead } = useApp();
  const session = state.session!;

  const myInvitations = state.invitations.length;
  const myApps = state.applications.filter((a) => a.submitted_by_user_id === session.user_id).length;
  const unreadNotifs = state.notifications.filter((n) => !n.is_read);

  const cards = [
    { title: 'My Profile & Privacy', value: session.member_status, to: '/settings', icon: UserCheck },
    { title: 'My Family & QR ID', value: session.family_code || 'Link Family', to: '/family', icon: QrCode },
    { title: 'My Family Tree', value: `${state.relationships.length} Links`, to: '/family-tree', icon: GitBranch },
    { title: 'E-Vastipatrak', value: `${state.members.length} Verified`, to: '/directory', icon: Users },
    { title: 'Matrimonial Portal', value: `${state.matrimonialShortlist.length} Saved`, to: '/matrimonial', icon: Heart },
    { title: 'Invitations', value: `${myInvitations} Records`, to: '/invitations', icon: MailOpen },
    { title: 'Scholarship Apps', value: `${myApps} Submitted`, to: '/scholarships', icon: GraduationCap },
    { title: 'Upcoming Events', value: `${state.events.length} Active`, to: '/events', icon: CalendarDays },
    { title: 'Business & Youth Hub', value: 'JainSetu Module', to: '/business', icon: Briefcase },
    { title: 'Shok Sandesh', value: 'Submit / View', to: '/shok-sandesh', icon: Flame },
  ];

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#1E3A8A] text-[#FFFFFF] p-7">
        <div>
          <Badge tone="gold">{session.is_sandbox ? 'Verification Sandbox' : 'Verified Member'}</Badge>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
            {lang === 'gu' ? `સ્વાગત છે, ${session.full_name}` : `Welcome, ${session.full_name}`}
          </h1>
          <p className="mt-1 text-sm text-[#F8FAFC]/85">
            Role: <strong className="capitalize">{session.role.replace('_', ' ')}</strong> · Family ID: <strong>{session.family_code || 'Unlinked'}</strong>
          </p>
        </div>
        <Link to="/settings">
          <Button variant="gold"><Settings className="h-4 w-4" /> Privacy Settings</Button>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2.5">
        <Link to="/directory"><Button size="sm">View E-Vastipatrak</Button></Link>
        <Link to="/family-tree"><Button size="sm" variant="secondary">Open Family Tree</Button></Link>
        <Link to="/invitations/new"><Button size="sm" variant="secondary">Submit Invitation</Button></Link>
        <Link to="/shok-sandesh/new"><Button size="sm" variant="shok">Submit Shok Sandesh</Button></Link>
        <Link to="/matrimonial"><Button size="sm" variant="outline">Matrimonial Profile</Button></Link>
        <Link to="/scholarships"><Button size="sm" variant="outline">Apply Scholarship</Button></Link>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.title} to={c.to}>
              <Card className="p-5 hover:border-[#C28E36] transition-colors h-full">
                <div className="h-9 w-9 rounded-lg bg-[#1E3A8A]/10 text-[#1E3A8A] flex items-center justify-center mb-3">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-semibold text-[#0F172A]">{c.title}</h2>
                <p className="mt-1 text-xs text-[#92400E] capitalize">{c.value}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Notifications */}
      <Card className="p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-2xl font-semibold text-[#1E3A8A] flex items-center gap-2">
            <Bell className="h-5 w-5" /> Notifications ({unreadNotifs.length} unread)
          </h2>
        </div>
        {state.notifications.length === 0 ? (
          <p className="text-sm text-[#475569]">No notifications right now.</p>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {state.notifications.slice(0, 6).map((n) => (
              <div key={n.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-sm text-[#0F172A]">{lang === 'gu' ? n.title_gu : n.title_en}</p>
                  <p className="text-xs text-[#475569]">{lang === 'gu' ? n.body_gu : n.body_en}</p>
                </div>
                {!n.is_read && (
                  <Button size="sm" variant="ghost" onClick={() => markNotificationRead(n.id)}>Mark Read</Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
