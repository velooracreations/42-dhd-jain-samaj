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
  Copy,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button, Card } from '@/components/ui/Primitives';

const ROLE_LABELS_GU: Record<string, string> = {
  super_admin: 'સુપર એડમિન',
  main_admin: 'મુખ્ય એડમિન',
  committee_admin: 'સમિતિ એડમિન',
  family_rep: 'પરિવાર પ્રતિનિધિ',
  content_editor: 'કન્ટેન્ટ એડિટર',
  matrimonial_member: 'લગ્ન પરિચય સભ્ય',
  verified_member: 'ચકાસાયેલ સભ્ય',
  pending_member: 'ચકાસણી બાકી',
};

const STATUS_LABELS_GU: Record<string, string> = {
  verified: 'ચકાસાયેલ',
  pending: 'ચકાસણી બાકી',
  rejected: 'નામંજૂર',
  suspended: 'સ્થગિત',
  deceased: 'સ્વર્ગસ્થ',
};

export function DashboardPage() {
  const { lang, state, markNotificationRead, notify } = useApp();
  const session = state.session!;
  const isGu = lang === 'gu';

  const myInvitations = state.invitations.length;
  const myApps = state.applications.filter((a) => a.submitted_by_user_id === session.user_id).length;
  const unreadNotifs = state.notifications.filter((n) => !n.is_read);

  const roleText = isGu
    ? ROLE_LABELS_GU[session.role] || session.role.replace('_', ' ')
    : session.role.replace('_', ' ');

  const statusText = isGu
    ? STATUS_LABELS_GU[session.member_status] || session.member_status
    : session.member_status;

  const cards = [
    {
      title: isGu ? 'મારી પ્રોફાઇલ અને ગોપનીયતા' : 'My Profile & Privacy',
      value: statusText,
      to: '/settings',
      icon: UserCheck,
    },
    {
      title: isGu ? 'મારો પરિવાર અને QR ઓળખ' : 'My Family & QR ID',
      value: session.family_code || (isGu ? 'પરિવાર જોડો' : 'Link Family'),
      to: '/family',
      icon: QrCode,
    },
    {
      title: isGu ? 'મારું પરિવાર વૃક્ષ' : 'My Family Tree',
      value: isGu ? `${state.relationships.length} સંબંધો` : `${state.relationships.length} Links`,
      to: '/family-tree',
      icon: GitBranch,
    },
    {
      title: isGu ? 'ઈ-વસ્તીપત્રક' : 'E-Vastipatrak',
      value: isGu ? `${state.members.length} ચકાસાયેલ` : `${state.members.length} Verified`,
      to: '/directory',
      icon: Users,
    },
    {
      title: isGu ? 'લગ્ન પરિચય' : 'Matrimonial',
      value: isGu ? `${state.matrimonialShortlist.length} સાચવેલ` : `${state.matrimonialShortlist.length} Saved`,
      to: '/matrimonial',
      icon: Heart,
    },
    {
      title: isGu ? 'આમંત્રણ પત્રિકાઓ' : 'Invitations',
      value: isGu ? `${myInvitations} નોંધો` : `${myInvitations} Records`,
      to: '/invitations',
      icon: MailOpen,
    },
    {
      title: isGu ? 'શિષ્યવૃત્તિ અરજીઓ' : 'Scholarship Apps',
      value: isGu ? `${myApps} સબમિટ` : `${myApps} Submitted`,
      to: '/scholarships',
      icon: GraduationCap,
    },
    {
      title: isGu ? 'આગામી કાર્યક્રમો' : 'Upcoming Events',
      value: isGu ? `${state.events.length} સક્રિય` : `${state.events.length} Active`,
      to: '/events',
      icon: CalendarDays,
    },
    {
      title: isGu ? 'વેપાર અને યુવા હબ' : 'Business & Youth Hub',
      value: isGu ? 'જૈનસેતુ વિભાગ' : 'JainSetu Module',
      to: '/business',
      icon: Briefcase,
    },
    {
      title: isGu ? 'શોક સંદેશ' : 'Shok Sandesh',
      value: isGu ? 'મોકલો / જુઓ' : 'Submit / View',
      to: '/shok-sandesh',
      icon: Flame,
    },
  ];

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#263B8C] text-[#FFFFFF] p-4 sm:p-5">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-semibold">
            {isGu ? `સ્વાગત છે, ${session.full_name}` : `Welcome, ${session.full_name}`}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#F8FAFC]/85">
            {isGu ? (
              <>
                ભૂમિકા: <strong>{roleText}</strong> · કુટુંબ ID:{' '}
                <strong>{session.family_code || 'જોડાયેલ નથી'}</strong>
              </>
            ) : (
              <>
                Role: <strong className="capitalize">{roleText}</strong> · Family ID:{' '}
                <strong>{session.family_code || 'Unlinked'}</strong>
              </>
            )}
          </p>
          {session.family_code && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(session.family_code!);
                  notify(
                    isGu
                      ? `Family ID ${session.family_code} કોપી થયો! જીવનસાથી કે સંતાનોની નોંધણીમાં વાપરો.`
                      : `Copied Family ID ${session.family_code}! Share when registering spouse or children.`
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1 font-mono font-semibold text-white cursor-pointer transition-colors"
              >
                <Copy className="h-3 w-3" />
                <span>{session.family_code}</span>
              </button>
              <span className="text-[11px] text-[#F8FAFC]/80">
                {isGu
                  ? 'જીવનસાથી કે સંતાનોની નોંધણી સમયે આ ID વાપરો (પરિવાર વૃક્ષ આપમેળે જોડાશે).'
                  : 'Use this same ID when registering spouse, parents, or children to auto-build your Family Tree.'}
              </span>
            </div>
          )}
        </div>
        <Link to="/settings">
          <Button variant="gold">
            <Settings className="h-4 w-4" />
            {isGu ? 'ગોપનીયતા સેટિંગ્સ' : 'Privacy Settings'}
          </Button>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2.5">
        <Link to="/directory">
          <Button size="sm">{isGu ? 'ઈ-વસ્તીપત્રક જુઓ' : 'View E-Vastipatrak'}</Button>
        </Link>
        <Link to="/family-tree">
          <Button size="sm" variant="secondary">{isGu ? 'પરિવાર વૃક્ષ ખોલો' : 'Open Family Tree'}</Button>
        </Link>
        <Link to="/invitations/new">
          <Button size="sm" variant="secondary">{isGu ? 'આમંત્રણ મોકલો' : 'Submit Invitation'}</Button>
        </Link>
        <Link to="/shok-sandesh/new">
          <Button size="sm" variant="shok">{isGu ? 'શોક સંદેશ મોકલો' : 'Submit Shok Sandesh'}</Button>
        </Link>
        <Link to="/matrimonial">
          <Button size="sm" variant="outline">{isGu ? 'લગ્ન પરિચય પ્રોફાઇલ' : 'Matrimonial Profile'}</Button>
        </Link>
        <Link to="/scholarships">
          <Button size="sm" variant="outline">{isGu ? 'શિષ્યવૃત્તિ અરજી' : 'Apply Scholarship'}</Button>
        </Link>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.to} to={c.to}>
              <Card className="p-3.5 sm:p-4 hover:border-[#C28E36] transition-colors h-full">
                <div className="h-8 w-8 rounded-lg bg-[#263B8C]/10 text-[#263B8C] flex items-center justify-center mb-2.5">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-xs sm:text-sm font-semibold text-[#334155] leading-snug">{c.title}</h2>
                <p className="mt-0.5 text-[11px] sm:text-xs text-[#92400E] capitalize">{c.value}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Notifications */}
      <Card className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="font-display text-lg font-semibold text-[#263B8C] flex items-center gap-2">
            <Bell className="h-4 w-4" />
            {isGu ? `સૂચનાઓ (${unreadNotifs.length} વણવાંચેલી)` : `Notifications (${unreadNotifs.length} unread)`}
          </h2>
        </div>
        {state.notifications.length === 0 ? (
          <p className="text-sm text-[#475569]">
            {isGu ? 'હાલમાં કોઈ સૂચના નથી.' : 'No notifications right now.'}
          </p>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {state.notifications.slice(0, 6).map((n) => (
              <div key={n.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                {n.action_url ? (
                  <Link to={n.action_url} className="min-w-0 flex-1 group">
                    <p className="font-medium text-sm text-[#263B8C] group-hover:underline">{isGu ? n.title_gu : n.title_en}</p>
                    <p className="text-xs text-[#475569]">{isGu ? n.body_gu : n.body_en}</p>
                  </Link>
                ) : (
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-[#334155]">{isGu ? n.title_gu : n.title_en}</p>
                    <p className="text-xs text-[#475569]">{isGu ? n.body_gu : n.body_en}</p>
                  </div>
                )}
                {!n.is_read && (
                  <Button size="sm" variant="ghost" onClick={() => markNotificationRead(n.id)}>
                    {isGu ? 'વાંચેલું કરો' : 'Mark Read'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
