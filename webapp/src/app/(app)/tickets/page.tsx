"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import TicketCard from "@/components/events/TicketCard";
import type { EventSeries, Booking } from "@/lib/events-data";
import {
  getEvents,
  getBookingsForUser,
  resolveExpiredOffers,
  cancelBooking,
  acceptWaitlistOffer,
} from "@/lib/events-client";
import { getCurrentUser, type CurrentUser } from "@/lib/onboarding-client";
import { useLanguage } from "@/lib/i18n";

interface TicketRow {
  booking: Booking;
  event: EventSeries;
  occurrence: EventSeries["occurrences"][number];
  visits: number;
}

export default function TicketsPage() {
  const { t } = useLanguage();
  const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);
  const [rows, setRows] = useState<TicketRow[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const currentUser = await getCurrentUser();
    setUser(currentUser);
    if (!currentUser) return;

    const events = await getEvents();
    for (const e of events) {
      for (const occ of e.occurrences) {
        await resolveExpiredOffers(occ.id);
      }
    }
    const allBookings = await getBookingsForUser(currentUser.id);

    const visitsByEvent = new Map<string, number>();
    for (const booking of allBookings) {
      if (booking.status !== "checked_in") continue;
      const event = events.find((e) => e.occurrences.some((o) => o.id === booking.occurrenceId));
      if (!event) continue;
      visitsByEvent.set(event.id, (visitsByEvent.get(event.id) ?? 0) + 1);
    }

    const built: TicketRow[] = [];
    for (const booking of allBookings) {
      if (booking.status === "cancelled") continue;
      for (const event of events) {
        const occurrence = event.occurrences.find((o) => o.id === booking.occurrenceId);
        if (occurrence) {
          built.push({ booking, event, occurrence, visits: visitsByEvent.get(event.id) ?? 0 });
          break;
        }
      }
    }
    built.sort((a, b) => new Date(a.occurrence.startsAt).getTime() - new Date(b.occurrence.startsAt).getTime());
    setRows(built);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function handleCancel(bookingId: string) {
    setBusyId(bookingId);
    await cancelBooking(bookingId);
    setBusyId(null);
    await load();
  }

  async function handleAccept(bookingId: string) {
    setBusyId(bookingId);
    await acceptWaitlistOffer(bookingId);
    setBusyId(null);
    await load();
  }

  if (user === undefined) return null;

  if (!user) {
    return (
      <div className="px-6 pt-2 pb-12">
        <h1 className="font-display text-4xl">{t("tickets.title")}</h1>
        <p className="text-ink-dim mt-4 text-base leading-relaxed">{t("tickets.signUpPrompt")}</p>
        <Link href="/join" className="bg-accent text-bg mt-6 block rounded-full py-3 text-center font-semibold">
          {t("common.joinCommonGround")}
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 pt-2 pb-12">
      <h1 className="font-display text-4xl">{t("tickets.title")}</h1>

      {rows.length === 0 && (
        <p className="text-ink-dim mt-4 text-base leading-relaxed">
          {t("tickets.noBookingsPrefix")}{" "}
          <Link href="/" className="text-accent font-semibold">
            {t("tickets.browseEvents")}
          </Link>
        </p>
      )}

      <div className="mt-6 flex flex-col gap-5">
        {rows.map(({ booking, event, occurrence, visits }) => (
          <TicketCard
            key={booking.id}
            booking={booking}
            event={event}
            occurrence={occurrence}
            visits={visits}
            busy={busyId === booking.id}
            onCancel={() => handleCancel(booking.id)}
            onAccept={() => handleAccept(booking.id)}
          />
        ))}
      </div>
    </div>
  );
}
