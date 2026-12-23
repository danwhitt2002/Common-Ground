"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import EventCard from "@/components/events/EventCard";
import { getEvents, getAllBookings, availabilityFor } from "@/lib/events-client";
import type { EventSeries, Booking } from "@/lib/events-data";

function nextOccurrence(event: EventSeries) {
  const upcoming = event.occurrences
    .filter((o) => new Date(o.startsAt).getTime() > Date.now())
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  return upcoming[0] ?? null;
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventSeries[] | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    (async () => {
      const [e, b] = await Promise.all([getEvents(), getAllBookings()]);
      setEvents(e);
      setBookings(b);
    })();
  }, []);

  if (!events) return null;

  const sorted = [...events].sort((a, b) => {
    const aNext = nextOccurrence(a)?.startsAt ?? "9999";
    const bNext = nextOccurrence(b)?.startsAt ?? "9999";
    return aNext.localeCompare(bNext);
  });

  return (
    <div className="px-6 pt-2 pb-12">
      <h1 className="font-display text-4xl">Events</h1>
      <p className="text-ink-dim mt-2 text-base leading-relaxed">
        Run clubs, supper clubs, cowork mornings, and parties.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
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
        Not a member yet?{" "}
        <Link href="/join" className="text-accent font-semibold">
          Join Common Ground →
        </Link>
      </p>
    </div>
  );
}
