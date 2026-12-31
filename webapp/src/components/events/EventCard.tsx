"use client";

import Link from "next/link";
import type { EventSeries } from "@/lib/events-data";
import { CATEGORY_BADGE_CLASSES, CATEGORY_ICONS, priceBadgeShort } from "@/lib/events-data";
import { formatEventDate } from "@/lib/format-date";
import type { Availability } from "@/lib/events-client";
import { useLanguage } from "@/lib/i18n";

export default function EventCard({
  event,
  nextOccurrenceStartsAt,
  availability,
}: {
  event: EventSeries;
  nextOccurrenceStartsAt: string | null;
  availability: Availability | null;
}) {
  const { t, tOption } = useLanguage();
  const availabilityText =
    availability?.kind === "soldOut"
      ? t("common.soldOutWaitlist")
      : availability?.kind === "low"
        ? availability.remaining === 1
          ? t("common.spotsLeftOne")
          : t("common.spotsLeftMany", { count: availability.remaining })
        : null;
  return (
    <Link href={`/events/${event.slug}`} className="relative block aspect-square overflow-hidden rounded-2xl">
      {event.heroImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={event.heroImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div
          className={`absolute inset-0 flex items-center justify-center text-5xl ${CATEGORY_BADGE_CLASSES[event.category]}`}
        >
          {CATEGORY_ICONS[event.category]}
        </div>
      )}

      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.05) 55%, transparent 75%)" }}
      />

      {availabilityText && (
        <span
          className={`absolute top-2.5 right-2.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            availability?.kind === "soldOut" ? "bg-error/90 text-bg" : "bg-accent/90 text-bg"
          }`}
        >
          {availabilityText}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 p-3">
        <h3 className="font-display line-clamp-2 text-xl leading-tight text-white">{event.title}</h3>
        <div className="mt-1 flex items-center justify-between gap-1.5">
          <p className="truncate text-xs text-white/80">
            {nextOccurrenceStartsAt ? formatEventDate(nextOccurrenceStartsAt) : t("common.datesTbc")}
          </p>
          <p className="text-accent shrink-0 text-xs font-semibold whitespace-nowrap">{tOption(priceBadgeShort(event))}</p>
        </div>
      </div>
    </Link>
  );
}
