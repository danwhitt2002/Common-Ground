"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import EventCard from "@/components/events/EventCard";
import EventHeroCard from "@/components/events/EventHeroCard";
import UpcomingTeaserRow from "@/components/events/UpcomingTeaserRow";
import { getEvents, getAllBookings, availabilityFor, getGuestList } from "@/lib/events-client";
import type { EventSeries, Booking } from "@/lib/events-data";
import { useLanguage } from "@/lib/i18n";

function nextOccurrence(event: EventSeries) {
  const upcoming = event.occurrences
    .filter((o) => new Date(o.startsAt).getTime() > Date.now())
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  return upcoming[0] ?? null;
}

export default function EventsPage() {
  const { t } = useLanguage();
  const [events, setEvents] = useState<EventSeries[] | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [heroPhotos, setHeroPhotos] = useState<(string | null)[]>([]);

  useEffect(() => {
    (async () => {
      const [e, b] = await Promise.all([getEvents(), getAllBookings()]);
      setEvents(e);
      setBookings(b);

      const withNext = e
        .map((event) => ({ event, occ: nextOccurrence(event) }))
        .filter((x): x is { event: EventSeries; occ: NonNullable<ReturnType<typeof nextOccurrence>> } =>
          Boolean(x.occ),
        )
        .sort((a, b2) => new Date(a.occ.startsAt).getTime() - new Date(b2.occ.startsAt).getTime());
      const heroOcc = withNext[0]?.occ;
      if (heroOcc) {
        const guestList = await getGuestList(heroOcc.id, b);
        setHeroPhotos(guestList.map((g) => g.photoUrl));
      }
    })();
  }, []);

  if (!events) return null;

  const withNext = events
    .map((event) => ({ event, occ: nextOccurrence(event) }))
    .filter((x): x is { event: EventSeries; occ: NonNullable<ReturnType<typeof nextOccurrence>> } => Boolean(x.occ))
    .sort((a, b) => new Date(a.occ.startsAt).getTime() - new Date(b.occ.startsAt).getTime());

  const hero = withNext[0];
  const teased = withNext.slice(1, withNext.length);

  const sorted = [...events].sort((a, b) => {
    const aNext = nextOccurrence(a)?.startsAt ?? "9999";
    const bNext = nextOccurrence(b)?.startsAt ?? "9999";
    return aNext.localeCompare(bNext);
  });

  return (
    <div className="px-6 pt-2 pb-12">
      <h1 className="font-display text-4xl">{t("events.title")}</h1>
      <p className="text-ink-dim mt-2 text-base leading-relaxed">{t("events.subtitle")}</p>

      {hero && (
        <div className="mt-6">
          <EventHeroCard
            event={hero.event}
            occurrence={hero.occ}
            availability={availabilityFor(hero.event, hero.occ, bookings)}
            attendeePhotos={heroPhotos}
          />
          <UpcomingTeaserRow events={teased.map((t) => ({ event: t.event, occurrence: t.occ }))} />
        </div>
      )}

      <h2 id="all-events" className="font-display mt-8 text-2xl">
        {t("events.allEvents")}
      </h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {sorted.map((event) => {
          const occ = nextOccurrence(event);
          return (
            <EventCard
              key={event.id}
              event={event}
              nextOccurrenceStartsAt={occ?.startsAt ?? null}
              availability={occ ? availabilityFor(event, occ, bookings) : null}
            />
          );
        })}
      </div>

      <p className="text-ink-dim mt-8 text-center text-sm">
        {t("events.notMemberYet")}{" "}
        <Link href="/join" className="text-accent font-semibold">
          {t("events.joinCta")}
        </Link>
      </p>
    </div>
  );
}
