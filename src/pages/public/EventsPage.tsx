import { CalendarDays, Clock, MapPin, Check, ExternalLink } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { buildGoogleCalendarUrl, buildWhatsAppUrl, formatDate } from '@/lib/utils';
import { Badge, Button, Card, EmptyState, SectionHeading } from '@/components/ui/Primitives';

export function EventsPage() {
  const { lang, state, toggleEventRsvp } = useApp();
  const events = state.events.filter((e) => e.status === 'published');
  const uid = state.session?.user_id || '';

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-4 pb-8">
      <SectionHeading
        as="h1"
        eyebrow={lang === 'gu' ? 'કાર્યક્રમ કેલેન્ડર' : 'Samaj Calendar'}
        title={lang === 'gu' ? 'કાર્યક્રમો અને મેળાવડા' : 'Events & Community Calendar'}
        subtitle={lang === 'gu' ? 'ધાર્મિક, શૈક્ષણિક, યુવા અને સામાજિક કાર્યક્રમો માટે RSVP અને Google Calendar.' : 'Register, RSVP, share, and add approved community gatherings directly to Google Calendar.'}
      />

      {events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={lang === 'gu' ? 'હાલમાં કોઈ કાર્યક્રમ પ્રકાશિત નથી' : 'No Published Events Yet'}
          description="Only committee-verified events appear here. Sign in as Admin to publish an event or load sandbox preview data for testing."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {events.map((ev) => {
            const registered = uid ? ev.registered_user_ids.includes(uid) : false;
            return (
              <Card key={ev.id} className="overflow-hidden flex flex-col">
                {ev.image_url && <img src={ev.image_url} alt={ev.title_en} loading="lazy" className="h-36 sm:h-40 w-full object-cover" />}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="burgundy" className="capitalize">{ev.category.replace('_', ' ')}</Badge>
                    <span className="text-[11px] text-[#475569]">{ev.registered_user_ids.length} RSVP</span>
                  </div>
                  <h2 className="mt-2 font-display text-base sm:text-lg font-semibold text-[#0F172A] leading-snug">
                    {lang === 'gu' ? ev.title_gu : ev.title_en}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#334155] flex-1">{lang === 'gu' ? ev.description_gu : ev.description_en}</p>
                  <div className="mt-3 space-y-1 text-xs sm:text-sm text-[#334155]">
                    <p className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-[#92400E]" /> {formatDate(ev.event_date, lang)}</p>
                    <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-[#92400E]" /> {ev.start_time}</p>
                    <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[#92400E]" /> {ev.venue}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap gap-2">
                    <Button size="sm" variant={registered ? 'secondary' : 'primary'} onClick={() => toggleEventRsvp(ev.id)}>
                      {registered ? <><Check className="h-4 w-4" /> Registered</> : 'RSVP Now'}
                    </Button>
                    <a
                      href={buildGoogleCalendarUrl({ title: ev.title_en, details: ev.description_en, location: ev.venue, date: ev.event_date, startTime: ev.start_time })}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button size="sm" variant="outline"><ExternalLink className="h-3.5 w-3.5" /> Google Cal</Button>
                    </a>
                    <a
                      href={buildWhatsAppUrl(`${ev.title_en}\nDate: ${formatDate(ev.event_date)}\nVenue: ${ev.venue}`)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button size="sm" variant="ghost">WhatsApp</Button>
                    </a>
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
