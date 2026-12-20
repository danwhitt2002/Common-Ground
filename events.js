// EVENTS_CONFIG (the upcoming event dates) now lives in events-data.js,
// loaded via its own <script> tag before this file — shared with script.js,
// which uses the same list for the "select your event(s)" application step.

const EVENTS_TRANSLATIONS = {
  en: {
    back: "← Back",
    eyebrow: "Upcoming Events",
    lede: "Carioca time, every time",
    pastEventsHeading: "Past Events",
    applyLink: "Ready to apply? Join Common Ground →",
    filterAll: "All",
    filterFree: "Free",
    noEvents: "Nothing matches that filter right now — check back soon.",
    ticketBtn: "Get tickets →",
    freeBtn: "Free RSVP →",
    "persistentCta.groundsPass": "Want it all? Get the Grounds Pass →",
    "persistentCta.freeEvent": "New here? Start with a free event →",
    locale: "en-GB",
  },
  pt: {
    back: "← Voltar",
    eyebrow: "Próximos Eventos",
    lede: "Hora carioca, sempre",
    pastEventsHeading: "Eventos Passados",
    applyLink: "Pronto(a) para se inscrever? Junte-se à Common Ground →",
    filterAll: "Todos",
    filterFree: "Gratuitos",
    noEvents: "Nada por aqui com esse filtro — volte em breve.",
    ticketBtn: "Garanta seu ingresso →",
    freeBtn: "Inscrição gratuita →",
    "persistentCta.groundsPass": "Quer tudo? Garanta o Grounds Pass →",
    "persistentCta.freeEvent": "Novo(a) por aqui? Comece com um evento gratuito →",
    locale: "pt-BR",
  },
  es: {
    back: "← Atrás",
    eyebrow: "Próximos Eventos",
    lede: "Hora carioca, siempre",
    pastEventsHeading: "Eventos Pasados",
    applyLink: "¿Listo/a para solicitar? Únete a Common Ground →",
    filterAll: "Todos",
    filterFree: "Gratis",
    noEvents: "Nada con ese filtro por ahora — vuelve pronto.",
    ticketBtn: "Consigue tu entrada →",
    freeBtn: "Inscripción gratuita →",
    "persistentCta.groundsPass": "¿Lo quieres todo? Consigue el Grounds Pass →",
    "persistentCta.freeEvent": "¿Nuevo/a por aquí? Empieza con un evento gratis →",
    locale: "es-ES",
  },
};

const eventsListEl = document.getElementById("events-list");
const pastEventsListEl = document.getElementById("past-events-list");
const pastEventsHeadingEl = document.getElementById("past-events-heading");
const eventsFilterRowEl = document.getElementById("events-filter-row");
const eventsNoResultsEl = document.getElementById("events-no-results");

// Active filter: "all", "free", or a CATEGORY_CONFIG id — read once from
// "?filter=" on load (so the persistent CTA bar's events.html?filter=free
// link, or a future category-page link, can land pre-filtered), then held
// in memory as chips are clicked.
let activeEventsFilter = (() => {
  const requested = new URLSearchParams(window.location.search).get("filter");
  if (requested === "free" || requested === "all" || Object.prototype.hasOwnProperty.call(CATEGORY_CONFIG, requested)) return requested;
  return "all";
})();

// ---------------------------------------------------------------------------
// Lightbox — tapping an event's poster image expands it to fill the screen,
// so the full detail (any text near the edges especially) is easy to read
// instead of squeezed into the small square card. Set up once here (not
// inside renderEventsPage, which can run more than once) since these
// elements and their close behavior never change between re-renders.
// ---------------------------------------------------------------------------
const eventsLightbox = document.getElementById("events-lightbox");
const eventsLightboxImg = document.getElementById("events-lightbox-img");

function openEventsLightbox(src, alt) {
  eventsLightboxImg.src = src;
  eventsLightboxImg.alt = alt;
  eventsLightbox.hidden = false;
}

function closeEventsLightbox() {
  eventsLightbox.hidden = true;
  eventsLightboxImg.src = "";
}

if (eventsLightbox) {
  document.getElementById("events-lightbox-close").addEventListener("click", closeEventsLightbox);
  // Click anywhere on the dark backdrop closes it; clicking the image itself
  // (inside the backdrop) shouldn't, so only close when the click target is
  // the backdrop element itself, not a child like the image or close button.
  eventsLightbox.addEventListener("click", (e) => {
    if (e.target === eventsLightbox) closeEventsLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !eventsLightbox.hidden) closeEventsLightbox();
  });
}

// Resolves the language to render in: the "?lang=" URL param (the real
// hand-off from index.html, a separate page/document); falling back to a
// shared `state.lang` if one exists in this scope (only true when events.js
// is concatenated alongside script.js into one page, as the trial bundle
// does — harmless no-op on the real, separate events.html); English otherwise.
function resolveEventsLang() {
  const requestedLang = new URLSearchParams(window.location.search).get("lang");
  if (Object.prototype.hasOwnProperty.call(EVENTS_TRANSLATIONS, requestedLang)) return requestedLang;
  if (typeof state !== "undefined" && state.lang) return state.lang;
  return "en";
}

