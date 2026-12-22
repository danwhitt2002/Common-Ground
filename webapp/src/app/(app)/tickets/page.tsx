"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import TicketQrCode from "@/components/events/TicketQrCode";
import { CATEGORY_BADGE_CLASSES, CATEGORY_ICONS, type EventSeries, type Booking } from "@/lib/events-data";
import { formatEventDateTime } from "@/lib/format-date";
import {
  getEvents,
  getBookingsForUser,
  resolveExpiredOffers,
  cancelBooking,
  acceptWaitlistOffer,
} from "@/lib/events-client";
import { getCurrentUser, type CurrentUser } from "@/lib/onboarding-client";

interface TicketRow {
  booking: Booking;
  event: EventSeries;
  occurrence: EventSeries["occurrences"][number];
}

const STATUS_LABELS: Record<Booking["status"], string> = {
  confirmed: "Booked",
  waitlisted: "Waitlisted",
  waitlist_offered: "Spot offered",
  cancelled: "Cancelled",
  checked_in: "Checked in",
  no_show: "No-show",
};

export default function TicketsPage() {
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
    const bookings = await getBookingsForUser(currentUser.id);
    const built: TicketRow[] = [];
    for (const booking of bookings) {
      if (booking.status === "cancelled") continue;
      for (const event of events) {
        const occurrence = event.occurrences.find((o) => o.id === booking.occurrenceId);
        if (occurrence) {
          built.push({ booking, event, occurrence });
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
        <h1 className="font-display text-4xl">My Tickets</h1>
        <p className="text-ink-dim mt-4 text-base leading-relaxed">
          Sign up to see your bookings here.
        </p>
        <Link href="/join" className="bg-accent text-bg mt-6 block rounded-full py-3 text-center font-semibold">
          Join Common Ground
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 pt-2 pb-12">
      <h1 className="font-display text-4xl">My Tickets</h1>

      {rows.length === 0 && (
        <p className="text-ink-dim mt-4 text-base leading-relaxed">
          No bookings yet —{" "}
          <Link href="/" className="text-accent font-semibold">
            browse events →
          </Link>
        </p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {rows.map(({ booking, event, occurrence }) => (
          <div key={booking.id} className="border-line bg-card rounded-2xl border p-4">
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${CATEGORY_BADGE_CLASSES[event.category]}`}>
                {CATEGORY_ICONS[event.category]}
              </span>
              <span className="text-ink-dim text-xs font-semibold">{STATUS_LABELS[booking.status]}</span>
              {booking.status === "waitlisted" && booking.waitlistPosition && (
                <span className="text-ink-dim text-xs">· #{booking.waitlistPosition} in line</span>
              )}
            </div>
            <h3 className="font-display mt-2 text-2xl">{event.title}</h3>
            <p className="text-ink-dim mt-1 text-sm">{formatEventDateTime(occurrence.startsAt)}</p>

            {booking.status === "waitlist_offered" && (
              <div className="mt-3">
                <p className="text-accent text-sm font-semibold">
                  A spot opened up! Confirm by{" "}
                  {booking.offerExpiresAt ? formatEventDateTime(booking.offerExpiresAt) : "soon"}.
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === booking.id}
                    onClick={() => handleAccept(booking.id)}
                    className="bg-accent text-bg flex-1 rounded-full py-2 text-sm font-semibold disabled:opacity-40"
                  >
                    Confirm spot
                  </button>
                  <button
                    type="button"
                    disabled={busyId === booking.id}
                    onClick={() => handleCancel(booking.id)}
                    className="border-line flex-1 rounded-full border py-2 text-sm font-semibold disabled:opacity-40"
                  >
                    Decline
                  </button>
                </div>
              </div>
            )}

            {(booking.status === "confirmed" || booking.status === "checked_in") && (
              <div className="mt-3 flex items-center gap-4">
                <TicketQrCode token={booking.qrToken} size={96} />
                <div className="flex-1">
                  {booking.status === "checked_in" ? (
                    <p className="text-ink-dim text-sm">Checked in — see you there!</p>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="border-line rounded-full border px-4 py-2 text-sm font-semibold disabled:opacity-40"
                    >
                      Cancel booking
                    </button>
                  )}
                </div>
              </div>
            )}

            {booking.status === "waitlisted" && (
              <button
                type="button"
                disabled={busyId === booking.id}
                onClick={() => handleCancel(booking.id)}
                className="border-line mt-3 rounded-full border px-4 py-2 text-sm font-semibold disabled:opacity-40"
              >
                Leave waitlist
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
