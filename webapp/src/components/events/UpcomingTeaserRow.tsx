import Link from "next/link";
import type { EventOccurrence, EventSeries } from "@/lib/events-data";
import { CATEGORY_BADGE_CLASSES, CATEGORY_LABELS } from "@/lib/events-data";
import { formatEventDateTime } from "@/lib/format-date";

const MAX_SHOWN = 4;

// Placeholder stride pictograms — stand in for the real Common Ground walk-cycle
// illustration (the brand's blue-ink character) once that art exists. Swap
// WalkFrame's body for an <img> over FRAME_URLS[index % FRAME_URLS.length] then.
const WALK_FRAMES = [
  "M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 6-3 2 1 5-3 5m3-5 3 1 2 5m-5-6 4-1 2-4-3-2-4 1",
  "M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 6-4 1 2 5-2 5m2-5 4 2 1 5m-5-7 4 0 3-3-2-3-4 0",
  "M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 6-2 3v5l-2 4m2-4 2 2 3 4m-5-6 3-2 1-5-2-2-4 2",
  "M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 6-3-1-2-5-3 1m5 4 3 2v5l2 4m-5-9 4 1 3 3-1 3-4 0",
];

function WalkFrame({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" className="h-9 w-9">
      <path d={WALK_FRAMES[index % WALK_FRAMES.length]} />
    </svg>
  );
}

export default function UpcomingTeaserRow({
  events,
}: {
  events: { event: EventSeries; occurrence: EventOccurrence }[];
}) {
  if (events.length === 0) return null;
  const shown = events.slice(0, MAX_SHOWN);
  const overflow = events.length - shown.length;

  return (
    <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
      {shown.map(({ event, occurrence }, i) => (
        <Link key={event.id} href={`/events/${event.slug}`} className="group w-20 shrink-0">
          <div className="border-line bg-card active:scale-95 relative h-24 overflow-hidden rounded-xl border transition-transform">
            <div className="text-ink-dim group-hover:opacity-0 absolute inset-0 flex items-center justify-center transition-opacity duration-200">
              <WalkFrame index={i} />
            </div>
            <div
              className={`absolute inset-0 flex flex-col justify-end p-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${CATEGORY_BADGE_CLASSES[event.category]}`}
            >
              <span className="text-[9px] font-semibold tracking-wide uppercase opacity-70">
                {CATEGORY_LABELS[event.category]}
              </span>
              <span className="line-clamp-2 text-xs leading-tight font-semibold">{event.title}</span>
            </div>
          </div>
          <p className="text-ink-dim mt-1 truncate text-[10px]">{formatEventDateTime(occurrence.startsAt)}</p>
        </Link>
      ))}
      {overflow > 0 && (
        <Link
          href="#all-events"
          className="border-line text-ink-dim flex h-24 w-20 shrink-0 items-center justify-center rounded-xl border text-sm font-semibold"
        >
          +{overflow}
        </Link>
      )}
    </div>
  );
}