// Renders the whole page for the current language. Callable more than
// once — the trial bundle's merged single-page app calls this again each
// time the "events" screen is shown, so a language switched after that
// screen was first built still comes through.
function renderEventsPage() {
  const lang = resolveEventsLang();
  document.documentElement.lang = lang;
  const t = EVENTS_TRANSLATIONS[lang];

  // Guarded (not an unconditional assignment): in the standalone events.html
  // this only ever matches this page's own three data-i18n elements, but in
  // the merged single-page trial bundle it would also match every data-i18n
  // element from script.js's/menu.js's screens — t[key] correctly returns
  // undefined for those, so skip rather than blank them.
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const val = t[el.dataset.i18n];
    if (val !== undefined) el.textContent = val;
  });

  // events-logo-link only exists on the real, standalone events.html — the
  // trial bundle's merged single-page app reuses the shared header's
  // logo-link (a showScreen("landing") call) for every screen instead.
  ["events-back-link", "events-apply-link", "events-logo-link"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = `index.html?lang=${lang}`;
  });

  const dateFormatter = new Intl.DateTimeFormat(t.locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

  // Shared by both the upcoming and past-events lists below. The upcoming
  // event renders "featured" — full width, auto height, no cropping — so
  // the whole poster is visible without needing to tap into the lightbox;
  // past events render as small, cropped squares in a compact recap grid —
  // tapping one still opens the same lightbox to see the full poster.
  // `withTicketBtn` (upcoming events only) adds a ticket/RSVP button
  // straight into the application flow — see category.html/categories.js
  // for the identical button, reused here via the same CSS classes.
  function buildEventCard(event, { featured = false, withTicketBtn = false } = {}) {
    const li = document.createElement("li");
    li.className = featured ? "event-card featured" : "event-card";
    li.dataset.category = event.category;

    // Only on featured (upcoming) cards — the small, fixed-aspect-ratio
    // past-event squares are already tight on space for title+date+image;
    // adding a 5th competing element there squeezed the thumbnail image
    // down to a sliver (the image's flex:1 shares the remaining space with
    // every sibling — see .event-card-img in styles.css).
    if (featured && event.category && CATEGORY_CONFIG[event.category]) {
      const catTag = document.createElement("span");
      catTag.className = "event-category-tag";
      catTag.dataset.category = event.category;
      catTag.textContent = CATEGORY_CONFIG[event.category].label;
      li.appendChild(catTag);
    }

    if (event.tag) {
      const tag = document.createElement("span");
      tag.className = "event-tag";
      tag.textContent = event.tag;
      li.appendChild(tag);
    }

    if (event.image) {
      const img = document.createElement("img");
      img.className = "event-card-img";
      img.src = event.image;
      img.alt = event.title || "";
      if (!featured && event.imagePosition) img.style.objectPosition = event.imagePosition;
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", "View full-size image");
      const expand = () => openEventsLightbox(event.image, event.title || "");
      img.addEventListener("click", expand);
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          expand();
        }
      });
      li.appendChild(img);
    }

    if (event.title) {
      const titleEl = document.createElement("p");
      titleEl.className = "event-card-title";
      titleEl.textContent = event.title;
      li.appendChild(titleEl);
    }

    const dateEl = document.createElement("p");
    dateEl.className = "event-card-date";
    // Date-only parse (no time) is treated as UTC midnight by JS — read the
    // Y/M/D back out in UTC too, so the formatted day-of-week never shifts.
    const [y, m, d] = event.date.split("-").map(Number);
    const dateText = event.dateLabel || dateFormatter.format(new Date(Date.UTC(y, m - 1, d)));
    dateEl.textContent = dateText + (event.time ? ` · ${event.time}` : "");
    li.appendChild(dateEl);

    if (withTicketBtn) {
      const ticketBtn = document.createElement("a");
      ticketBtn.className = "event-card-ticket-btn";
      ticketBtn.href = `index.html?event=${event.date}&lang=${lang}`;
      ticketBtn.textContent = event.free ? t.freeBtn : t.ticketBtn;
      li.appendChild(ticketBtn);
    }

    return li;
  }

  // Filter chips — All, Move/Work/Eat/Play/Celebrate, Free. Rebuilt on every
  // render (language switch included) since "All"/"Free" are translated;
  // category labels are English-only, same as everywhere else (see
  // categories-data.js).
  if (eventsFilterRowEl) {
    eventsFilterRowEl.innerHTML = "";
    const filters = [{ id: "all", label: t.filterAll }, ...CATEGORY_ORDER.map((id) => ({ id, label: CATEGORY_CONFIG[id].label })), { id: "free", label: t.filterFree }];
    filters.forEach(({ id, label }) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "category-filter-chip" + (activeEventsFilter === id ? " is-active" : "");
      chip.dataset.filter = id;
      if (Object.prototype.hasOwnProperty.call(CATEGORY_CONFIG, id)) chip.dataset.category = id;
      chip.textContent = label;
      chip.addEventListener("click", () => {
        activeEventsFilter = id;
        renderEventsPage();
      });
      eventsFilterRowEl.appendChild(chip);
    });
  }

  const filteredEvents = EVENTS_CONFIG.events.filter((event) => {
    if (activeEventsFilter === "all") return true;
    if (activeEventsFilter === "free") return !!event.free;
    return event.category === activeEventsFilter;
  });

  eventsListEl.innerHTML = "";
  if (eventsNoResultsEl) eventsNoResultsEl.hidden = filteredEvents.length > 0;
  if (filteredEvents.length > 0) {
    const list = document.createElement("ul");
    list.className = "events-cards featured";
    filteredEvents.forEach((event) => {
      list.appendChild(buildEventCard(event, { featured: true, withTicketBtn: true }));
    });
    eventsListEl.appendChild(list);
  }

  if (pastEventsListEl) {
    pastEventsListEl.innerHTML = "";
    const pastEvents = EVENTS_CONFIG.pastEvents || [];
    pastEventsHeadingEl.hidden = pastEvents.length === 0;
    if (pastEvents.length > 0) {
      const pastList = document.createElement("ul");
      pastList.className = "events-cards";
      pastEvents.forEach((event) => {
        pastList.appendChild(buildEventCard(event, { featured: false }));
      });
      pastEventsListEl.appendChild(pastList);
    }
  }
}

renderEventsPage();
