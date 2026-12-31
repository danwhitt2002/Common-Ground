export type EventAccessType =
  | "free_rsvp"
  | "first_one_free"
  | "members_go_free"
  | "member_price"
  | "members_only";

export type EventCategory = "move" | "work" | "eat" | "play" | "celebrate";

export type BookingStatus =
  | "confirmed"
  | "pending_payment"
  | "waitlisted"
  | "waitlist_offered"
  | "cancelled"
  | "checked_in"
  | "no_show";

export interface EventOccurrence {
  id: string;
  eventId: string;
  startsAt: string; // ISO
  endsAt: string | null;
  capacity: number | null; // overrides the event's default capacity when set
  createdAt: string; // ISO — when this occurrence was published; anchors the members early-access window
}

export interface EventSeries {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  category: EventCategory;
  accessType: EventAccessType;
  heroImageUrl: string | null;
  locationName: string | null;
  locationMapsUrl: string | null;
  ticketPriceCents: number | null;
  memberPriceCents: number | null;
  dropInPriceCents: number | null;
  capacity: number;
  cancellationHours: number;
  earlyAccessHours: number;
  occurrences: EventOccurrence[];
}

export interface Booking {
  id: string;
  occurrenceId: string;
  userId: string;
  status: BookingStatus;
  qrToken: string;
  guestCount: number;
  isFirstVisit: boolean;
  amountDueCents: number | null; // set only for a paid-access booking awaiting manual payment confirmation
  waitlistPosition: number | null;
  offerExpiresAt: string | null;
  bookedAt: string;
  cancelledAt: string | null;
  checkedInAt: string | null;
}

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  move: "Move",
  work: "Work",
  eat: "Eat",
  play: "Play",
  celebrate: "Celebrate",
};

export const CATEGORY_ICONS: Record<EventCategory, string> = {
  move: "🏃",
  work: "💻",
  eat: "🍽️",
  play: "🎲",
  celebrate: "🎉",
};

// Written out as literal class strings (not built via template interpolation)
// so Tailwind's scanner picks them all up.
export const CATEGORY_BADGE_CLASSES: Record<EventCategory, string> = {
  move: "bg-cat-move/20 text-ink",
  work: "bg-cat-work/20 text-ink",
  eat: "bg-cat-eat/20 text-ink",
  play: "bg-cat-play/20 text-ink",
  celebrate: "bg-cat-celebrate/20 text-ink",
};

export function formatCents(cents: number): string {
  return `R$${(cents / 100).toFixed(0)}`;
}

export function priceBadge(event: EventSeries): string {
  switch (event.accessType) {
    case "free_rsvp":
      return "Free";
    case "first_one_free":
      return "First one free";
    case "members_go_free":
      return event.ticketPriceCents ? `${formatCents(event.ticketPriceCents)} · Members free` : "Members free";
    case "member_price":
      return event.ticketPriceCents && event.memberPriceCents
        ? `${formatCents(event.ticketPriceCents)} · Members ${formatCents(event.memberPriceCents)}`
        : "Members get a discount";
    case "members_only":
      return "Members only";
  }
}

// A one-line version for tight spaces (the square event tiles) — the full
// members-price breakdown from priceBadge() shows on the event detail page.
export function priceBadgeShort(event: EventSeries): string {
  switch (event.accessType) {
    case "free_rsvp":
      return "Free";
    case "first_one_free":
      return "First free";
    case "members_go_free":
      return event.ticketPriceCents ? formatCents(event.ticketPriceCents) : "Members free";
    case "member_price":
      return event.ticketPriceCents ? formatCents(event.ticketPriceCents) : "Discount";
    case "members_only":
      return "Members";
  }
}

