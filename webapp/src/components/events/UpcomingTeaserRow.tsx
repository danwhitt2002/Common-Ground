import Link from "next/link";
import type { EventSeries } from "@/lib/events-data";
import { CATEGORY_BADGE_CLASSES, CATEGORY_ICONS } from "@/lib/events-data";

const MAX_SHOWN = 4;

export default function UpcomingTeaserRow({ events }: { events: EventSeries[] }) {
  if (events.length === 0) return null;
  const shown = events.slice(0, MAX_SHOWN);
  const overflow = events.length - shown.length;

  return (
    <div className="mt-3 flex gap-2.5 overflow-x-auto">
      {shown.map((event) => (
        <Link
          key={event.id}
          href={`/events/${event.slug}`}
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl text-2xl ${CATEGORY_BADGE_CLASSES[event.category]}`}
          aria-label={event.title}
        >
          {CATEGORY_ICONS[event.category]}
        </Link>
      ))}
      {overflow > 0 && (
        <Link
          href="#all-events"
          className="border-line text-ink-dim flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border text-sm font-semibold"
        >
          +{overflow}
        </Link>
      )}
    </div>
  );
}
