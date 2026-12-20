// category.html — one shared template for all five categories
// (CATEGORY_CONFIG in categories-data.js), parameterized by "?cat=".
// Shows that category's tagline/description/quote/photo placeholders, then
// every upcoming event in EVENTS_CONFIG.events whose `category` matches,
// each with a ticket button straight into the application flow.

const CATEGORY_PAGE_TRANSLATIONS = {
  en: {
    back: "← Back",
    eventsHeading: "Upcoming",
    noEvents: "Nothing on the calendar in this category yet — check back soon.",
    applyLink: "Ready to apply? Join Common Ground →",
    ticketBtn: "Get tickets →",
    freeBtn: "Free RSVP →",
    "persistentCta.groundsPass": "Want it all? Get the Grounds Pass →",
    "persistentCta.freeEvent": "New here? Start with a free event →",
    locale: "en-GB",
  },
  pt: {
    back: "← Voltar",
    eventsHeading: "Próximos",
    noEvents: "Ainda não há nada marcado nessa categoria — volte em breve.",
    applyLink: "Pronto(a) para se inscrever? Junte-se à Common Ground →",
    ticketBtn: "Garanta seu ingresso →",
    freeBtn: "Inscrição gratuita →",
    "persistentCta.groundsPass": "Quer tudo? Garanta o Grounds Pass →",
    "persistentCta.freeEvent": "Novo(a) por aqui? Comece com um evento gratuito →",
    locale: "pt-BR",
  },
  es: {
    back: "← Atrás",
    eventsHeading: "Próximos",
    noEvents: "Todavía no hay nada programado en esta categoría — vuelve pronto.",
    applyLink: "¿Listo/a para solicitar? Únete a Common Ground →",
    ticketBtn: "Consigue tu entrada →",
    freeBtn: "Inscripción gratuita →",
    "persistentCta.groundsPass": "¿Lo quieres todo? Consigue el Grounds Pass →",
    "persistentCta.freeEvent": "¿Nuevo/a por aquí? Empieza con un evento gratis →",
    locale: "es-ES",
  },
};

// Same "?lang=" hand-off as menu.html/events.html — see resolveMenuLang()/
// resolveEventsLang() in menu.js/events.js for the identical pattern.
function resolveCategoryLang() {
  const requestedLang = new URLSearchParams(window.location.search).get("lang");
  if (Object.prototype.hasOwnProperty.call(CATEGORY_PAGE_TRANSLATIONS, requestedLang)) return requestedLang;
  if (typeof state !== "undefined" && state.lang) return state.lang;
  return "en";
}

function renderCategoryPage() {
  const lang = resolveCategoryLang();
  document.documentElement.lang = lang;
  const t = CATEGORY_PAGE_TRANSLATIONS[lang];

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const val = t[el.dataset.i18n];
    if (val !== undefined) el.textContent = val;
  });

  ["category-back-link", "category-apply-link", "category-logo-link"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = `index.html?lang=${lang}`;
  });
  document.querySelectorAll("[data-events-link-free]").forEach((a) => {
    a.href = `events.html?filter=free&lang=${lang}`;
  });

  const requestedCat = new URLSearchParams(window.location.search).get("cat");
  const catId = Object.prototype.hasOwnProperty.call(CATEGORY_CONFIG, requestedCat) ? requestedCat : CATEGORY_ORDER[0];
  const category = CATEGORY_CONFIG[catId];

  document.title = `${category.label} — Common Ground`;

  // Header: icon + label, both tinted/driven by this category's color via
  // data-category (see [data-category] in styles.css).
  const headerEl = document.getElementById("category-header");
  headerEl.innerHTML = "";
  headerEl.dataset.category = catId;
  const iconEl = document.createElement("span");
  iconEl.className = "category-header-icon";
  iconEl.dataset.category = catId;
  iconEl.textContent = category.icon;
  iconEl.setAttribute("aria-hidden", "true");
  const labelEl = document.createElement("h1");
  labelEl.className = "category-header-label";
  labelEl.textContent = category.label;
  headerEl.append(iconEl, labelEl);

  document.getElementById("category-tagline").textContent = category.tagline;
  document.getElementById("category-description").textContent = category.description;

  // Photo placeholders — two tinted blocks with this category's icon,
  // swappable for real photos later (see categories-data.js's `image` field).
  const photosEl = document.getElementById("category-photos");
  photosEl.innerHTML = "";
  for (let i = 0; i < 2; i++) {
    const slot = document.createElement("div");
    slot.className = "category-photo-placeholder";
    slot.dataset.category = catId;
    if (category.image) {
      const img = document.createElement("img");
      img.src = category.image;
      img.alt = "";
      slot.appendChild(img);
    } else {
      slot.textContent = category.icon;
      slot.setAttribute("aria-hidden", "true");
    }
    photosEl.appendChild(slot);
  }

  const quoteEl = document.getElementById("category-quote");
  quoteEl.dataset.category = catId;
  quoteEl.innerHTML = "";
  const quoteText = document.createElement("p");
  quoteText.className = "category-quote-text";
  quoteText.textContent = `"${category.quote.text}"`;
  const quoteName = document.createElement("p");
  quoteName.className = "category-quote-name";
  quoteName.textContent = category.quote.name;
  quoteEl.append(quoteText, quoteName);

  // Events in this category — same card look as events.html's featured
  // upcoming-event card, each with a ticket/RSVP button straight into the
  // application flow (index.html?event=<date>, see script.js's event
  // deep-link, which also branches to the free-RSVP path for event.free).
  const listEl = document.getElementById("category-events-list");
  const noEventsEl = document.getElementById("category-no-events");
  listEl.innerHTML = "";
  const dateFormatter = new Intl.DateTimeFormat(t.locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const events = EVENTS_CONFIG.events.filter((event) => event.category === catId);
  noEventsEl.hidden = events.length > 0;

  if (events.length > 0) {
    const ul = document.createElement("ul");
    ul.className = "events-cards featured";

    events.forEach((event) => {
      const li = document.createElement("li");
      li.className = "event-card featured";
      li.dataset.category = catId;

      const tag = document.createElement("span");
      tag.className = "event-category-tag";
      tag.dataset.category = catId;
      tag.textContent = category.label;
      li.appendChild(tag);
      if (event.tag) {
        const extraTag = document.createElement("span");
        extraTag.className = "event-tag";
        extraTag.textContent = event.tag;
        li.appendChild(extraTag);
      }

      if (event.image) {
        const img = document.createElement("img");
        img.className = "event-card-img";
        img.src = event.image;
        img.alt = event.title || "";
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
      const [y, m, d] = event.date.split("-").map(Number);
      const dateText = event.dateLabel || dateFormatter.format(new Date(Date.UTC(y, m - 1, d)));
      dateEl.textContent = dateText + (event.time ? ` · ${event.time}` : "");
      li.appendChild(dateEl);

      const ticketBtn = document.createElement("a");
      ticketBtn.className = "event-card-ticket-btn";
      ticketBtn.href = `index.html?event=${event.date}&lang=${lang}`;
      ticketBtn.textContent = event.free ? t.freeBtn : t.ticketBtn;
      li.appendChild(ticketBtn);

      ul.appendChild(li);
    });

    listEl.appendChild(ul);
  }
}

renderCategoryPage();
