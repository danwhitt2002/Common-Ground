"use client";

import { useState } from "react";
import TicketQrCode from "@/components/events/TicketQrCode";
import { CATEGORY_BADGE_CLASSES, CATEGORY_ICONS, formatCents, type Booking, type EventSeries } from "@/lib/events-data";
import { formatEventDateTime } from "@/lib/format-date";
import { useLanguage } from "@/lib/i18n";

export default function TicketCard({
  booking,
  event,
  occurrence,
  visits,
  busy,
  onCancel,
  onAccept,
}: {
  booking: Booking;
  event: EventSeries;
  occurrence: EventSeries["occurrences"][number];
  visits: number;
  busy: boolean;
  onCancel: () => void;
  onAccept: () => void;
}) {
  const { t } = useLanguage();
  const [flipped, setFlipped] = useState(false);
  const STATUS_BADGE: Record<Booking["status"], string | null> = {
    confirmed: null,
    pending_payment: t("ticketCard.paymentPending"),
    waitlisted: t("ticketCard.onWaitlist"),
    waitlist_offered: t("ticketCard.spotOffered"),
    cancelled: null,
    checked_in: t("ticketCard.checkedInBadge"),
    no_show: null,
  };
  const badge = STATUS_BADGE[booking.status];

  return (
    <div className="[perspective:1200px]" onClick={() => setFlipped((f) => !f)}>
      <div
        className="relative aspect-[3/4] transition-transform duration-500 [transform-style:preserve-3d]"
        style={{ transform: flipped ? "rotateY(180deg)" : undefined }}
      >
        {/* Front */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl [backface-visibility:hidden]">
          <div
            className={`flex h-full w-full items-center justify-center text-6xl ${CATEGORY_BADGE_CLASSES[event.category]}`}
          >
            {CATEGORY_ICONS[event.category]}
          </div>
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.05) 50%, transparent 70%)",
            }}
          />
          {badge && (
            <span className="bg-ink/90 text-bg absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold">
              {badge.toUpperCase()}
            </span>
          )}
          <div className="absolute inset-x-0 bottom-0 p-4">
            <h3 className="font-display text-xl text-white">{event.title}</h3>
            <p className="mt-1 text-xs text-white/70">{formatEventDateTime(occurrence.startsAt)}</p>
            <p className="text-accent mt-2 text-xs font-semibold">{t("ticketCard.tapToFlip")}</p>
          </div>
        </div>

        {/* Back */}
        <div
          className="border-line bg-card absolute inset-0 overflow-y-auto rounded-2xl border p-4 [backface-visibility:hidden]"
          style={{ transform: "rotateY(180deg)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="font-display text-xl">{event.title}</h3>
          <p className="text-ink-dim mt-1 text-sm">{formatEventDateTime(occurrence.startsAt)}</p>
          {event.locationName && <p className="text-ink-dim text-sm">{event.locationName}</p>}
          <p className="text-accent mt-2 text-xs font-semibold">
            {visits} {visits === 1 ? t("ticketCard.visit") : t("ticketCard.visits")}
          </p>

          {booking.status === "waitlist_offered" ? (
            <div className="mt-4">
              <p className="text-accent text-sm font-semibold">
                {t("ticketCard.spotOpenedUp", {
                  time: booking.offerExpiresAt ? formatEventDateTime(booking.offerExpiresAt) : t("ticketCard.soon"),
                })}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={onAccept}
                  className="bg-accent text-bg flex-1 rounded-full py-2 text-sm font-semibold disabled:opacity-40"
                >
                  {t("ticketCard.confirmSpot")}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onCancel}
                  className="border-line flex-1 rounded-full border py-2 text-sm font-semibold disabled:opacity-40"
                >
                  {t("ticketCard.decline")}
                </button>
              </div>
            </div>
          ) : (booking.status === "confirmed" || booking.status === "checked_in") ? (
            <div className="mt-4 flex items-center gap-4">
              <TicketQrCode token={booking.qrToken} size={88} />
              <div className="flex-1">
                {booking.status === "checked_in" ? (
                  <p className="text-ink-dim text-sm">{t("ticketCard.checkedInMessage")}</p>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onCancel}
                    className="border-line rounded-full border px-3 py-2 text-xs font-semibold disabled:opacity-40"
                  >
                    {t("ticketCard.cancelBooking")}
                  </button>
                )}
              </div>
            </div>
          ) : booking.status === "pending_payment" ? (
            <div className="mt-4">
              <p className="text-ink-dim text-sm leading-relaxed">
                {t("ticketCard.paymentAwaiting", {
                  amount: booking.amountDueCents ? formatCents(booking.amountDueCents) : t("ticketCard.payment"),
                })}
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={onCancel}
                className="border-line mt-3 rounded-full border px-4 py-2 text-sm font-semibold disabled:opacity-40"
              >
                {t("ticketCard.cancelBooking")}
              </button>
            </div>
          ) : booking.status === "waitlisted" ? (
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="border-line mt-4 rounded-full border px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              {t("ticketCard.leaveWaitlist")}
            </button>
          ) : null}

          <p className="text-ink-dim mt-3 text-xs">{t("ticketCard.tapToFlipBack")}</p>
        </div>
      </div>
    </div>
  );
}
