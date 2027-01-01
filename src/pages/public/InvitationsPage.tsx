import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, Copy, Share2, Printer, MailOpen, ArrowLeft, Plus } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  buildGoogleCalendarUrl,
  buildWhatsAppUrl,
  formatDate,
  formatInvitationWhatsApp,
  getCountdownLabel,
} from '@/lib/utils';
import { Badge, Button, Card, EmptyState, Input, SectionHeading, Textarea } from '@/components/ui/Primitives';

export function InvitationsPage() {
  const { slug } = useParams();
  const { lang, state, rsvpInvitation, notify } = useApp();
  const [guestName, setGuestName] = useState(state.session?.full_name || '');
  const [guestCount, setGuestCount] = useState(2);
  const [rsvpNote, setRsvpNote] = useState('');

  const visibleInvitations = state.invitations.filter(
    (i) =>
      (i.status === 'approved' && i.visibility === 'public') ||
      (i.status === 'approved' && i.visibility === 'members_only' && state.session) ||
      ['super_admin', 'main_admin', 'committee_admin'].includes(state.session?.role || '')
  );

  if (slug) {
    const inv = visibleInvitations.find((i) => i.slug === slug);
    if (!inv) {
      return (
        <div className="max-w-xl mx-auto px-4 py-12 text-center">
          <EmptyState
            icon={MailOpen}
            title="Invitation Not Found or Restricted"
            description="This invitation may still be awaiting committee verification or restricted to verified members."
            action={<Link to="/invitations"><Button variant="outline">Back to Invitations</Button></Link>}
          />
        </div>
      );
    }

    const url = window.location.href;
    const waText = formatInvitationWhatsApp(
      {
        title: lang === 'gu' && inv.title_gu ? inv.title_gu : inv.title_en,
        eventDate: inv.event_date,
        eventTime: inv.event_time,
        venue: `${inv.venue}, ${inv.city}`,
        hostName: inv.host_name,
        url,
      },
      lang
    );

    const handleRsvp = (e: React.FormEvent) => {
      e.preventDefault();
      if (!guestName.trim()) return;
      rsvpInvitation(inv.id, { guest_name: guestName.trim(), attending: true, guest_count: guestCount, note: rsvpNote });
      setRsvpNote('');
    };

    const handleCopy = () => {
      navigator.clipboard?.writeText(url);
      notify(lang === 'gu' ? 'લિંક કોપી થઈ!' : 'Invitation link copied!');
    };

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Link to="/invitations" className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-[#263B8C] hover:underline">
          <ArrowLeft className="h-4 w-4" /> All Invitations
        </Link>

        {/* Invitation Artwork Card */}
        <article className="print-card relative overflow-hidden rounded-2xl border-2 border-[#C28E36]/60 bg-[#FFFFFF] shadow-xl">
          <div className="relative p-5 sm:p-8 text-center">
            <img
              src="/images/invitation-motif.webp"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-55 pointer-events-none"
            />
            <div className="relative z-10 max-w-2xl mx-auto bg-[#FFFFFF]/88 backdrop-blur-[2px] rounded-xl p-4 sm:p-6 border border-[#C28E36]/35">
              <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                <Badge tone="gold" className="capitalize">{inv.category.replace('_', ' ')}</Badge>
                {inv.status !== 'approved' && <Badge tone="amber">Pending Verification</Badge>}
                <Badge tone="burgundy">{getCountdownLabel(inv.event_date)}</Badge>
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#92400E]">
                ॥ શ્રી જિનેન્દ્રાય નમઃ ॥
              </p>
              <h1 className="mt-2 font-display text-xl sm:text-2xl font-semibold text-[#263B8C]">
                {lang === 'gu' && inv.title_gu ? inv.title_gu : inv.title_en}
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm text-[#334155] leading-relaxed">
                {lang === 'gu' && inv.description_gu ? inv.description_gu : inv.description_en}
              </p>

              <div className="ornament-rule my-6 max-w-xs mx-auto">
                <span className="h-2 w-2 rotate-45 bg-[#C28E36]" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-[#334155]">
                <div className="rounded-lg bg-white/90 border border-[#E2E8F0] p-3">
                  <CalendarDays className="h-4 w-4 text-[#263B8C] mx-auto mb-1" />
                  <p className="font-semibold">{formatDate(inv.event_date, lang)}</p>
                </div>
                <div className="rounded-lg bg-white/90 border border-[#E2E8F0] p-3">
                  <Clock className="h-4 w-4 text-[#263B8C] mx-auto mb-1" />
                  <p className="font-semibold">{inv.event_time || 'As scheduled'}</p>
                </div>
                <div className="rounded-lg bg-white/90 border border-[#E2E8F0] p-3">
                  <MapPin className="h-4 w-4 text-[#263B8C] mx-auto mb-1" />
                  <p className="font-semibold">{inv.city}</p>
                </div>
              </div>

              <p className="mt-5 text-sm text-[#475569]">
                <strong>Venue:</strong> {inv.venue}
              </p>
              <p className="mt-2 text-sm text-[#263B8C] font-semibold">
                With regards: {inv.host_name}
              </p>
              <p className="mt-1 text-xs text-[#475569]">
                Contact: {inv.contact_person} · {inv.contact_phone}
              </p>
            </div>
          </div>
        </article>

        {/* Share & Actions */}
        <div className="no-print flex flex-wrap justify-center gap-3">
          <a href={buildWhatsAppUrl(waText)} target="_blank" rel="noreferrer">
            <Button variant="primary"><Share2 className="h-4 w-4" /> WhatsApp Share</Button>
          </a>
          <Button variant="gold" onClick={handleCopy}><Copy className="h-4 w-4" /> Copy Link</Button>
          <a
            href={buildGoogleCalendarUrl({
              title: inv.title_en,
              details: inv.description_en,
              location: `${inv.venue}, ${inv.city}`,
              date: inv.event_date,
              startTime: inv.event_time,
            })}
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="outline"><CalendarDays className="h-4 w-4" /> Add to Calendar</Button>
          </a>
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print / Save PDF
          </Button>
        </div>

        {/* RSVP Form */}
        <Card className="no-print p-4 sm:p-5">
          <h2 className="font-display text-lg font-semibold text-[#263B8C]">RSVP Attendance ({inv.rsvps.length})</h2>
          <form onSubmit={handleRsvp} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Guest / Family Name" value={guestName} onChange={(e) => setGuestName(e.target.value)} required />
            <Input label="Total Guests" type="number" min={1} max={25} value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value))} required />
            <div className="sm:col-span-2">
              <Textarea label="Blessings / Note (optional)" value={rsvpNote} onChange={(e) => setRsvpNote(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">Confirm RSVP</Button>
            </div>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="[&>div]:mb-0">
          <SectionHeading
            as="h1"
            align="left"
            eyebrow={lang === 'gu' ? 'ડિજિટલ પત્રિકા' : 'Digital Invitations'}
            title={lang === 'gu' ? 'આમંત્રણ પત્રિકાઓ' : 'Community & Family Invitations'}
            subtitle="Verified marriage, engagement, religious, housewarming, and family ceremony invitations."
          />
        </div>
        <Link to="/invitations/new" className="shrink-0">
          <Button variant="gold"><Plus className="h-4 w-4" /> Submit Invitation</Button>
        </Link>
      </div>

      {visibleInvitations.length === 0 ? (
        <EmptyState
          icon={MailOpen}
          title={lang === 'gu' ? 'હાલમાં કોઈ આમંત્રણ પ્રકાશિત નથી' : 'No Approved Invitations Yet'}
          description="Submit an invitation for Admin verification. Once approved, it receives a unique shareable URL, countdown, RSVP, and WhatsApp message."
          action={<Link to="/invitations/new"><Button>Submit Invitation</Button></Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {visibleInvitations.map((inv) => {
            const url = `${window.location.origin}/invitations/${inv.slug}`;
            const wa = buildWhatsAppUrl(
              formatInvitationWhatsApp(
                { title: inv.title_en, eventDate: inv.event_date, eventTime: inv.event_time, venue: inv.venue, hostName: inv.host_name, url },
                lang
              )
            );
            return (
              <Card key={inv.id} className="overflow-hidden flex flex-col border-[#C28E36]/35">
                <div className="h-1.5 bg-[#263B8C]" />
                <div className="p-4 sm:p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="gold" className="capitalize">{inv.category.replace('_', ' ')}</Badge>
                    <span className="text-[11px] text-[#475569]">{inv.rsvps.length} RSVPs</span>
                  </div>
                  <h2 className="mt-2.5 font-display text-base sm:text-lg font-semibold text-[#263B8C] leading-snug">
                    {lang === 'gu' && inv.title_gu ? inv.title_gu : inv.title_en}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#475569] flex-1">{inv.host_name}</p>
                  <p className="mt-2 text-xs text-[#475569] flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[#92400E]" /> {formatDate(inv.event_date, lang)} · {inv.city}
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex gap-2">
                    <Link to={`/invitations/${inv.slug}`} className="flex-1"><Button size="sm" className="w-full">Open Card</Button></Link>
                    <a href={wa} target="_blank" rel="noreferrer"><Button size="sm" variant="secondary"><Share2 className="h-4 w-4" /></Button></a>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
