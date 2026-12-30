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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#8F3B29] text-[#FFFFFF] p-7">
        <div>
          <Badge tone="gold">{session.is_sandbox ? 'Verification Sandbox' : 'Verified Member'}</Badge>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold">
            {lang === 'gu' ? `સ્વાગત છે, ${session.full_name}` : `Welcome, ${session.full_name}`}
          </h1>
          <p className="mt-1 text-sm text-[#F7F3EC]/85">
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
              <Card className="p-5 hover:border-[#C49A52] transition-colors h-full">
                <div className="h-9 w-9 rounded-lg bg-[#8F3B29]/10 text-[#8F3B29] flex items-center justify-center mb-3">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-semibold text-[#1C1614]">{c.title}</h2>
                <p className="mt-1 text-xs text-[#7A5820] capitalize">{c.value}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Notifications */}
      <Card className="p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-2xl font-semibold text-[#8F3B29] flex items-center gap-2">
            <Bell className="h-5 w-5" /> Notifications ({unreadNotifs.length} unread)
          </h2>
        </div>
        {state.notifications.length === 0 ? (
          <p className="text-sm text-[#5E534C]">No notifications right now.</p>
        ) : (
          <div className="divide-y divide-[#E2DBD0]">
            {state.notifications.slice(0, 6).map((n) => (
              <div key={n.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-sm text-[#1C1614]">{lang === 'gu' ? n.title_gu : n.title_en}</p>
                  <p className="text-xs text-[#5E534C]">{lang === 'gu' ? n.body_gu : n.body_en}</p>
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
