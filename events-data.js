// ---------------------------------------------------------------------------
// EVENTS_CONFIG — the event dates. Shared between events.html (events.js)
// and index.html (script.js, for the "select your event" step in the
// application flow) — load this file before either of those.
//
// There's no backend here, so this list is maintained by hand — add/remove
// dates as you schedule (or cancel) events. `location` is kept as data for
// your own reference but isn't shown publicly on the cards — the exact spot
// is shared with pass-holders in the WhatsApp group, not posted here.
//
// - `events` — upcoming dates. Shown on events.html and selectable on the
//   application flow's select-event step. Move an entry to `pastEvents`
//   (below) once it's happened.
// - `pastEvents` — dates that already happened. Shown on events.html as a
//   recap section only — never selectable in the application flow.
//
// Each entry is { date: "YYYY-MM-DD", location, category, title?, tag?,
// free?, time?, image?, imagePosition? }:
// - `category` (required) — one of "move" | "work" | "eat" | "play" |
//   "celebrate" (see categories-data.js's CATEGORY_CONFIG for what each
//   means). Drives which category page (category.html?cat=...) and which
//   events.html filter chip this event shows under, plus its color/icon
//   tag on every card.
// - `free` (optional) — true for a free, RSVP-only event (e.g. the weekly
//   run club or Cowork & Connect Thursdays). Its "ticket" button skips the
//   whole payment screen and goes straight to a simple name+WhatsApp RSVP
//   instead (see script.js's free-rsvp-confirmed screen). Omit for a
//   normal paid event.
// - `title` (optional) — a prominent headline for a special date, e.g.
//   "LAUNCH PARTY: Bring a +1". Omit for a normal, date-only event. Use
//   "\n" for an explicit two-line title (e.g. a co-host credit on its own
//   line above the event name) — it wraps normally otherwise.
// - `tag` (optional) — a short badge shown above the date, e.g. "+1 PARTY".
// - `dateLabel` (optional) — overrides the big formatted date line entirely
//   (which otherwise reads `date` as a single weekday + day + month, e.g.
//   "Saturday 12 December") — plain display text, not parsed, so any
//   wording works. Useful for a multi-day event sharing one poster/listing
//   (see `dayOptions` below), e.g. "12 & 13 December" instead of just the
//   first day. `time` (below) still appends after it if also set.
// - `time` (optional) — shown after the date, e.g. "8pm" — plain display
//   text, not parsed, so any wording works ("8pm", "8-11pm", etc.).
// - `image` (optional) — a photo for that specific event (drop the file in
//   assets/events/ and reference it here, e.g.
//   "assets/events/launch-party.jpg"). On events.html, the upcoming event
//   is shown full width with no cropping, sized to fit the whole poster —
//   no need to pre-crop your file, any aspect ratio works. Past events
//   show as small, cropped squares instead (tap one to see the full
//   poster in the lightbox). Omit `image` entirely for no photo.
// - `imagePosition` (optional) — CSS object-position for the small,
//   cropped square thumbnail — used on events.html for past events, and
//   on the application flow's select-event step (script.js) for any
//   event. Has no effect on the upcoming event's full-width poster on
//   events.html, which is never cropped. Useful when the default center
//   crop lands on a blank or busy area (e.g. "top", "25% 20%"). Defaults
//   to "center" if omitted.
// - `dayOptions` (optional) — for a multi-day event sold as separate days
//   or a package deal, sharing one poster/listing (so there's only one
//   card to pick on events.html/select-event, same as any other event).
//   Selecting this event in the application flow inserts an extra
//   "which day(s)?" step (script.js's day-select screen) before contact,
//   and whichever option is picked there drives the price/QR codes shown
//   on the payment screen instead of CONFIG.price. Each entry is
//   { id, label, price, gbp, pixQr, wiseQr, savingsLabel?, discountPrice?,
//   discountGbp?, discountPixQr?, discountWiseQr? } — `label` is a plain
//   string (shown as-is, not translated, same as `title` above); `price`/
//   `gbp` follow the same format as CONFIG.price/gbpAmount; `pixQr`/
//   `wiseQr` point at that option's own pre-generated QR pair (see
//   CONFIG.pixKey's comment in script.js for how to regenerate one for a
//   new amount). `savingsLabel` (optional) appends a short note after the
//   price, e.g. "Save R$20" on a package deal that bundles cheaper than
//   buying its days separately — omit it on any option with nothing to
//   call out. `discountPrice`/`discountGbp`/`discountPixQr`/`discountWiseQr`
//   (all optional, add all four together or none) are this option's own
//   price/QR pair for whenever a CONFIG.discountCodes code is applied —
//   same idea as CONFIG.discountCodes itself, just scoped to this one
//   option instead of the flat CONFIG.price. Omit all four on an option
//   that isn't discountable — the discount code field then simply won't
//   show while that option is picked (see hasActiveCodes in script.js).
//   Omit `dayOptions` entirely for a normal single-price event — it skips
//   straight to contact, same as before.
// ---------------------------------------------------------------------------
const EVENTS_CONFIG = {
  events: [
    {
      date: "2026-12-19",
      dateLabel: "Every Saturday",
      location: "Flamengo Park, Rio de Janeiro",
      category: "move",
      free: true,
      tag: "FREE · WEEKLY",
      title: "Common Ground Run Club",
      time: "7am",
    },
    {
      date: "2026-12-24",
      dateLabel: "Every Thursday",
      location: "TBC — a different partner cafe/coworking spot each week",
      category: "work",
      free: true,
      tag: "FREE · WEEKLY",
      title: "Cowork & Connect Thursdays",
      time: "10am–4pm",
    },
    {
      date: "2026-12-12",
      dateLabel: "12 & 13 December",
      location: "Beach in Rio de Janeiro — exact spot TBC",
      category: "move",
      tag: "From R$40",
      title: "COMMON GROUND ON THE BEACH\nA Weekend of Movement + Wellness",
      image: "assets/events/beach-weekend.jpg",
      dayOptions: [
        { id: "saturday", label: "Saturday · Yoga on the Beach", price: "R$40", gbp: 6, pixQr: "assets/pix-qr-beach-single.png", wiseQr: "assets/wise-qr-beach-single.png", discountPrice: "R$34", discountGbp: 5, discountPixQr: "assets/pix-qr-discount.png", discountWiseQr: "assets/wise-qr-discount.png" },
        { id: "sunday", label: "Sunday · Strength Training", price: "R$40", gbp: 6, pixQr: "assets/pix-qr-beach-single.png", wiseQr: "assets/wise-qr-beach-single.png", discountPrice: "R$34", discountGbp: 5, discountPixQr: "assets/pix-qr-discount.png", discountWiseQr: "assets/wise-qr-discount.png" },
        { id: "weekend", label: "Both Days · Weekend Package", price: "R$60", gbp: 9, pixQr: "assets/pix-qr-beach-weekend.png", wiseQr: "assets/wise-qr-beach-weekend.png", savingsLabel: "Save R$20", discountPrice: "R$51", discountGbp: 8, discountPixQr: "assets/pix-qr-beach-weekend-discount.png", discountWiseQr: "assets/wise-qr-beach-weekend-discount.png" },
      ],
    },
  ],
  pastEvents: [
    { date: "2026-11-28", time: "8pm", location: "blue by MORE", category: "play", title: "Common Ground x blue by MORE\nFIND YOUR MATCH: SPEED DATING + FRIENDING", image: "assets/events/find-your-match.jpg" },
    { date: "2026-11-01", location: "Quiosque Dumaré/Casa Fuego, Copacabana", category: "move", title: "Common Ground x Track & Field\nWellness Morning: COMMON GROUND ON THE BEACH", image: "assets/events/wellness-morning.jpg" },
    { date: "2026-10-04", location: "Ipanema, Posto 9", category: "move", title: "SUNDAY SOCIALS: Common Ground on the Beach", image: "assets/events/beach-social.jpg", imagePosition: "top" },
    { date: "2026-09-06", location: "Copacabana", category: "celebrate", title: "LAUNCH PARTY: Bring a +1", image: "assets/events/launch-party.jpg" },
  ],
};
