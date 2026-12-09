"use client";

import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Radio, Users } from "lucide-react";
import { getDictionary } from "@/data/i18n";
import { UPCOMING_EVENTS_2026 } from "@/data/ministry-content";
import type { Locale } from "@/lib/utils";
import type { MinistryEvent } from "@/types/ministry";
import { EventRsvpModal } from "@/components/home/EventRsvpModal";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** "Upcoming Events" (`id="upcoming-events"`) — future events only,
 *  scroll-snap on mobile, a 3-column grid on desktop, and a graceful
 *  empty state when nothing is scheduled. */
export function UpcomingEventsSection({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [activeEvent, setActiveEvent] = useState<MinistryEvent | null>(null);
  const [registeredCounts, setRegisteredCounts] = useState<Record<string, number>>({});
  // Seeded with the static list so there's no empty-state flash before
  // the live fetch lands — the DB starts seeded from this same array,
  // so they match until an admin adds a new event.
  // Mirrors `isEventStillUpcoming` in `src/lib/db.ts` — this component
  // can't import server-only db code, and the static seed list below
  // is only ever the initial paint before `GET /api/events` (which
  // applies that same filter server-side) lands.
  const [events, setEvents] = useState<MinistryEvent[]>(() =>
    UPCOMING_EVENTS_2026.filter((event) => {
      if (!event.endDate) return true;
      const end = new Date(`${event.endDate}T23:59:59Z`);
      return Number.isNaN(end.getTime()) || end.getTime() >= Date.now();
    })
  );

  async function refreshCounts() {
    try {
      const response = await fetch("/api/events");
      const result = await response.json().catch(() => null);
      if (result?.success) {
        setRegisteredCounts(result.data.counts as Record<string, number>);
        if (Array.isArray(result.data.events)) setEvents(result.data.events as MinistryEvent[]);
      }
    } catch {
      // Live event list/counter is a progressive enhancement — fail silently.
    }
  }

  useEffect(() => {
    refreshCounts();
  }, []);

  return (
    <section id="upcoming-events" className="bg-ivory-50 px-5 py-16 sm:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeader eyebrow={dict.nav.events} title={dict.eventsSection.sectionTitle} lead={dict.eventsSection.sectionSubtitle} />

        {events.length === 0 ? (
          <p className="mt-10 text-center text-sm text-ink-500">{dict.eventsSection.noUpcomingEvents}</p>
        ) : (
          <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-1 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-3">
            {events.map((event) => (
              <Card key={event.id} className="flex w-[80%] shrink-0 snap-start flex-col p-6 md:w-auto md:shrink">
                <Badge tone="navy" className="w-fit">
                  {event.category}
                </Badge>
                <h3 className="mt-3 font-display text-lg font-bold text-navy-900">
                  {locale === "am" ? event.titleAm : event.titleEn}
                </h3>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-500">
                  <CalendarDays className="h-4 w-4 text-gold-600" strokeWidth={1.5} aria-hidden="true" />
                  {locale === "am" ? event.dateRangeAm : event.dateRangeEn}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-500">
                  <MapPin className="h-4 w-4 text-gold-600" strokeWidth={1.5} aria-hidden="true" />
                  {locale === "am" ? event.locationAm : event.locationEn}
                </p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-600">
                  {locale === "am" ? event.descriptionAm : event.descriptionEn}
                </p>
                {event.isLiveStreamed && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-red-600">
                    <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                    {dict.eventsSection.liveStreamed}
                  </p>
                )}
                {Boolean(registeredCounts[event.id]) && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-gold-700">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {dict.eventsSection.registeredCountTemplate.replace(
                      "{count}",
                      String(registeredCounts[event.id])
                    )}
                  </p>
                )}
                <Button variant="primary" size="md" className="mt-5 w-full" onClick={() => setActiveEvent(event)}>
                  {dict.buttons.rsvp}
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      <EventRsvpModal
        locale={locale}
        event={activeEvent}
        onClose={() => setActiveEvent(null)}
        onSuccess={refreshCounts}
      />
    </section>
  );
}