function nextWeekday(targetDow: number, weeksAhead: number, hour: number, minute = 0): string {
  const now = new Date();
  const d = new Date(now);
  const diff = (targetDow - now.getDay() + 7) % 7;
  d.setDate(now.getDate() + diff + weeksAhead * 7);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function daysFromNow(days: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function seedEvents(): EventSeries[] {
  return [
    {
      id: "evt-run-club",
      slug: "run-club",
      title: "Common Ground Run Club",
      subtitle: "A 5k loop, no one left behind",
      description:
        "Easy-pace group run along Flamengo Park, followed by coconut water and stretching. All paces welcome — we regroup every kilometre.",
      category: "move",
      accessType: "free_rsvp",
      heroImageUrl: null,
      locationName: "Flamengo Park, Rio de Janeiro",
      locationMapsUrl: "https://maps.google.com/?q=Flamengo+Park+Rio+de+Janeiro",
      ticketPriceCents: null,
      memberPriceCents: null,
      dropInPriceCents: null,
      capacity: 30,
      cancellationHours: 24,
      earlyAccessHours: 48,
      occurrences: [0, 1, 2].map((w) => ({
        id: `occ-run-club-${w}`,
        eventId: "evt-run-club",
        startsAt: nextWeekday(6, w, 7),
        endsAt: null,
        capacity: null,
        createdAt: daysFromNow(-3, 9),
      })),
    },
    {
      id: "evt-peaks-pastries",
      slug: "peaks-and-pastries",
      title: "Peaks & Pastries",
      subtitle: "Sunrise hike + breakfast",
      description:
        "A sunrise hike up one of Rio's smaller peaks, with a pastry stop on the way down. First visit is on us — after that it's included for members, or a small drop-in fee.",
      category: "move",
      accessType: "first_one_free",
      heroImageUrl: null,
      locationName: "Parque da Cidade, Rio de Janeiro",
      locationMapsUrl: "https://maps.google.com/?q=Parque+da+Cidade+Rio+de+Janeiro",
      ticketPriceCents: null,
      memberPriceCents: null,
      dropInPriceCents: 1000,
      capacity: 16,
      cancellationHours: 24,
      earlyAccessHours: 48,
      occurrences: [
        {
          id: "occ-peaks-pastries-0",
          eventId: "evt-peaks-pastries",
          startsAt: nextWeekday(6, 1, 6, 30),
          endsAt: null,
          capacity: null,
          createdAt: daysFromNow(-3, 9),
        },
      ],
    },
    {
      id: "evt-cowork",
      slug: "cowork-and-connect",
      title: "Cowork & Connect Thursdays",
      subtitle: "A different cafe every week",
      description:
        "Bring your laptop, meet whoever else shows up. A new partner cafe or coworking spot each week — location shared the day before.",
      category: "work",
      accessType: "free_rsvp",
      heroImageUrl: null,
      locationName: "TBC — a different partner cafe each week",
      locationMapsUrl: null,
      ticketPriceCents: null,
      memberPriceCents: null,
      dropInPriceCents: null,
      capacity: 25,
      cancellationHours: 24,
      earlyAccessHours: 48,
      occurrences: [0, 1].map((w) => ({
        id: `occ-cowork-${w}`,
        eventId: "evt-cowork",
        startsAt: nextWeekday(4, w, 10),
        endsAt: null,
        capacity: null,
        createdAt: daysFromNow(-3, 9),
      })),
    },
    {
      id: "evt-games-night",
      slug: "games-night",
      title: "Games Night",
      subtitle: "Cards, board games, bad decisions",
      description:
        "A relaxed night of board games and card games at a partner bar. Non-members grab a ticket; members come free.",
      category: "play",
      accessType: "members_go_free",
      heroImageUrl: null,
      locationName: "Partner bar, Botafogo",
      locationMapsUrl: null,
      ticketPriceCents: 2000,
      memberPriceCents: null,
      dropInPriceCents: null,
      capacity: 20,
      cancellationHours: 24,
      earlyAccessHours: 48,
      occurrences: [
        {
          id: "occ-games-night-0",
          eventId: "evt-games-night",
          startsAt: daysFromNow(5, 19),
          endsAt: null,
          capacity: null,
          createdAt: daysFromNow(-3, 9),
        },
      ],
    },
    {
      id: "evt-nye-party",
      slug: "new-year-relaunch-party",
      title: "New Year Relaunch Party",
      subtitle: "Ringing in 2027 together",
      description:
        "Our biggest night of the year — the official Common Ground relaunch party. Members get a discounted ticket and 48-hour early access.",
      category: "celebrate",
      accessType: "member_price",
      heroImageUrl: null,
      locationName: "Rooftop venue, Rio de Janeiro — address shared after booking",
      locationMapsUrl: null,
      ticketPriceCents: 8000,
      memberPriceCents: 6000,
      dropInPriceCents: null,
      capacity: 120,
      cancellationHours: 48,
      earlyAccessHours: 48,
      occurrences: [
        {
          id: "occ-nye-party-0",
          eventId: "evt-nye-party",
          startsAt: daysFromNow(9, 21),
          endsAt: null,
          capacity: null,
          createdAt: daysFromNow(-3, 9),
        },
      ],
    },
    {
      id: "evt-common-table",
      slug: "common-table",
      title: "Common Table",
      subtitle: "A monthly dinner, matched for you",
      description:
        "A small supper club, matched for you each month — free for members, one seat per month. We match the table and confirmed guests find out the venue and who's coming by email. Dinner itself is on you.",
      category: "eat",
      accessType: "members_go_free",
      heroImageUrl: null,
      locationName: "Venue shared with confirmed guests",
      locationMapsUrl: null,
      ticketPriceCents: 8000,
      memberPriceCents: null,
      dropInPriceCents: null,
      capacity: 6,
      cancellationHours: 48,
      earlyAccessHours: 48,
      occurrences: [
        {
          id: "occ-common-table-0",
          eventId: "evt-common-table",
          startsAt: daysFromNow(14, 20),
          endsAt: null,
          capacity: null,
          createdAt: daysFromNow(-3, 9),
        },
      ],
    },
    {
      id: "evt-beach-volleyball",
      slug: "beach-volleyball",
      title: "Beach Volleyball",
      subtitle: "Tuesday evenings on the sand",
      description:
        "A casual hour of beach volleyball — no lesson, just a game. Stick around after for Beach Tennis the same evening, or just come for this one.",
      category: "move",
      accessType: "members_go_free",
      heroImageUrl: null,
      locationName: "TBC — pending court booking",
      locationMapsUrl: null,
      ticketPriceCents: 5000,
      memberPriceCents: null,
      dropInPriceCents: null,
      capacity: 12,
      cancellationHours: 24,
      earlyAccessHours: 48,
      occurrences: [0, 1, 2].map((w) => ({
        id: `occ-beach-volleyball-${w}`,
        eventId: "evt-beach-volleyball",
        startsAt: nextWeekday(2, w, 18),
        endsAt: null,
        capacity: null,
        createdAt: daysFromNow(-3, 9),
      })),
    },
    {
      id: "evt-beach-tennis",
      slug: "beach-tennis",
      title: "Beach Tennis",
      subtitle: "Tuesday evenings — rackets provided",
      description:
        "An hour of beach tennis for all levels — rackets included, just bring yourself. Doing Beach Volleyball the hour before too? Let us know when you pay — both together is R$80 instead of R$50 each.",
      category: "move",
      accessType: "members_go_free",
      heroImageUrl: null,
      locationName: "TBC — pending court booking",
      locationMapsUrl: null,
      ticketPriceCents: 5000,
      memberPriceCents: null,
      dropInPriceCents: null,
      capacity: 12,
      cancellationHours: 24,
      earlyAccessHours: 48,
      occurrences: [0, 1, 2].map((w) => ({
        id: `occ-beach-tennis-${w}`,
        eventId: "evt-beach-tennis",
        startsAt: nextWeekday(2, w, 19),
        endsAt: null,
        capacity: null,
        createdAt: daysFromNow(-3, 9),
      })),
    },
  ];
}
