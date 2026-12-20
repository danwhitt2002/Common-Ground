// ---------------------------------------------------------------------------
// CATEGORY_CONFIG — the five kinds of events Common Ground runs. Shared
// between index.html (script.js, for the homepage tiles), category.html
// (categories.js), and events.html (events.js, for the filter chips) — load
// this file before any of those, same as events-data.js.
//
// Order here is the order tiles/chips render in — Move, Work, Eat, Play,
// Celebrate.
//
// Each entry is { id, icon, label, tagline, description, quote, image? }:
// - `id` — matches the `category` value on an entry in events-data.js's
//   EVENTS_CONFIG, and the data-category attribute used throughout
//   styles.css for this category's color (see --cat-move etc. in :root).
// - `icon` — a single emoji, used wherever there's no `image` (homepage
//   tiles, category.html's header, events.html's filter chips) — no extra
//   image assets required.
// - `label`/`tagline`/`description`/`quote` stay in English always (site
//   copy is English-only — these aren't run through TRANSLATIONS the way
//   on-screen chrome like button labels are, same as event titles/locations
//   in events-data.js never being translated either).
//   - `label` — the category name, e.g. "Move".
//   - `tagline` — the one-line description shown on the homepage tile and
//     at the top of category.html, e.g. "Run club, yoga, hikes, padel,
//     surf."
//   - `description` — a slightly longer line for category.html only (below
//     the tagline) — what kind of events to expect.
//   - `quote` — { text, name }, a short member quote shown on category.html.
//     Placeholder content below — swap in a real member's words and name
//     whenever you have one.
// - `image` (optional) — a photo for the homepage tile and category.html's
//   header (drop the file in assets/categories/ and reference it here,
//   e.g. "assets/categories/move.jpg"). Omit it for a plain tinted
//   placeholder block (this category's --cat-<id> color) with the icon
//   large in the middle instead — swap in a real photo later any time,
//   nothing else needs to change.
// ---------------------------------------------------------------------------
const CATEGORY_CONFIG = {
  move: {
    id: "move",
    icon: "🏃",
    label: "Move",
    tagline: "Run club, yoga, hikes, padel, surf.",
    description: "Sweat it out with people who'll actually show up again next week — from an early beach yoga session to a weekend hike.",
    quote: { text: "Run club got me out of my apartment and into an actual routine — now it's the best part of my week.", name: "Ana, member since 2026" },
  },
  work: {
    id: "work",
    icon: "💻",
    label: "Work",
    tagline: "Cowork & Connect Thursdays.",
    description: "A change of scenery and real conversation while you get things done — not just another laptop at a cafe table.",
    quote: { text: "Cowork Thursdays turned into my actual work friend group here.", name: "Marco, member since 2026" },
  },
  eat: {
    id: "eat",
    icon: "🍽️",
    label: "Eat",
    tagline: "Common Table dinners, supper clubs.",
    description: "Shared plates with new people — the easiest way to go from strangers to friends over a long table.",
    quote: { text: "Common Table dinners are where I've made my closest friends in Rio.", name: "Júlia, member since 2026" },
  },
  play: {
    id: "play",
    icon: "🎲",
    label: "Play",
    tagline: "Games nights, speed dating, language socials.",
    description: "Low-stakes, high-fun — a games night, a speed dating round, or a language exchange over drinks.",
    quote: { text: "Speed dating night was terrifyingly fun — worth it.", name: "Thiago, member since 2026" },
  },
  celebrate: {
    id: "celebrate",
    icon: "🎉",
    label: "Celebrate",
    tagline: "New Year relaunch, Carnival, summer parties.",
    description: "The big moments on the calendar — our biggest parties of the year, all together.",
    quote: { text: "New Year's relaunch was unreal. See you at Carnival.", name: "Camila, member since 2026" },
  },
};

// Plain ordered list of the ids above — used anywhere the render order
// matters (homepage tiles, events.html's filter chips) instead of relying on
// object key order.
const CATEGORY_ORDER = ["move", "work", "eat", "play", "celebrate"];
