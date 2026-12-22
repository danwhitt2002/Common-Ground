import Link from "next/link";
import type { EventSeries } from "@/lib/events-data";
import { CATEGORY_BADGE_CLASSES, CATEGORY_ICONS, CATEGORY_LABELS, priceBadge } from "@/lib/events-data";
import { formatEventDateTime } from "@/lib/format-date";
import type { Availability } from "@/lib/events-client";

export default function EventCard({
  event,
  nextOccurrenceStartsAt,
  availability,
}: {
  event: EventSeries;
  nextOccurrenceStartsAt: string | null;
  availability: Availability | null;
}) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className="border-line bg-card block rounded-2xl border p-4"
    >
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${CATEGORY_BADGE_CLASSES[event.category]}`}>
          {CATEGORY_ICONS[event.category]} {CATEGORY_LABELS[event.category]}
        </span>
        {availability && availability.label !== "Available" && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              availability.label === "Sold out" ? "bg-error/20 text-error" : "bg-accent/20 text-accent"
            }`}
          >
            {availability.label}
          </span>
        )}
      </div>
      <h3 className="font-display mt-3 text-2xl">{event.title}</h3>
      {event.subtitle && <p className="text-ink-dim mt-0.5 text-sm">{event.subtitle}</p>}
      <div className="mt-3 flex items-center justify-between">
        <p className="text-ink-dim text-sm">
          {nextOccurrenceStartsAt ? formatEventDateTime(nextOccurrenceStartsAt) : "Dates TBC"}
        </p>
        <p className="text-accent text-sm font-semibold">{priceBadge(event)}</p>
      </div>
    </Link>
  );
}
