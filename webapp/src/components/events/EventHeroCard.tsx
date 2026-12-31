"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { EventSeries, EventOccurrence } from "@/lib/events-data";
import { CATEGORY_BADGE_CLASSES, CATEGORY_ICONS, priceBadge } from "@/lib/events-data";
import { formatEventDateTime } from "@/lib/format-date";
import type { Availability } from "@/lib/events-client";
import AttendeePhotoStack from "@/components/events/AttendeePhotoStack";
import { useLanguage } from "@/lib/i18n";

export default function EventHeroCard({
  event,
  occurrence,
  availability,
  attendeePhotos,
}: {
  event: EventSeries;
  occurrence: EventOccurrence;
  availability: Availability;
  attendeePhotos: (string | null)[];
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const availabilityText =
    availability.kind === "soldOut"
      ? t("common.soldOutWaitlist")
      : availability.kind === "low"
        ? availability.remaining === 1
          ? t("common.spotsLeftOne")
          : t("common.spotsLeftMany", { count: availability.remaining })
        : t("common.available");
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
      <div
        className={`absolute inset-0 flex items-center justify-center text-8xl ${CATEGORY_BADGE_CLASSES[event.category]}`}
      >
        {CATEGORY_ICONS[event.category]}
      </div>

      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.1) 45%, transparent 65%)" }}
      />

      <span
        className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold ${
          availability.kind === "soldOut" ? "bg-error/90 text-bg" : "bg-ink/90 text-bg"
        }`}
      >
        {availabilityText}
      </span>

      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="text-accent text-xs font-semibold tracking-wide uppercase">{t("eventDetail.nextUp")}</p>
        <h2 className="font-display mt-1 text-3xl text-white">{event.title}</h2>
        <p className="mt-1 text-sm text-white/80">{formatEventDateTime(occurrence.startsAt)}</p>
        {event.locationName && <p className="text-sm text-white/80">{event.locationName}</p>}

        {availability.confirmedCount > 0 && (
          <div className="mt-2">
            <AttendeePhotoStack
              count={availability.confirmedCount}
              photos={attendeePhotos}
              onClick={() => router.push(`/events/${event.slug}`)}
            />
          </div>
        )}

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-accent text-sm font-semibold">{priceBadge(event)}</p>
          <Link
            href={`/events/${event.slug}`}
            className="bg-accent text-bg rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            {t("eventDetail.viewEvent")}
          </Link>
        </div>
      </div>
    </div>
  );
}
