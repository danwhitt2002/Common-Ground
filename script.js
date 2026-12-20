// ---------------------------------------------------------------------------
// CONFIG — everything you need to customize lives here.
// ---------------------------------------------------------------------------
const CONFIG = {
  // Single Event Pass — one specific date, picked on the select-event screen.
  // R$40 (was R$35) — matches the per-day price of events sold through the
  // day-select screen (see events-data.js's dayOptions), so there's one
  // consistent single-event price across the board. Update this (and
  // regenerate assets/pix-qr.png + assets/wise-qr.png, and
  // CONFIG.gbpAmount.single) whenever the price changes, since those QR
  // images each encode a fixed amount.
  price: "R$40",

  // Flash sale — drops the Single Event Pass to R$80 (from the R$100 above)
  // until the cutoff below, then automatically reverts with no manual
  // cleanup needed (purely a client-side Date comparison — see
  // isFlashSaleActive()). To end a sale early, just delete this block or
  // set endsAt to a time in the past; to run a new one, set a fresh endsAt.
  // Needs its own Pix/Wise QR pair encoding R$80 (see
  // assets/pix-qr-flash-sale.png / wise-qr-flash-sale.png), same pattern as
  // the discount-code QR pair below — regenerate those if the sale price
  // ever changes.
  flashSale: {
    price: "R$80",
    gbp: 12,
    // Extended 12h from the original 8am cutoff — now Sunday 25 Oct 2026,
    // 8pm America/Sao_Paulo. Brazil has had no DST since 2019, so that's a
    // fixed UTC-3 offset — 8pm BRT = 23:00 UTC.
    endsAt: "2026-10-25T23:00:00Z",
  },

  // Discount codes for the Single Event Pass — entered at checkout on the
  // payment screen. Add a code to switch the field on and make it live;
  // an empty object hides the field. Codes are matched case-insensitively.
  // This is honor-based (no backend to enforce single-use per person, and
  // no way to auto-cap redemptions) — the applied code is appended to the
  // WhatsApp payment-proof message (see whatsappDiscountSuffix below), so
  // you can search your WhatsApp chat for the code text to count how many
  // times it's actually been redeemed. Each code needs its own Pix/Wise QR
  // pair encoding that exact amount (see assets/pix-qr-discount.png /
  // wise-qr-discount.png) — regenerate those if you bring a code back
  // with a different price.
  //
  // BRINGAFRIEND15 is the only live discount code — the "Bring a Friend"
  // promo featured on the landing page: 15% off a Single Event Pass (R$34,
  // from the current R$40) when a pair buys tickets together. The price/gbp
  // here are the actual discounted amount, computed by hand from
  // CONFIG.price — there's no live percentage math, so recompute and update
  // both (and regenerate assets/pix-qr-discount.png + wise-qr-discount.png)
  // whenever CONFIG.price changes. Any dayOptions event (see events-data.js)
  // applies this same code at that option's own discountPrice/discountGbp
  // instead, if the option declares one — not this flat price/gbp.
  discountCodes: {
    BRINGAFRIEND15: { price: "R$34", gbp: 5 },
  },

  // Grounds Pass — the monthly membership. Access to every event for a
  // month, plus Inner Circle, the invite-only premium WhatsApp group (day-to-day
  // meetups: run club, beach days, co-working, etc. — see
  // TRANSLATIONS.<lang>.approved.plans.monthly.sub). Called "monthly"
  // internally throughout the code (state.plan, element ids, CONFIG field
  // names) since that's what it technically is, but every user-facing
  // string calls it "Grounds Pass" — the flagship, branded tier, distinct
  // from the plain one-off Single Event Pass. Not tied to a specific date,
  // so it skips the select-event screen via its own link. There's no
  // recurring billing here (no backend for that) — like Founding Member
  // spots, renewals are tracked by hand: note when someone's month is up
  // and follow up for the next payment.
  // R$100 (was R$180) — regenerate assets/pix-qr-monthly.png +
  // assets/wise-qr-monthly.png (and update CONFIG.gbpAmount.monthly) if
  // this ever changes again, same as the other plans.
  monthlyMembershipPrice: "R$100",

  // Founding Member — a one-time, lifetime pass. Deliberately limited
  // (see foundingMemberSpotsTotal/Remaining below) to keep it exclusive.
  foundingMemberPrice: "R$699",

  // How many Founding Member spots exist in total, and how many are still
  // available — shown on the payment screen ("X of Y spots left"). There's
  // no backend here, so update foundingMemberSpotsRemaining by hand each
  // time one sells. The actual member number (e.g. "You're Founding Member
  // 4/20!") is something you tell them yourself when you confirm their
  // payment on WhatsApp — the site can't assign that live.
  foundingMemberSpotsTotal: 20,
  foundingMemberSpotsRemaining: 18,

  // Your Pix key (shown as text, and encoded into assets/pix-qr.png,
  // assets/pix-qr-monthly.png, and assets/pix-qr-founding.png). If you ever
  // change the key or any price, regenerate the matching QR image(s).
  pixKey: "04409638777",

  // PayPal and Wise — a second/third way to pay for applicants without Pix
  // (mainly international visitors). Both are priced in GBP rather than
  // Reais, since that's the currency your PayPal/Wise accounts actually
  // settle in — pricing directly in GBP avoids paying for two currency
  // conversions (payer's currency -> BRL -> GBP) instead of one.
  //
  // paypalLink is a PayPal.me link — PayPal.me supports the amount right
  // in the URL (paypalLink + "/12GBP"), so each plan gets its own exact
  // link built automatically, no per-amount QR needed.
  paypalLink: "https://www.paypal.me/commongroundbr",

  // wiseLink is a personal Wise "pay me" link. The ?amount=X&currency=YYY
  // pre-fill (Wise's documented format for its *business* pay links) is
  // confirmed working here too — the Wise app itself showed the right
  // amount pre-filled when this exact link+params combo was tested.
  wiseLink: "https://wise.com/pay/me/danielthomasw81",

  // Shown as copyable fallback text under the Wise QR, same role as
  // CONFIG.pixKey under the Pix QR — for anyone who can't scan.
  wiseTag: "@danielthomasw81",

  // GBP amount for each plan, shown on the PayPal button/Wise QR and built
  // into their links. Independent from the Reais prices above — update
  // both if you ever reprice.
  gbpAmount: { single: 6, monthly: 15, founding: 100 },

  // WhatsApp number applicants send payment proof to, digits only with
  // country code, no "+", spaces, or leading 0 (e.g. UK 07830 067043 -> 447830067043).
  whatsappNumber: "447830067043",

  // The STANDARD/general WhatsApp community group's invite link — this one
  // is public, shown directly on the landing page as a tappable link
  // (landing.communityLink), open to anyone, no payment needed. Distinct
  // from Inner Circle, the PREMIUM group (events + day-to-day meetups), which
  // stays invite-only — you still hand that invite out manually to Grounds
  // Pass/Founding Member holders after confirming payment, same as before.
  standardGroupLink: "https://chat.whatsapp.com/F0Cfm69AAL6JVQpoud0Ok0?s=cl&p=i&mlu=4&ilr=4",

  // Shown at the bottom of the "approved" screen. Update to your real handle.
  instagramHandle: "@dansdigitaldiaries",

  // Where application answers get saved. Point this at a Formspree endpoint
  // (https://formspree.io — free tier, no backend needed) or any endpoint that
  // accepts a JSON POST. Leave blank to disable remote saving (answers still
  // get kept in the browser's localStorage as a local-only backup).
  //   Example: "https://formspree.io/f/abcdEFGH"
  formEndpoint: "https://formspree.io/f/mbgjrjnp",

  // Each question is type "choice" (single-select, needs an `options` array,
  // tapping one auto-advances), "multi" (multi-select — same `options`
  // array, but tap any number then hit Continue; set `hint` to show a small
  // note like "Choose one or more" under the question), or "text"/"textarea"
  // (a free-response field — "text" is a single short line, "textarea" is a
  // longer answer). `text`/`hint`/`placeholder`/`writeInPlaceholder` are each
  // { en, pt, es } — same for every string inside an `options` entry. A
  // "choice" question can set `writeIn` to the `en` value of one option (e.g.
  // "Something else") — selecting it opens a text box instead of submitting
  // right away, so you get a real answer instead of a vague catch-all. An
  // optional `key` surfaces that answer as its own field in the saved
  // application (in addition to the full `answers` list).
  questions: [
    {
      text: {
        en: "What is your full name?",
        pt: "Qual é o seu nome completo?",
        es: "¿Cuál es tu nombre completo?",
      },
      type: "text",
      key: "name",
      placeholder: {
        en: "Your full name",
        pt: "Seu nome completo",
        es: "Tu nombre completo",
      },
    },
    {
      text: {
        en: "What's your age?",
        pt: "Qual é a sua idade?",
        es: "¿Cuál es tu edad?",
      },
      type: "choice",
      key: "age",
      options: [
        { en: "18–22", pt: "18–22", es: "18–22" },
        { en: "23–27", pt: "23–27", es: "23–27" },
        { en: "28–34", pt: "28–34", es: "28–34" },
        { en: "35–39", pt: "35–39", es: "35–39" },
        { en: "40+", pt: "40+", es: "40+" },
      ],
    },
    {
      text: {
        en: "What brings you to Rio?",
        pt: "O que te trouxe ao Rio?",
        es: "¿Qué te trajo a Río?",
      },
      type: "choice",
      key: "reason",
      // Selecting this exact option opens a text box asking them to specify —
      // see `writeIn`/`openWriteIn()` below. Matched against an option's `en`
      // value, so it works no matter which language is on screen.
      writeIn: "✨ Something else",
      writeInPlaceholder: {
        en: "Tell us what brought you here",
        pt: "Conte-nos o que te trouxe aqui",
        es: "Cuéntanos qué te trajo aquí",
      },
      options: [
        { en: "🏖️ I'm from Rio (Carioca)", pt: "🏖️ Sou do Rio (Carioca)", es: "🏖️ Soy de Río (Carioca)" },
        { en: "💼 I moved here for work/digital nomad", pt: "💼 Me mudei para cá a trabalho/nômade digital", es: "💼 Me mudé aquí por trabajo/nómada digital" },
        { en: "❤️ I moved here for a partner", pt: "❤️ Me mudei para cá por causa de um(a) parceiro(a)", es: "❤️ Me mudé aquí por una pareja" },
        { en: "🎒 I'm travelling / backpacking", pt: "🎒 Estou viajando / mochilão", es: "🎒 Estoy viajando / de mochilero" },
        { en: "🎓 I'm studying here", pt: "🎓 Estou estudando aqui", es: "🎓 Estoy estudiando aquí" },
        { en: "✨ Something else", pt: "✨ Outro motivo", es: "✨ Otro motivo" },
      ],
    },
    {
      text: {
        en: "Why do you want to join Common Ground?",
        pt: "Por que você quer participar da Common Ground?",
        es: "¿Por qué quieres unirte a Common Ground?",
      },
      type: "multi",
      key: "motivation",
      hint: {
        en: "Choose one or more",
        pt: "Escolha uma ou mais opções",
        es: "Elige una o más opciones",
      },
      options: [
        { en: "☕ Discover cool new places/cafes in Rio", pt: "☕ Descobrir lugares e cafés legais no Rio", es: "☕ Descubrir lugares y cafés geniales en Río" },
        { en: "🤝 Meet new people", pt: "🤝 Conhecer pessoas novas", es: "🤝 Conocer gente nueva" },
        { en: "🌍 Build a more international social circle", pt: "🌍 Construir um círculo social mais internacional", es: "🌍 Construir un círculo social más internacional" },
        { en: "💪 Put myself out of my comfort zone", pt: "💪 Sair da minha zona de conforto", es: "💪 Salir de mi zona de confort" },
        { en: "🌱 Try new things", pt: "🌱 Experimentar coisas novas", es: "🌱 Probar cosas nuevas" },
      ],
    },
    {
      text: {
        en: "Who are you hoping to meet through Common Ground?",
        pt: "Quem você espera conhecer na Common Ground?",
        es: "¿A quién esperas conocer en Common Ground?",
      },
      type: "multi",
      key: "lookingFor",
      hint: {
        en: "Choose one or more",
        pt: "Escolha uma ou mais opções",
        es: "Elige una o más opciones",
      },
      options: [
        { en: "🏖️ Cariocas/locals", pt: "🏖️ Cariocas/locais", es: "🏖️ Cariocas/locales" },
        { en: "💻 Digital nomads", pt: "💻 Nômades digitais", es: "💻 Nómadas digitales" },
        { en: "💕 Romantic connections", pt: "💕 Conexões românticas", es: "💕 Conexiones románticas" },
        { en: "🎒 Backpackers", pt: "🎒 Mochileiros", es: "🎒 Mochileros" },
        { en: "💡 Founders/entrepreneurs", pt: "💡 Fundadores/empreendedores", es: "💡 Fundadores/emprendedores" },
        { en: "🤗 I'm open to meeting anyone", pt: "🤗 Estou aberto(a) a conhecer qualquer pessoa", es: "🤗 Estoy abierto/a a conocer a cualquier persona" },
      ],
    },
    {
      text: {
        en: "Tell us about yourself",
        pt: "Conte-nos sobre você",
        es: "Cuéntanos sobre ti",
      },
      type: "textarea",
      key: "aboutYou",
      placeholder: {
        en: "Describe yourself in a few sentences.",
        pt: "Descreva-se em algumas frases.",
        es: "Descríbete en algunas frases.",
      },
    },
  ],
};

// ---------------------------------------------------------------------------
// Translations — every other on-screen string, keyed by dot-path and looked
// up with t("some.key"). Templated strings use {price}/{handle}/{current}/
// {total} placeholders, substituted with a plain .replace() where used.
// ---------------------------------------------------------------------------
const TRANSLATIONS = {
  en: {
    membershipBanner: {
      eyebrow: "Starting Early 2027",
      title: "Join the Monthly Membership Waitlist →",
      desc: "All-inclusive events, early access, exclusive discounts & more.",
    },
    persistentCta: {
      groundsPass: "Want it all? Get the Grounds Pass →",
      freeEvent: "New here? Start with a free event →",
    },
    landing: {
      eyebrow: "Rio de Janeiro · Applications Open Now",
      headline: "Make friends in Rio.",
      headlineSub: "Five ways in — pick what you're into, and we'll introduce you to your people.",
      bio: "A social club in Rio curated for locals and nomads alike to connect and meet IRL.\n\nIn a world where everything is online, people are craving community and real human connection. That's why we created Common Ground.",
      lede: "Find your Common Ground — apply now.",
      buyTicket: "Get Your Ticket →",
      apply: "Apply for the\nGrounds Pass →",
      finePrint: "Takes about a minute.",
      menuLink: "See what's included at select events — the drinks menu →",
      eventsLink: "See past events →",
      communityLede: "Not ready to apply yet? Join our general WhatsApp community — open to everyone, event updates and announcements.",
      communityIntro: "Introduce yourself!",
      communityLink: "Common Ground Community Groupchat →",
      referralHeading: "Bring a Friend",
      referralBody: "Buy 2 tickets together and use code BRINGAFRIEND15 at checkout for 15% off — R$34 each.",
    },
    question: {
      back: "← Back",
      continue: "Continue",
      countTemplate: "Question {current} of {total}",
      textError: "Please answer to continue.",
      multiError: "Please choose at least one option.",
      writeInError: "Please tell us a bit more.",
      writeInDefaultPlaceholder: "Tell us more...",
    },
    contact: {
      eyebrow: "Final Step",
      heading: "Just a few details to lock in your ticket.",
      fullNameLabel: "Full name",
      fullNamePlaceholder: "Your full name",
      whatsappLabel: "WhatsApp number",
      whatsappPlaceholder: "+55 21 91234-5678",
      instagramLabel: "Instagram handle",
      instagramPlaceholder: "@yourname",
      hearAboutLabel: "How did you hear about this event?",
      hearAboutPlaceholder: "Select an option",
      hearAboutOptions: {
        whatsapp: "Common Ground Whatsapp Community",
        friend: "Through a Friend",
        instagram: "Instagram",
        frc: "FRC",
      },
      optional: "(optional)",
      submit: "Submit Application",
      error: "Please fill in your name and WhatsApp number.",
    },
    waitlist: {
      eyebrow: "Monthly Membership · Starting January 2027",
      heading: "Get early access.",
      lede: "Join the waitlist for early access when monthly memberships launch in January.",
      fullNameLabel: "Full name",
      fullNamePlaceholder: "Your full name",
      whatsappLabel: "WhatsApp number",
      whatsappPlaceholder: "+55 21 91234-5678",
      emailLabel: "Email",
      emailPlaceholder: "you@email.com",
      submit: "Join the Waitlist",
      error: "Please fill in your name, WhatsApp number, and email.",
      emailError: "Please enter a valid email address.",
      confirmedEyebrow: "You're In!",
      confirmedHeading: "You're on the list.",
      confirmedLede: "We'll reach out as soon as monthly memberships open in January — as one of our first members, you'll get early access.",
      confirmedBackBtn: "Back to Common Ground",
    },
    freeRsvp: {
      confirmedEyebrow: "You're In!",
      confirmedHeading: "See you there.",
      confirmedLede: "We'll send the details on WhatsApp beforehand.",
      confirmedBackBtn: "Back to Common Ground",
    },
    reviewing: {
      // Grounds Pass applicants went through the question flow, so
      // "application" fits; "Get Your Ticket" buyers skipped straight to
      // contact details and never applied for anything — see
      // ticketMessages below, used instead whenever state.skippedQuestions
      // is true (runReviewSequence in script.js).
      messages: [
        "Saving your answers…",
        "Setting up your application…",
        "Almost there…",
      ],
      ticketMessages: [
        "Saving your details…",
        "Setting up your ticket…",
        "Almost there…",
      ],
    },
    selectEvent: {
      back: "← Back",
      eyebrow: "Almost There",
      heading: "Select Your Event",
      lede: "Pick the date you're coming to.",
      continueOne: "Continue →",
      noneAvailable: "No events on sale right now — check back soon!",
      monthlyLink: "Or get a Grounds Pass — premium access, no dates needed →",
      foundingLink: "Or become a Founding Member — lifetime access, no dates needed →",
      selectedDatesLabel: "Your date: {dates}",
      whatsappDatesSuffix: "Date: {dates}.",
      locale: "en-GB",
    },
    daySelect: {
      back: "← Back",
      eyebrow: "Almost There",
      heading: "Which Event(s) Are You Coming To?",
      lede: "Pick a single day, or save with the weekend package.",
      continueOne: "Continue →",
    },
    approved: {
      backToSelectEvent: "← Select Your Event",
      eyebrow: "You're In!",
      heading: "Welcome to the Common Ground Social Club.",
      lede: "You're in. Choose your plan below.",
      recommendedLabel: "Recommended",
      plans: {
        single: {
          label: "Single Event Pass",
          unit: "/event",
          sub: "Try us out — this event only, plus the general WhatsApp group chat",
        },
        monthly: {
          label: "Grounds Pass",
          unit: "/month",
          sub: "Every event this month, plus Inner Circle, our invite-only WhatsApp group — run club, beach days, co-working, and discounts with our curated brand partners",
        },
        founding: {
          label: "Founding Member",
          unit: "one-time",
          sub: "One-time payment · lifetime access to every event, plus Inner Circle, our invite-only WhatsApp group",
          badge: "{remaining} of {total} spots left",
        },
      },
      paymentMethods: { pix: "Pix", paypal: "PayPal", wise: "Wise" },
      pixScanHint: "Or scan the QR code below",
      pixKeyLabel: "Pix key (CPF)",
      wiseScanHint: "Or scan the QR code below",
      wiseTagLabel: "Wise tag",
      externalPayHint: "Tap below to pay, then send your receipt on WhatsApp to lock in your spot.",
      externalPayBtn: "Pay with {method} →",
      paidViaSuffix: " (paid via {method})",
      copy: "Copy",
      copied: "Copied",
      whatsappBtn: "Send Payment Proof on WhatsApp",
      groupNote: "Grounds Pass holders get added to Common Ground: Inner Circle, our invite-only members WhatsApp. Members get first access to our events and announcements.",
      menuLink: "See the drinks menu →",
      finePrint: "Send your receipt on WhatsApp to lock in your spot. Questions? DM us on Instagram {handle}.",
      discountPlaceholder: "Discount code",
      discountApply: "Apply",
      discountApplied: "Code applied — {price}/event",
      discountInvalid: "That code isn't valid.",
      discountBadge: "Code applied: {code}",
      flashSaleBadge: "Flash Sale — ends Sunday 8pm",
      whatsappDiscountSuffix: "Discount code used: {code}.",
    },
    whatsappMessage: {
      single: "Hi! Here's my payment proof for my Common Ground Single Event Pass:",
      monthly: "Hi! Here's my payment proof for my Common Ground Grounds Pass:",
      founding: "Hi! Here's my payment proof for my Common Ground Founding Member Pass (lifetime):",
    },
  },
  pt: {
    membershipBanner: {
      eyebrow: "A partir do início de 2027",
      title: "Entre na Lista de Espera da Assinatura Mensal →",
      desc: "Eventos com tudo incluído, acesso antecipado, descontos exclusivos e mais.",
    },
    persistentCta: {
      groundsPass: "Quer tudo? Garanta o Grounds Pass →",
      freeEvent: "Novo(a) por aqui? Comece com um evento gratuito →",
    },
    landing: {
      eyebrow: "Rio de Janeiro · Inscrições Abertas",
      headline: "Faça amigos no Rio.",
      headlineSub: "Cinco jeitos de começar — escolha o que combina com você, e te apresentamos à sua turma.",
      bio: "Um clube social no Rio pensado para cariocas e nômades se conectarem e se encontrarem na vida real.\n\nNum mundo onde tudo é online, as pessoas estão em busca de comunidade e conexão humana de verdade. Foi por isso que criamos o Common Ground.",
      lede: "Find your Common Ground — inscreva-se agora.",
      buyTicket: "Garanta Seu Ingresso →",
      apply: "Inscreva-se no\nGrounds Pass →",
      finePrint: "Leva cerca de um minuto.",
      menuLink: "Veja o que está incluído em eventos selecionados — o cardápio de bebidas →",
      eventsLink: "Veja os eventos passados →",
      communityLede: "Ainda não está pronto(a) para se inscrever? Entre no nosso grupo geral do WhatsApp — aberto a todos, com novidades e avisos de eventos.",
      communityIntro: "Se apresente!",
      communityLink: "Grupo da Comunidade Common Ground →",
      referralHeading: "Traga um Amigo",
      referralBody: "Compre 2 ingressos juntos e use o código BRINGAFRIEND15 no pagamento para 15% de desconto — R$34 cada um.",
    },
    question: {
      back: "← Voltar",
      continue: "Continuar",
      countTemplate: "Pergunta {current} de {total}",
      textError: "Responda para continuar.",
      multiError: "Escolha pelo menos uma opção.",
      writeInError: "Conte-nos um pouco mais.",
      writeInDefaultPlaceholder: "Conte-nos mais...",
    },
    contact: {
      eyebrow: "Última Etapa",
      heading: "Só mais alguns detalhes para garantir seu ingresso.",
      fullNameLabel: "Nome completo",
      fullNamePlaceholder: "Seu nome completo",
      whatsappLabel: "Número de WhatsApp",
      whatsappPlaceholder: "+55 21 91234-5678",
      instagramLabel: "Instagram",
      instagramPlaceholder: "@seunome",
      hearAboutLabel: "Como você ficou sabendo desse evento?",
      hearAboutPlaceholder: "Selecione uma opção",
      hearAboutOptions: {
        whatsapp: "Comunidade do WhatsApp da Common Ground",
        friend: "Por um amigo",
        instagram: "Instagram",
        frc: "FRC",
      },
      optional: "(opcional)",
      submit: "Enviar Inscrição",
      error: "Preencha seu nome e número de WhatsApp.",
    },
    waitlist: {
      eyebrow: "Assinatura Mensal · A partir de janeiro de 2027",
      heading: "Tenha acesso antecipado.",
      lede: "Entre na lista de espera para ter acesso antecipado quando as assinaturas mensais forem lançadas em janeiro.",
      fullNameLabel: "Nome completo",
      fullNamePlaceholder: "Seu nome completo",
      whatsappLabel: "Número de WhatsApp",
      whatsappPlaceholder: "+55 21 91234-5678",
      emailLabel: "E-mail",
      emailPlaceholder: "voce@email.com",
      submit: "Entrar na Lista de Espera",
      error: "Preencha seu nome, número de WhatsApp e e-mail.",
      emailError: "Insira um e-mail válido.",
      confirmedEyebrow: "Você Entrou!",
      confirmedHeading: "Você está na lista.",
      confirmedLede: "Entraremos em contato assim que as assinaturas mensais abrirem em janeiro — como um dos primeiros membros, você terá acesso antecipado.",
      confirmedBackBtn: "Voltar para a Common Ground",
    },
    freeRsvp: {
      confirmedEyebrow: "Você Entrou!",
      confirmedHeading: "Nos vemos lá.",
      confirmedLede: "Enviaremos os detalhes pelo WhatsApp antes do evento.",
      confirmedBackBtn: "Voltar para a Common Ground",
    },
    reviewing: {
      messages: [
        "Salvando suas respostas…",
        "Preparando sua inscrição…",
        "Quase lá…",
      ],
      ticketMessages: [
        "Salvando seus dados…",
        "Preparando seu ingresso…",
        "Quase lá…",
      ],
    },
    selectEvent: {
      back: "← Voltar",
      eyebrow: "Quase Lá",
      heading: "Escolha Seu Evento",
      lede: "Escolha a data em que você vai participar.",
      continueOne: "Continuar →",
      noneAvailable: "Nenhum evento à venda no momento — volte em breve!",
      monthlyLink: "Ou garanta um Grounds Pass — acesso premium, sem datas necessárias →",
      foundingLink: "Ou torne-se Membro Fundador — acesso vitalício, sem datas necessárias →",
      selectedDatesLabel: "Sua data: {dates}",
      whatsappDatesSuffix: "Data: {dates}.",
      locale: "pt-BR",
    },
    daySelect: {
      back: "← Voltar",
      eyebrow: "Quase Lá",
      heading: "A Quais Evento(s) Você Vai?",
      lede: "Escolha um dia, ou economize com o pacote do fim de semana.",
      continueOne: "Continuar →",
    },
    approved: {
      backToSelectEvent: "← Escolha Seu Evento",
      eyebrow: "Você Está Dentro!",
      heading: "Bem-vindo(a) ao Common Ground Social Club.",
      lede: "Você entrou. Escolha seu plano abaixo.",
      recommendedLabel: "Recomendado",
      plans: {
        single: {
          label: "Passe de Evento Único",
          unit: "/evento",
          sub: "Experimente — somente este evento, além do grupo geral no WhatsApp",
        },
        monthly: {
          label: "Grounds Pass",
          unit: "/mês",
          sub: "Todos os eventos do mês, além do Inner Circle, nosso grupo exclusivo por convite no WhatsApp — corrida em grupo, praia, coworking e descontos com nossas marcas parceiras",
        },
        founding: {
          label: "Membro Fundador",
          unit: "pagamento único",
          sub: "Pagamento único · acesso vitalício a todos os eventos, além do Inner Circle, nosso grupo exclusivo por convite no WhatsApp",
          badge: "{remaining} de {total} vagas restantes",
        },
      },
      paymentMethods: { pix: "Pix", paypal: "PayPal", wise: "Wise" },
      pixScanHint: "Ou escaneie o QR code abaixo",
      pixKeyLabel: "Chave Pix (CPF)",
      wiseScanHint: "Ou escaneie o QR code abaixo",
      wiseTagLabel: "Tag da Wise",
      externalPayHint: "Toque abaixo para pagar, depois envie seu comprovante no WhatsApp para garantir sua vaga.",
      externalPayBtn: "Pagar com {method} →",
      paidViaSuffix: " (pago via {method})",
      copy: "Copiar",
      copied: "Copiado",
      whatsappBtn: "Enviar Comprovante no WhatsApp",
      groupNote: "Titulares do Grounds Pass são adicionados ao Common Ground: Inner Circle, nosso WhatsApp exclusivo para membros. Membros têm acesso prioritário aos nossos eventos e avisos.",
      menuLink: "Veja o cardápio de bebidas →",
      finePrint: "Envie seu comprovante no WhatsApp para garantir sua vaga. Dúvidas? Chame no Instagram {handle}.",
      discountPlaceholder: "Código de desconto",
      discountApply: "Aplicar",
      discountApplied: "Código aplicado — {price}/evento",
      discountInvalid: "Esse código não é válido.",
      discountBadge: "Código aplicado: {code}",
      flashSaleBadge: "Promoção Relâmpago — até domingo, 20h",
      whatsappDiscountSuffix: "Código de desconto usado: {code}.",
    },
    whatsappMessage: {
      single: "Oi! Aqui está o comprovante de pagamento do meu Passe de Evento Único da Common Ground:",
      monthly: "Oi! Aqui está o comprovante de pagamento do meu Grounds Pass da Common Ground:",
      founding: "Oi! Aqui está o comprovante de pagamento do meu Passe de Membro Fundador da Common Ground (vitalício):",
    },
  },
  es: {
    membershipBanner: {
      eyebrow: "A partir de principios de 2027",
      title: "Únete a la Lista de Espera de la Membresía Mensual →",
      desc: "Eventos todo incluido, acceso anticipado, descuentos exclusivos y más.",
    },
    persistentCta: {
      groundsPass: "¿Lo quieres todo? Consigue el Grounds Pass →",
      freeEvent: "¿Nuevo/a por aquí? Empieza con un evento gratis →",
    },
    landing: {
      eyebrow: "Río de Janeiro · Inscripciones Abiertas",
      headline: "Haz amigos en Río.",
      headlineSub: "Cinco formas de empezar — elige lo que te interesa y te presentamos a tu gente.",
      bio: "Un club social en Río pensado para locales y nómadas que quieren conectar y encontrarse en la vida real.\n\nEn un mundo donde todo es online, las personas buscan comunidad y conexión humana real. Por eso creamos Common Ground.",
      lede: "Find your Common Ground — solicita ahora.",
      buyTicket: "Consigue Tu Entrada →",
      apply: "Solicita el\nGrounds Pass →",
      finePrint: "Toma cerca de un minuto.",
      menuLink: "Mira qué está incluido en eventos seleccionados — el menú de bebidas →",
      eventsLink: "Mira los eventos pasados →",
      communityLede: "¿Aún no estás listo/a para solicitar? Únete a nuestra comunidad general de WhatsApp — abierta a todos, con novedades y anuncios de eventos.",
      communityIntro: "¡Preséntate!",
      communityLink: "Grupo Comunitario de Common Ground →",
      referralHeading: "Trae a un Amigo",
      referralBody: "Compra 2 entradas juntos y usa el código BRINGAFRIEND15 al pagar para 15% de descuento — R$34 cada una.",
    },
    question: {
      back: "← Atrás",
      continue: "Continuar",
      countTemplate: "Pregunta {current} de {total}",
      textError: "Responde para continuar.",
      multiError: "Elige al menos una opción.",
      writeInError: "Cuéntanos un poco más.",
      writeInDefaultPlaceholder: "Cuéntanos más...",
    },
    contact: {
      eyebrow: "Último Paso",
      heading: "Solo unos detalles más para asegurar tu entrada.",
      fullNameLabel: "Nombre completo",
      fullNamePlaceholder: "Tu nombre completo",
      whatsappLabel: "Número de WhatsApp",
      whatsappPlaceholder: "+55 21 91234-5678",
      instagramLabel: "Instagram",
      instagramPlaceholder: "@tunombre",
      hearAboutLabel: "¿Cómo te enteraste de este evento?",
      hearAboutPlaceholder: "Selecciona una opción",
      hearAboutOptions: {
        whatsapp: "Comunidad de WhatsApp de Common Ground",
        friend: "A través de un amigo",
        instagram: "Instagram",
        frc: "FRC",
      },
      optional: "(opcional)",
      submit: "Enviar Solicitud",
      error: "Completa tu nombre y número de WhatsApp.",
    },
    waitlist: {
      eyebrow: "Membresía Mensual · A partir de enero de 2027",
      heading: "Obtén acceso anticipado.",
      lede: "Únete a la lista de espera para tener acceso anticipado cuando se lancen las membresías mensuales en enero.",
      fullNameLabel: "Nombre completo",
      fullNamePlaceholder: "Tu nombre completo",
      whatsappLabel: "Número de WhatsApp",
      whatsappPlaceholder: "+55 21 91234-5678",
      emailLabel: "Correo electrónico",
      emailPlaceholder: "tu@email.com",
      submit: "Unirme a la Lista de Espera",
      error: "Completa tu nombre, número de WhatsApp y correo electrónico.",
      emailError: "Ingresa un correo electrónico válido.",
      confirmedEyebrow: "¡Estás Dentro!",
      confirmedHeading: "Estás en la lista.",
      confirmedLede: "Te contactaremos en cuanto se abran las membresías mensuales en enero — como uno de los primeros miembros, tendrás acceso anticipado.",
      confirmedBackBtn: "Volver a Common Ground",
    },
    freeRsvp: {
      confirmedEyebrow: "¡Estás Dentro!",
      confirmedHeading: "Nos vemos ahí.",
      confirmedLede: "Te enviaremos los detalles por WhatsApp antes del evento.",
      confirmedBackBtn: "Volver a Common Ground",
    },
    reviewing: {
      messages: [
        "Guardando tus respuestas…",
        "Preparando tu solicitud…",
        "Casi listo…",
      ],
      ticketMessages: [
        "Guardando tus datos…",
        "Preparando tu entrada…",
        "Casi listo…",
      ],
    },
    selectEvent: {
      back: "← Atrás",
      eyebrow: "Casi Listo",
      heading: "Elige Tu Evento",
      lede: "Elige la fecha a la que vas a asistir.",
      continueOne: "Continuar →",
      noneAvailable: "No hay eventos a la venta en este momento — ¡vuelve pronto!",
      monthlyLink: "O consigue un Grounds Pass — acceso premium, sin fechas necesarias →",
      foundingLink: "O conviértete en Miembro Fundador — acceso de por vida, sin fechas necesarias →",
      selectedDatesLabel: "Tu fecha: {dates}",
      whatsappDatesSuffix: "Fecha: {dates}.",
      locale: "es-ES",
    },
    daySelect: {
      back: "← Atrás",
      eyebrow: "Casi Listo",
      heading: "¿A Qué Evento(s) Vienes?",
      lede: "Elige un día, o ahorra con el paquete de fin de semana.",
      continueOne: "Continuar →",
    },
    approved: {
      backToSelectEvent: "← Elige Tu Evento",
      eyebrow: "¡Ya Estás Dentro!",
      heading: "Bienvenido/a al Common Ground Social Club.",
      lede: "Ya estás dentro. Elige tu plan abajo.",
      recommendedLabel: "Recomendado",
      plans: {
        single: {
          label: "Pase de Evento Único",
          unit: "/evento",
          sub: "Pruébanos — solo este evento, además del grupo general de WhatsApp",
        },
        monthly: {
          label: "Grounds Pass",
          unit: "/mes",
          sub: "Todos los eventos de este mes, además del Inner Circle, nuestro grupo exclusivo por invitación de WhatsApp — running club, playa, coworking y descuentos con nuestras marcas asociadas",
        },
        founding: {
          label: "Miembro Fundador",
          unit: "pago único",
          sub: "Pago único · acceso de por vida a todos los eventos, además del Inner Circle, nuestro grupo exclusivo por invitación de WhatsApp",
          badge: "{remaining} de {total} cupos restantes",
        },
      },
      paymentMethods: { pix: "Pix", paypal: "PayPal", wise: "Wise" },
      pixScanHint: "O escanea el código QR abajo",
      pixKeyLabel: "Clave Pix (CPF)",
      wiseScanHint: "O escanea el código QR abajo",
      wiseTagLabel: "Etiqueta de Wise",
      externalPayHint: "Toca abajo para pagar, luego envía tu comprobante por WhatsApp para asegurar tu lugar.",
      externalPayBtn: "Pagar con {method} →",
      paidViaSuffix: " (pagado vía {method})",
      copy: "Copiar",
      copied: "Copiado",
      whatsappBtn: "Enviar Comprobante por WhatsApp",
      groupNote: "Los titulares del Grounds Pass son añadidos a Common Ground: Inner Circle, nuestro WhatsApp exclusivo para miembros. Los miembros tienen acceso prioritario a nuestros eventos y anuncios.",
      menuLink: "Mira el menú de bebidas →",
      finePrint: "Envía tu comprobante por WhatsApp para asegurar tu lugar. ¿Dudas? Escríbenos por Instagram {handle}.",
      discountPlaceholder: "Código de descuento",
      discountApply: "Aplicar",
      discountApplied: "Código aplicado — {price}/evento",
      discountInvalid: "Ese código no es válido.",
      discountBadge: "Código aplicado: {code}",
      flashSaleBadge: "Oferta Flash — hasta el domingo, 8pm",
      whatsappDiscountSuffix: "Código de descuento usado: {code}.",
    },
    whatsappMessage: {
      single: "¡Hola! Aquí está mi comprobante de pago de mi Pase de Evento Único de Common Ground:",
      monthly: "¡Hola! Aquí está mi comprobante de pago de mi Grounds Pass de Common Ground:",
      founding: "¡Hola! Aquí está mi comprobante de pago de mi Pase de Miembro Fundador de Common Ground (de por vida):",
    },
  },
};

function t(key) {
  const dict = TRANSLATIONS[state.lang] || TRANSLATIONS.en;
  return key.split(".").reduce((obj, k) => (obj ? obj[k] : undefined), dict);
}

// ---------------------------------------------------------------------------
// State machine
// ---------------------------------------------------------------------------
const state = {
  screen: "landing", // landing | question | contact | reviewing | select-event | approved
  lang: "en", // "en" | "pt" | "es" — switched via the flag buttons on landing
  plan: "monthly", // "single" | "monthly" | "founding" — defaults to Grounds Pass ("monthly"), the main product, for anyone landing straight on the payment screen via the #approved shortcut; overridden to "single" the moment someone actually picks a date on the select-event step
  paymentMethod: "pix", // "pix" | "paypal" | "wise" — chosen on the approved/payment screen
  questionIndex: 0,
  answers: [], // { question, answer, answerEn?, writeInText? }
  skippedQuestions: false, // true when "Get Your Ticket" was used — skips straight to the contact screen, bypassing the question flow entirely (Single Event Pass only; keeps the contact screen's back button from trying to render a question that was never shown)
  contact: {},
  selectedEvents: [], // holds a single "YYYY-MM-DD" date picked on the select-event screen (Single Event plan only)
  dayOption: null, // the `id` of the chosen entry in the selected event's `dayOptions` (see events-data.js), once picked on the day-select screen — null for events without dayOptions, or before a choice is made
  appliedDiscountCode: null, // the matched key from CONFIG.discountCodes (e.g. "COMMONGROUND30") once successfully applied on the payment screen, else null
};

const screens = {};
document.querySelectorAll(".screen").forEach((el) => {
  screens[el.dataset.screen] = el;
});

function showScreen(name) {
  state.screen = name;
  Object.values(screens).forEach((el) => el.classList.remove("is-active"));
  screens[name].classList.add("is-active");
  window.scrollTo({ top: 0, behavior: "smooth" });

  // No-op on the real site (there's no "menu"/"events" screen here — those
  // links are real page navigations to menu.html/events.html). Only fires
  // in the trial bundle, where menu.js/events.js are merged into this same
  // page as screens, so a language switched after a screen was first built
  // still comes through.
  if (name === "menu" && typeof renderMenuPage === "function") {
    renderMenuPage();
  }
  if (name === "events" && typeof renderEventsPage === "function") {
    renderEventsPage();
  }
}

// The WhatsApp payment-proof button's text is language-dependent, so it's
// declared up here (instead of down in the "Payment" section) so applyLang()
// below — including its initial call — can safely reference it.
const whatsappBtn = document.getElementById("whatsapp-btn");

// ---------------------------------------------------------------------------
// Language switch — small flag buttons in the top-right corner of the
// landing screen. Picking one translates every static string on the page
// (via [data-i18n]/[data-i18n-placeholder]) without changing screens.
// ---------------------------------------------------------------------------
// No events on sale right now — buying a single-event ticket makes no sense
// without one, so hide that half of the landing CTA (Grounds Pass/Founding
// Member aren't date-tied, so they're unaffected). Was previously a side
// effect of the stats row's "Next Event" counter (now removed, see the
// category-tiles homepage restructure) — pulled out on its own so this
// guard survives without it.
function updateBuyTicketVisibility() {
  const buyTicketCol = document.getElementById("buy-ticket-col");
  if (buyTicketCol) buyTicketCol.hidden = EVENTS_CONFIG.events.length === 0;
}

function renderReferralSection() {
  document.getElementById("landing-referral-body").textContent = t("landing.referralBody");
  document.getElementById("referral-price-old").textContent = CONFIG.price;
  document.getElementById("referral-price-new").textContent = CONFIG.discountCodes.BRINGAFRIEND15.price;
}

function renderApprovedFinePrint() {
  document.getElementById("approved-fine-print").textContent = t("approved.finePrint").replace("{handle}", CONFIG.instagramHandle);
}

// Formats the dates picked on the select-event screen (e.g. "6 Sep, 13 Sep")
// in the current language's locale — null if nothing was picked there (the
// #approved direct-link shortcut skips that screen entirely).
function formatSelectedDatesForSub() {
  if (state.selectedEvents.length === 0) return null;
  const formatter = new Intl.DateTimeFormat(t("selectEvent.locale"), { day: "numeric", month: "short", timeZone: "UTC" });
  return state.selectedEvents
    .map((dateStr) => {
      const [y, m, d] = dateStr.split("-").map(Number);
      return formatter.format(new Date(Date.UTC(y, m - 1, d)));
    })
    .join(", ");
}

function renderWhatsappBtn() {
  const methodLabel = t(`approved.paymentMethods.${state.paymentMethod}`);
  const paidVia = t("approved.paidViaSuffix").replace("{method}", methodLabel);
  let message = t("whatsappMessage")[state.plan] + paidVia;
  const dayOption = getSelectedDayOption();
  const datesLabel = state.plan === "single" ? (dayOption ? dayOption.label : formatSelectedDatesForSub()) : null;
  if (datesLabel) {
    message += " " + t("selectEvent.whatsappDatesSuffix").replace("{dates}", datesLabel);
  }
  const discount = getActiveSingleDiscount();
  if (discount && discount.type === "code") {
    message += " " + t("approved.whatsappDiscountSuffix").replace("{code}", discount.code);
  }
  whatsappBtn.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// ---------------------------------------------------------------------------
// Select-event — the step between "reviewing" and payment. Applicants pick
// the one real date they're paying for (from EVENTS_CONFIG, shared with
// events.html via events-data.js) instead of buying a pass blind, always
// mapping to the Single Event Pass. Grounds Pass (the monthly membership,
// "monthly" internally) and Founding Member both skip this screen via
// their own links instead — neither is tied to a specific date: Grounds
// Pass covers every event announced during the paid month, tracked
// manually like Founding Member spots; Founding Member is a lifetime pass
// with no dates at all.
// ---------------------------------------------------------------------------
function renderSelectEventScreen() {
  const formatter = new Intl.DateTimeFormat(t("selectEvent.locale"), { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const listEl = document.getElementById("select-event-list");
  listEl.innerHTML = "";

  // Nothing on sale right now — explain that instead of showing a blank
  // list with a continue button that can never un-disable.
  if (EVENTS_CONFIG.events.length === 0) {
    const empty = document.createElement("p");
    empty.className = "lede";
    empty.textContent = t("selectEvent.noneAvailable");
    listEl.appendChild(empty);
    document.getElementById("select-event-continue").disabled = true;
    return;
  }

  const ul = document.createElement("ul");
  ul.className = "events-cards featured";

  EVENTS_CONFIG.events.forEach((event) => {
    const isSelected = state.selectedEvents[0] === event.date;

    const li = document.createElement("li");
    li.className = "event-card featured event-card-select" + (isSelected ? " is-selected" : "");
    li.setAttribute("role", "radio");
    li.setAttribute("aria-checked", String(isSelected));
    li.tabIndex = 0;

    const check = document.createElement("span");
    check.className = "event-card-check";
    check.setAttribute("aria-hidden", "true");
    check.textContent = "✓";
    li.appendChild(check);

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
      img.alt = "";
      if (event.imagePosition) img.style.objectPosition = event.imagePosition;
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
    const dateText = event.dateLabel || formatter.format(new Date(Date.UTC(y, m - 1, d)));
    dateEl.textContent = dateText + (event.time ? ` · ${event.time}` : "");
    li.appendChild(dateEl);

    const select = () => {
      state.selectedEvents = [event.date];
      // A fresh pick invalidates whatever day-option was chosen for a
      // previously-selected event (if any) — re-picked on day-select below.
      state.dayOption = null;
      renderSelectEventScreen();
    };
    li.addEventListener("click", select);
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select();
      }
    });

    ul.appendChild(li);
  });

  listEl.appendChild(ul);

  document.getElementById("select-event-continue").disabled = state.selectedEvents.length === 0;
}

// Looks up the full event object (date, title, dayOptions, etc.) for
// whichever date is currently picked on the select-event screen.
function getSelectedEventConfig() {
  return EVENTS_CONFIG.events.find((e) => e.date === state.selectedEvents[0]);
}

// The specific dayOptions entry picked on the day-select screen (see
// state.dayOption), resolved against the currently-selected event — null for
// events without dayOptions, or before a choice is made there.
function getSelectedDayOption() {
  const event = getSelectedEventConfig();
  if (!event || !event.dayOptions || !state.dayOption) return null;
  return event.dayOptions.find((o) => o.id === state.dayOption) || null;
}

// Shared by the select-event-continue click handler below and the
// index.html?event=<date> deep-link (see the bottom of this file) — picking
// an event always means the same next step, whichever way it was picked.
function proceedPastSelectEvent() {
  state.plan = "single";
  const event = getSelectedEventConfig();
  if (event && event.dayOptions) {
    renderDaySelectScreen();
    showScreen("day-select");
    return;
  }
  prefillContact();
  showScreen("contact");
}

document.getElementById("select-event-continue").addEventListener("click", () => {
  if (state.selectedEvents.length === 0) return;
  proceedPastSelectEvent();
});

// ---------------------------------------------------------------------------
// Day select — an extra step for events sold as separate days or a weekend
// package (see events-data.js's dayOptions) sharing one poster/listing. Only
// reached for events that define dayOptions (see select-event-continue
// above) — everything else skips straight from select-event to contact.
// ---------------------------------------------------------------------------
function renderDaySelectScreen() {
  const event = getSelectedEventConfig();
  const listEl = document.getElementById("day-select-list");
  listEl.innerHTML = "";
  if (!event || !event.dayOptions) return;

  const ul = document.createElement("ul");
  ul.className = "events-cards featured";

  event.dayOptions.forEach((opt) => {
    const isSelected = state.dayOption === opt.id;

    const li = document.createElement("li");
    li.className = "event-card featured event-card-select" + (isSelected ? " is-selected" : "");
    li.setAttribute("role", "radio");
    li.setAttribute("aria-checked", String(isSelected));
    li.tabIndex = 0;

    const check = document.createElement("span");
    check.className = "event-card-check";
    check.setAttribute("aria-hidden", "true");
    check.textContent = "✓";
    li.appendChild(check);

    const titleEl = document.createElement("p");
    titleEl.className = "event-card-title";
    titleEl.textContent = opt.label;
    li.appendChild(titleEl);

    const priceEl = document.createElement("p");
    priceEl.className = "event-card-date";
    const priceAmount = document.createElement("span");
    priceAmount.className = "event-card-price-amount";
    priceAmount.textContent = opt.price;
    priceEl.appendChild(priceAmount);
    if (opt.savingsLabel) priceEl.append(` · ${opt.savingsLabel}`);
    li.appendChild(priceEl);

    const select = () => {
      state.dayOption = opt.id;
      renderDaySelectScreen();
    };
    li.addEventListener("click", select);
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select();
      }
    });

    ul.appendChild(li);
  });

  listEl.appendChild(ul);

  document.getElementById("day-select-continue").disabled = !state.dayOption;
}

document.getElementById("day-select-continue").addEventListener("click", () => {
  if (!state.dayOption) return;
  prefillContact();
  showScreen("contact");
});

document.getElementById("day-select-back-btn").addEventListener("click", () => {
  renderSelectEventScreen();
  showScreen("select-event");
});

document.getElementById("select-event-monthly-link").addEventListener("click", (e) => {
  e.preventDefault();
  state.plan = "monthly";
  state.selectedEvents = [];
  state.dayOption = null;
  prefillContact();
  showScreen("contact");
});

document.getElementById("select-event-founding-link").addEventListener("click", (e) => {
  e.preventDefault();
  state.plan = "founding";
  state.selectedEvents = [];
  state.dayOption = null;
  prefillContact();
  showScreen("contact");
});

// select-event is reached only via "Get Your Ticket" (buy-ticket-btn) —
// applying for the Grounds Pass is a separate flow that never shows this
// screen (see start-btn/advanceQuestion) — so going back always means
// leaving the ticket flow entirely, back to landing.
document.getElementById("select-event-back-btn").addEventListener("click", () => {
  showScreen("landing");
});

// Lets someone recheck/change their picked date from the payment screen
// without starting the whole application over — jumps straight back to
// select-event (preserving whatever's already in state.selectedEvents).
document.getElementById("approved-back-btn").addEventListener("click", () => {
  renderSelectEventScreen();
  showScreen("select-event");
});

// ---------------------------------------------------------------------------
// Plan toggle — Single Event Pass (one date, picked on the select-event
// screen), Grounds Pass (the monthly membership — a manually-tracked month
// of access, no recurring billing), or a Founding Member lifetime pass
// (limited to CONFIG.foundingMemberSpotsTotal — see that comment for how
// spots are tracked), on the approved/payment screen. Swaps the displayed
// price, its QR code (each amount needs its own Pix QR), and the WhatsApp
// payment-proof message so it's clear which plan was paid for.
//
// Payment-method toggle — Pix, PayPal, or Wise, alongside the plan toggle.
// Pix and Wise each show a QR (scan to pay, exact amount baked in) plus a
// copyable fallback value; PayPal shows a single tappable button instead,
// since paypal.me links are meant to be tapped on the same phone rather
// than scanned (no fixed-amount QR was set up for it).
// ---------------------------------------------------------------------------
// Single Event Pass price/GBP amount is usually just CONFIG.price/
// CONFIG.gbpAmount.single — but for an event sold through the day-select
// screen (see events-data.js's dayOptions), the picked option's own
// price/gbp takes over instead, since different days (or the weekend
// package) cost different amounts.
function getSinglePrice() {
  const dayOption = getSelectedDayOption();
  return dayOption ? dayOption.price : CONFIG.price;
}
function getSingleGbp() {
  const dayOption = getSelectedDayOption();
  return dayOption ? dayOption.gbp : CONFIG.gbpAmount.single;
}

function getPlanPrice(plan) {
  if (plan === "single") return getSinglePrice();
  if (plan === "monthly") return CONFIG.monthlyMembershipPrice;
  return CONFIG.foundingMemberPrice;
}
function getPlanPriceGBP(plan) {
  if (plan === "single") return `£${getSingleGbp()}`;
  if (plan === "monthly") return `£${CONFIG.gbpAmount.monthly}`;
  return `£${CONFIG.gbpAmount.founding}`;
}
const planQrImages = {
  single: "assets/pix-qr.png",
  monthly: "assets/pix-qr-monthly.png",
  founding: "assets/pix-qr-founding.png",
};
const wiseQrImages = {
  single: "assets/wise-qr.png",
  monthly: "assets/wise-qr-monthly.png",
  founding: "assets/wise-qr-founding.png",
};

// Discount-code QR codes — swapped in for Single Event Pass only. See
// CONFIG.discountCodes.
const discountPixQr = "assets/pix-qr-discount.png";
const discountWiseQr = "assets/wise-qr-discount.png";

// Flash-sale QR codes — swapped in for Single Event Pass only, whenever no
// discount code is applied, while CONFIG.flashSale is running. See
// isFlashSaleActive().
const flashSalePixQr = "assets/pix-qr-flash-sale.png";
const flashSaleWiseQr = "assets/wise-qr-flash-sale.png";

// True from now until CONFIG.flashSale.endsAt — purely a client-side clock
// check, so the sale starts/ends on its own with no manual flip needed (just
// each visitor's local clock, which is what it's paying with anyway).
function isFlashSaleActive() {
  return !!CONFIG.flashSale && new Date() < new Date(CONFIG.flashSale.endsAt);
}

// Single Event Pass discount — either a checkout code
// (state.appliedDiscountCode) or, lacking one, the flash sale while it's
// running. A code always wins if both apply (its price need not even be
// lower — codes are a separate, deliberately-tracked promo, not something
// the flash sale should silently override). Returns null on any other plan,
// or if neither applies.
function getActiveSingleDiscount() {
  if (state.plan !== "single") return null;
  const dayOption = getSelectedDayOption();
  // A dayOptions event (see events-data.js) has its own custom per-option
  // pricing — a checkout code only applies if that option declares its own
  // discountPrice/discountGbp/discountPixQr/discountWiseQr (not every
  // option has to be discountable); the flash sale never applies here, as
  // it was set up around CONFIG.price specifically.
  if (dayOption) {
    if (state.appliedDiscountCode && CONFIG.discountCodes[state.appliedDiscountCode] && dayOption.discountPrice) {
      return { type: "code", code: state.appliedDiscountCode, price: dayOption.discountPrice, gbp: dayOption.discountGbp, pixQr: dayOption.discountPixQr, wiseQr: dayOption.discountWiseQr };
    }
    return null;
  }
  if (state.appliedDiscountCode) {
    const code = CONFIG.discountCodes[state.appliedDiscountCode];
    if (code) return { type: "code", code: state.appliedDiscountCode, price: code.price, gbp: code.gbp };
  }
  if (isFlashSaleActive()) {
    return { type: "flash", price: CONFIG.flashSale.price, gbp: CONFIG.flashSale.gbp };
  }
  return null;
}

function externalPayUrl(method, plan) {
  const discount = getActiveSingleDiscount();
  const amount = discount ? discount.gbp : (plan === "single" ? getSingleGbp() : CONFIG.gbpAmount[plan]);
  if (method === "paypal") return `${CONFIG.paypalLink}/${amount}GBP`;
  return "#";
}

function renderPlanCard() {
  document.getElementById("plan-btn-single").classList.toggle("is-active", state.plan === "single");
  document.getElementById("plan-btn-monthly").classList.toggle("is-active", state.plan === "monthly");
  document.getElementById("plan-btn-founding").classList.toggle("is-active", state.plan === "founding");

  document.getElementById("payment-btn-pix").classList.toggle("is-active", state.paymentMethod === "pix");
  document.getElementById("payment-btn-paypal").classList.toggle("is-active", state.paymentMethod === "paypal");
  document.getElementById("payment-btn-wise").classList.toggle("is-active", state.paymentMethod === "wise");

  const isPix = state.paymentMethod === "pix";
  const discount = getActiveSingleDiscount();
  document.getElementById("approved-price-label").textContent = t(`approved.plans.${state.plan}.label`);
  document.getElementById("approved-price").textContent = discount
    ? (isPix ? discount.price : `£${discount.gbp}`)
    : (isPix ? getPlanPrice(state.plan) : getPlanPriceGBP(state.plan));
  document.getElementById("approved-price-unit").textContent = t(`approved.plans.${state.plan}.unit`);

  // Show the actual date picked on the select-event screen in place of the
  // generic plan description, for Single Event Pass only — the Grounds
  // Pass and Founding Member links both skip that screen, so they never
  // carry a date, and switching plan tabs manually after picking one
  // (e.g. to Founding Member) correctly falls back to the generic copy.
  // A dayOptions event instead shows the picked option's own label (e.g.
  // "Saturday · Yoga on the Beach") — plainer than formatting its date would
  // be, and the only way to show which specific day(s) were chosen.
  const dayOption = getSelectedDayOption();
  const datesLabel = state.plan === "single" ? (dayOption ? dayOption.label : formatSelectedDatesForSub()) : null;
  document.getElementById("approved-price-sub").textContent = datesLabel
    ? (dayOption ? datesLabel : t("selectEvent.selectedDatesLabel").replace("{dates}", datesLabel))
    : t(`approved.plans.${state.plan}.sub`);

  const badge = document.getElementById("plan-badge");
  let badgeText;
  if (discount && discount.type === "code") {
    badgeText = t("approved.discountBadge").replace("{code}", discount.code);
  } else if (discount && discount.type === "flash") {
    badgeText = t("approved.flashSaleBadge");
  } else {
    badgeText = t(`approved.plans.${state.plan}.badge`);
  }
  if (badgeText) {
    badge.textContent = badgeText
      .replace("{remaining}", CONFIG.foundingMemberSpotsRemaining)
      .replace("{total}", CONFIG.foundingMemberSpotsTotal);
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }

  document.getElementById("pix-card").hidden = state.paymentMethod !== "pix";
  document.getElementById("external-pay-card").hidden = state.paymentMethod !== "paypal";
  document.getElementById("wise-card").hidden = state.paymentMethod !== "wise";
  const qrKind = discount ? discount.type : null;
  const defaultPixQr = dayOption ? dayOption.pixQr : planQrImages[state.plan];
  const defaultWiseQr = dayOption ? dayOption.wiseQr : wiseQrImages[state.plan];
  // A dayOption's own discount carries its own QR pair (discount.pixQr/
  // wiseQr, from events-data.js); the flat CONFIG.discountCodes path has
  // none set there, so it falls back to the generic discountPixQr/
  // discountWiseQr constants below, same as before.
  const codePixQr = (discount && discount.pixQr) || discountPixQr;
  const codeWiseQr = (discount && discount.wiseQr) || discountWiseQr;
  document.getElementById("pix-qr").src = qrKind === "code" ? codePixQr : qrKind === "flash" ? flashSalePixQr : defaultPixQr;
  document.getElementById("wise-qr").src = qrKind === "code" ? codeWiseQr : qrKind === "flash" ? flashSaleWiseQr : defaultWiseQr;

  if (state.paymentMethod === "paypal") {
    const methodLabel = t(`approved.paymentMethods.${state.paymentMethod}`);
    const externalBtn = document.getElementById("external-pay-btn");
    externalBtn.href = externalPayUrl(state.paymentMethod, state.plan);
    externalBtn.textContent = t("approved.externalPayBtn").replace("{method}", methodLabel);
  }

  // Discount code entry only makes sense for the Single Event Pass — the
  // Grounds Pass and Founding Member prices aren't discountable. Also
  // hidden whenever CONFIG.discountCodes is empty (no active codes right
  // now), or the picked dayOption doesn't declare its own discountPrice
  // (see getActiveSingleDiscount) — rather than showing a field that can
  // never validate anything.
  const hasActiveCodes = Object.keys(CONFIG.discountCodes).length > 0;
  const dayOptionDiscountable = !dayOption || !!dayOption.discountPrice;
  document.getElementById("discount-code-row").hidden = state.plan !== "single" || !hasActiveCodes || !dayOptionDiscountable;

  renderWhatsappBtn();
}

document.querySelectorAll(".plan-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.plan = btn.dataset.plan;
    renderPlanCard();
  });
});

document.querySelectorAll(".payment-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.paymentMethod = btn.dataset.method;
    renderPlanCard();
  });
});

// Discount code entry (Single Event Pass only — see CONFIG.discountCodes).
// Matched case-insensitively so applicants don't need to worry about how
// it was typed/pasted from WhatsApp.
const discountCodeInput = document.getElementById("discount-code-input");
const discountCodeMessage = document.getElementById("discount-code-message");

function applyDiscountCode() {
  const entered = discountCodeInput.value.trim().toUpperCase();
  if (!entered) return;
  const match = CONFIG.discountCodes[entered];
  discountCodeMessage.hidden = false;
  if (match) {
    state.appliedDiscountCode = entered;
    // Prefer the resolved discount's price (accounts for a dayOption's own
    // discountPrice, see getActiveSingleDiscount) over the code's flat
    // match.price, so the confirmation reflects what's actually being paid.
    const discount = getActiveSingleDiscount();
    discountCodeMessage.textContent = t("approved.discountApplied").replace("{price}", discount ? discount.price : match.price);
    discountCodeMessage.classList.remove("is-error");
  } else {
    state.appliedDiscountCode = null;
    discountCodeMessage.textContent = t("approved.discountInvalid");
    discountCodeMessage.classList.add("is-error");
  }
  renderPlanCard();
}

document.getElementById("discount-code-apply").addEventListener("click", applyDiscountCode);
discountCodeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    applyDiscountCode();
  }
});

// menu.html/events.html are separate pages with no shared JS state, so the
// chosen language is carried across via a "?lang=" URL param on the way
// there — and read back on the way back, so the round trip stays in sync.
function renderMenuLinks() {
  document.querySelectorAll("[data-menu-link]").forEach((a) => {
    a.href = `menu.html?lang=${state.lang}`;
  });
  document.querySelectorAll("[data-events-link]").forEach((a) => {
    a.href = `events.html?lang=${state.lang}`;
  });
  // The persistent CTA bar's "New here? Start with a free event" link (see
  // index.html/menu.html/events.html/category.html) — a separate attribute
  // from data-events-link above, so its ?filter=free survives applyLang()
  // re-running this on every language switch instead of being overwritten.
  document.querySelectorAll("[data-events-link-free]").forEach((a) => {
    a.href = `events.html?filter=free&lang=${state.lang}`;
  });
}

// ---------------------------------------------------------------------------
// Homepage category tiles — one per CATEGORY_CONFIG entry (categories-data.js),
// in CATEGORY_ORDER. Built once on load (the tiles' own text is English-only,
// same as event titles — see categories-data.js — so it never needs
// rebuilding on a language switch); only the links' "?lang=" needs updating
// per applyLang() call, handled by renderMenuLinks() above via the same
// data-events-link-free-style pattern (data-category-link here).
// ---------------------------------------------------------------------------
function renderCategoryTiles() {
  const container = document.getElementById("category-tiles");
  if (!container) return;
  container.innerHTML = "";

  CATEGORY_ORDER.forEach((id, index) => {
    const category = CATEGORY_CONFIG[id];
    const tile = document.createElement("a");
    tile.className = "category-tile" + (index === CATEGORY_ORDER.length - 1 ? " is-wide" : "");
    tile.href = `category.html?cat=${id}&lang=${state.lang}`;
    tile.dataset.category = id;
    tile.dataset.categoryLink = "";

    const media = document.createElement("div");
    media.className = "category-tile-media";
    if (category.image) {
      const img = document.createElement("img");
      img.src = category.image;
      img.alt = "";
      media.appendChild(img);
    } else {
      const icon = document.createElement("span");
      icon.className = "category-tile-icon";
      icon.textContent = category.icon;
      icon.setAttribute("aria-hidden", "true");
      media.appendChild(icon);
    }
    tile.appendChild(media);

    const body = document.createElement("div");
    body.className = "category-tile-body";
    const label = document.createElement("h3");
    label.className = "category-tile-label";
    label.textContent = category.label;
    const tagline = document.createElement("p");
    tagline.className = "category-tile-tagline";
    tagline.textContent = category.tagline;
    body.append(label, tagline);
    tile.appendChild(body);

    container.appendChild(tile);
  });
}

function applyLang(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const val = t(el.dataset.i18n);
    if (val !== undefined) el.textContent = val;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const val = t(el.dataset.i18nPlaceholder);
    if (val !== undefined) el.placeholder = val;
  });
  document.querySelectorAll(".lang-switch-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  renderCategoryTiles();
  updateBuyTicketVisibility();
  renderReferralSection();
  renderApprovedFinePrint();
  renderPlanCard();
  renderMenuLinks();
}

document.querySelectorAll(".lang-switch-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    applyLang(btn.dataset.lang);
  });
});

// Default to English, unless we're arriving back from menu.html with its
// "?lang=" param set (so following its "back" link doesn't reset to English).
const urlLang = new URLSearchParams(window.location.search).get("lang");
applyLang(["en", "pt", "es"].includes(urlLang) ? urlLang : "en");

// ---------------------------------------------------------------------------
// Landing
// ---------------------------------------------------------------------------
document.getElementById("pix-key-value").textContent = CONFIG.pixKey;
document.getElementById("wise-tag-value").textContent = CONFIG.wiseTag;
document.getElementById("plan-price-single").textContent = CONFIG.price;
document.getElementById("plan-price-monthly").textContent = CONFIG.monthlyMembershipPrice;
document.getElementById("plan-price-founding").textContent = CONFIG.foundingMemberPrice;
document.getElementById("community-link").href = CONFIG.standardGroupLink;
document.getElementById("approved-community-link").href = CONFIG.standardGroupLink;

document.getElementById("start-btn").addEventListener("click", () => {
  state.skippedQuestions = false;
  // Applying for the Grounds Pass is entirely separate from buying a
  // Single Event Pass ticket — it never touches select-event (not tied to
  // one date), so make sure neither a stale plan nor a stale picked date
  // from an earlier, abandoned ticket attempt leaks into this flow.
  state.plan = "monthly";
  state.selectedEvents = [];
  state.dayOption = null;
  state.questionIndex = 0;
  renderQuestion();
  showScreen("question");
});

// "Get Your Ticket" — a lower-friction path for Single Event Pass buyers
// only: skips the application questions entirely and goes straight to
// select-event, then contact, then payment. Anyone who wants the Grounds
// Pass or Founding Member still goes through "Apply Now" above (or can
// switch plans later from the select-event screen either way).
document.getElementById("buy-ticket-btn").addEventListener("click", () => {
  state.skippedQuestions = true;
  state.answers = [];
  state.dayOption = null;
  renderSelectEventScreen();
  showScreen("select-event");
});

// Wordmark in the header links back to the landing screen — a full page
// navigation would work too, but this avoids the reload/flash since we're
// already on this same page.
document.getElementById("logo-link").addEventListener("click", (e) => {
  e.preventDefault();
  showScreen("landing");
});

// ---------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------
const qBackBtn = document.getElementById("q-back-btn");
const progressEl = document.getElementById("progress");
const qCountEl = document.getElementById("q-count");
const questionTextEl = document.getElementById("question-text");
const qHintEl = document.getElementById("q-hint");
const optionsEl = document.getElementById("options");
const multiAnswerEl = document.getElementById("multi-answer");
const multiAnswerError = document.getElementById("multi-answer-error");
const multiAnswerContinue = document.getElementById("multi-answer-continue");
const textAnswerEl = document.getElementById("text-answer");
const textAnswerInput = document.getElementById("text-answer-input");
const textAnswerError = document.getElementById("text-answer-error");
const textAnswerContinue = document.getElementById("text-answer-continue");
const writeInEl = document.getElementById("write-in-answer");
const writeInInput = document.getElementById("write-in-input");
const writeInError = document.getElementById("write-in-error");
const writeInContinue = document.getElementById("write-in-continue");

function renderProgress() {
  progressEl.innerHTML = "";
  CONFIG.questions.forEach((_, i) => {
    const dot = document.createElement("span");
    dot.className = "dot" + (i <= state.questionIndex ? " filled" : "");
    progressEl.appendChild(dot);
  });
}

function renderQuestion() {
  const q = CONFIG.questions[state.questionIndex];
  const prev = state.answers[state.questionIndex]; // restore on back-navigation
  renderProgress();
  qCountEl.textContent = t("question.countTemplate")
    .replace("{current}", state.questionIndex + 1)
    .replace("{total}", CONFIG.questions.length);
  questionTextEl.textContent = q.text[state.lang];

  const hintText = q.hint ? q.hint[state.lang] : "";
  qHintEl.textContent = hintText;
  qHintEl.hidden = !hintText;

  writeInEl.hidden = true;
  writeInError.hidden = true;

  if (q.type === "text" || q.type === "textarea") {
    optionsEl.hidden = true;
    optionsEl.innerHTML = "";
    multiAnswerEl.hidden = true;
    textAnswerEl.hidden = false;
    textAnswerInput.value = prev ? prev.answer : "";
    textAnswerInput.placeholder = (q.placeholder && q.placeholder[state.lang]) || "";
    textAnswerInput.rows = q.type === "text" ? 1 : 4;
    textAnswerInput.classList.toggle("short", q.type === "text");
    textAnswerError.hidden = true;
    textAnswerInput.focus();
  } else if (q.type === "multi") {
    textAnswerEl.hidden = true;
    optionsEl.hidden = false;
    optionsEl.innerHTML = "";
    q.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.dataset.optEn = opt.en;
      if (prev && Array.isArray(prev.answerEn) && prev.answerEn.includes(opt.en)) {
        btn.classList.add("selected");
      }
      btn.textContent = opt[state.lang];
      btn.addEventListener("click", () => {
        btn.classList.toggle("selected");
        multiAnswerError.hidden = true;
      });
      optionsEl.appendChild(btn);
    });
    multiAnswerError.hidden = true;
    multiAnswerEl.hidden = false;
  } else {
    textAnswerEl.hidden = true;
    multiAnswerEl.hidden = true;
    optionsEl.hidden = false;
    optionsEl.innerHTML = "";
    q.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.dataset.optEn = opt.en;
      const isWriteInOption = q.writeIn && opt.en === q.writeIn;
      if (prev && (prev.answerEn === opt.en || (isWriteInOption && prev.writeInText !== undefined))) {
        btn.classList.add("selected");
      }
      btn.textContent = opt[state.lang];
      btn.addEventListener("click", () => {
        if (isWriteInOption) {
          btn.classList.add("selected");
          // Don't clobber in-progress typing if it's already open.
          if (writeInEl.hidden) {
            openWriteIn(prev && prev.writeInText !== undefined ? prev.writeInText : "");
          } else {
            writeInInput.focus();
          }
        } else {
          writeInEl.hidden = true;
          selectOption(opt);
        }
      });
      optionsEl.appendChild(btn);
    });

    if (q.writeIn && prev && prev.writeInText !== undefined) {
      openWriteIn(prev.writeInText);
    }
  }
}

function openWriteIn(initialText) {
  const q = CONFIG.questions[state.questionIndex];
  writeInEl.hidden = false;
  writeInInput.value = initialText || "";
  writeInInput.placeholder = (q.writeInPlaceholder && q.writeInPlaceholder[state.lang]) || t("question.writeInDefaultPlaceholder");
  writeInError.hidden = true;
  writeInInput.focus();
}

function submitWriteIn() {
  const q = CONFIG.questions[state.questionIndex];
  const text = writeInInput.value.trim();
  if (!text) {
    writeInError.textContent = t("question.writeInError");
    writeInError.hidden = false;
    writeInInput.focus();
    return;
  }
  writeInError.hidden = true;

  const writeInOption = q.options.find((o) => o.en === q.writeIn);

  state.answers[state.questionIndex] = {
    question: q.text[state.lang],
    answer: `${writeInOption[state.lang]}: ${text}`,
    writeInText: text,
  };

  advanceQuestion();
}

writeInContinue.addEventListener("click", submitWriteIn);

writeInInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    submitWriteIn();
  }
});

function goToPreviousQuestion() {
  if (state.questionIndex > 0) {
    state.questionIndex -= 1;
    renderQuestion();
  } else {
    showScreen("landing");
  }
}

qBackBtn.addEventListener("click", goToPreviousQuestion);

function advanceQuestion() {
  if (state.questionIndex < CONFIG.questions.length - 1) {
    state.questionIndex += 1;
    renderQuestion();
  } else {
    // Grounds Pass application — separate from ticket buying, so this
    // never goes through select-event (see start-btn above).
    prefillContact();
    showScreen("contact");
  }
}

function selectOption(opt) {
  // brief selected-state flash so the tap feels acknowledged
  Array.from(optionsEl.children).forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.optEn === opt.en);
    btn.disabled = true;
  });

  const q = CONFIG.questions[state.questionIndex];
  state.answers[state.questionIndex] = {
    question: q.text[state.lang],
    answer: opt[state.lang],
    answerEn: opt.en,
  };

  setTimeout(advanceQuestion, 320);
}

function submitTextAnswer() {
  const answer = textAnswerInput.value.trim();
  if (!answer) {
    textAnswerError.textContent = t("question.textError");
    textAnswerError.hidden = false;
    textAnswerInput.focus();
    return;
  }
  textAnswerError.hidden = true;

  const q = CONFIG.questions[state.questionIndex];
  state.answers[state.questionIndex] = {
    question: q.text[state.lang],
    answer,
  };

  advanceQuestion();
}

function submitMultiAnswer() {
  const selectedEls = Array.from(optionsEl.children).filter((btn) => btn.classList.contains("selected"));

  if (selectedEls.length === 0) {
    multiAnswerError.textContent = t("question.multiError");
    multiAnswerError.hidden = false;
    return;
  }
  multiAnswerError.hidden = true;

  const q = CONFIG.questions[state.questionIndex];
  state.answers[state.questionIndex] = {
    question: q.text[state.lang],
    answer: selectedEls.map((btn) => btn.textContent),
    answerEn: selectedEls.map((btn) => btn.dataset.optEn),
  };

  advanceQuestion();
}

multiAnswerContinue.addEventListener("click", submitMultiAnswer);

textAnswerContinue.addEventListener("click", submitTextAnswer);

textAnswerInput.addEventListener("keydown", (e) => {
  // Single-line "text" questions submit on Enter; textareas keep Enter as a newline.
  if (e.key === "Enter" && !e.shiftKey && textAnswerInput.classList.contains("short")) {
    e.preventDefault();
    submitTextAnswer();
  }
});

// ---------------------------------------------------------------------------
// Contact form
// ---------------------------------------------------------------------------
const contactForm = document.getElementById("contact-form");
const contactError = document.getElementById("contact-error");

function prefillContact() {
  contactForm.fullName.value = state.contact.fullName || "";
  contactForm.whatsapp.value = state.contact.whatsapp || "";
  contactForm.instagram.value = state.contact.instagram || "";
  contactForm.hearAboutUs.value = state.contact.hearAboutUs || "";
}

document.getElementById("contact-back-btn").addEventListener("click", () => {
  // Save whatever's been typed so it's still there if they come back forward.
  state.contact = {
    fullName: contactForm.fullName.value.trim(),
    whatsapp: contactForm.whatsapp.value.trim(),
    instagram: contactForm.instagram.value.trim(),
    hearAboutUs: contactForm.hearAboutUs.value,
  };
  // Ticket buying goes through select-event (and, for a dayOptions event,
  // day-select too) right before this screen, so back returns to whichever
  // of those was actually shown; Grounds Pass applying never does (see
  // start-btn/advanceQuestion above), so back returns to the last question
  // instead.
  if (state.skippedQuestions) {
    const event = getSelectedEventConfig();
    if (event && event.dayOptions) {
      renderDaySelectScreen();
      showScreen("day-select");
    } else {
      renderSelectEventScreen();
      showScreen("select-event");
    }
    return;
  }
  state.questionIndex = CONFIG.questions.length - 1;
  renderQuestion();
  showScreen("question");
});

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(contactForm);
  const fullName = (data.get("fullName") || "").toString().trim();
  const whatsapp = (data.get("whatsapp") || "").toString().trim();
  const instagram = (data.get("instagram") || "").toString().trim();
  const hearAboutUs = (data.get("hearAboutUs") || "").toString().trim();

  if (!fullName || !whatsapp) {
    contactError.textContent = t("contact.error");
    contactError.hidden = false;
    return;
  }
  contactError.hidden = true;

  state.contact = { fullName, whatsapp, instagram, hearAboutUs };

  // A free event (see events-data.js's free:true) skips the payment screen
  // entirely — straight to a simple RSVP confirmation instead of
  // reviewing/approved. Only ever reachable here via the ticket flow
  // (state.selectedEvents), never the Grounds Pass application flow.
  const selectedEvent = getSelectedEventConfig();
  if (selectedEvent && selectedEvent.free) {
    submitFreeRsvp(selectedEvent);
    const eventTitle = (selectedEvent.title || "").replace(/\n/g, " ");
    const eventWhen = selectedEvent.dateLabel || selectedEvent.date;
    document.getElementById("free-rsvp-confirmed-event").textContent = [eventTitle, eventWhen, selectedEvent.time].filter(Boolean).join(" · ");
    showScreen("free-rsvp-confirmed");
    return;
  }

  showScreen("reviewing");
  runReviewSequence();
});

// ---------------------------------------------------------------------------
// Brief transition sequence — describes the actual submit happening
// underneath, rather than implying a human review that isn't taking place
// ---------------------------------------------------------------------------
const reviewingText = document.getElementById("reviewing-text");

function runReviewSequence() {
  const messages = state.skippedQuestions ? t("reviewing.ticketMessages") : t("reviewing.messages");
  let step = 0;
  reviewingText.textContent = messages[0];
  const interval = setInterval(() => {
    step += 1;
    if (step < messages.length) {
      reviewingText.textContent = messages[step];
    }
  }, 850);

  submitApplication();

  setTimeout(() => {
    clearInterval(interval);
    renderPlanCard();
    showScreen("approved");
  }, messages.length * 850 + 250);
}

// ---------------------------------------------------------------------------
// Save the application (remote endpoint + local backup)
// ---------------------------------------------------------------------------
function submitApplication() {
  const dayOption = getSelectedDayOption();
  const payload = {
    type: "ticket",
    submittedAt: new Date().toISOString(),
    language: state.lang,
    eventDate: state.selectedEvents[0] || "",
    dayOption: dayOption ? dayOption.id : "",
    dayOptionLabel: dayOption ? dayOption.label : "",
    ...state.contact,
    answers: state.answers,
  };

  // Surface any keyed question (e.g. name) as its own top-level field too,
  // so it's readable at a glance alongside the full Q&A list above.
  CONFIG.questions.forEach((q, i) => {
    if (q.key && state.answers[i]) {
      payload[q.key] = state.answers[i].answer;
    }
  });

  // Local backup so nothing is lost even without a remote endpoint configured.
  try {
    const key = "commonground-applications";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    existing.push(payload);
    localStorage.setItem(key, JSON.stringify(existing));
  } catch (err) {
    // localStorage can fail in private browsing / storage-full states — non-fatal.
  }

  if (!CONFIG.formEndpoint) return;

  fetch(CONFIG.formEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Never block the applicant's flow on a network/save failure.
  });
}

// ---------------------------------------------------------------------------
// Monthly Membership waitlist — reached via the banner at the very top of
// the page (#membership-banner-link), not part of the ticket/Grounds Pass
// funnel. Deliberately separate from state.contact/submitApplication()
// above: different fields, and someone should be able to join the waitlist
// without it touching an in-progress ticket application, or vice versa.
// Saves the same way (local backup + CONFIG.formEndpoint POST), tagged
// type: "waitlist" so entries are distinguishable once they land in the
// same sheet/inbox as ticket applications.
// ---------------------------------------------------------------------------
const waitlistForm = document.getElementById("waitlist-form");
const waitlistError = document.getElementById("waitlist-error");

document.getElementById("membership-banner-link").addEventListener("click", () => {
  showScreen("waitlist");
});

document.getElementById("waitlist-back-btn").addEventListener("click", () => {
  showScreen("landing");
});

document.getElementById("waitlist-confirmed-back-btn").addEventListener("click", () => {
  showScreen("landing");
});

document.getElementById("free-rsvp-confirmed-back-btn").addEventListener("click", () => {
  showScreen("landing");
});

// ---------------------------------------------------------------------------
// Free RSVP — an event flagged free:true in events-data.js (e.g. the weekly
// run club or Cowork & Connect Thursdays) skips the payment screen entirely.
// Saves the same way submitApplication()/submitWaitlistEntry() do (local
// backup + CONFIG.formEndpoint POST), tagged type: "rsvp".
// ---------------------------------------------------------------------------
function submitFreeRsvp(event) {
  const payload = {
    type: "rsvp",
    submittedAt: new Date().toISOString(),
    language: state.lang,
    eventDate: event.date,
    eventTitle: (event.title || "").replace(/\n/g, " "),
    ...state.contact,
  };

  try {
    const key = "commonground-rsvps";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    existing.push(payload);
    localStorage.setItem(key, JSON.stringify(existing));
  } catch (err) {
    // localStorage can fail in private browsing / storage-full states — non-fatal.
  }

  if (!CONFIG.formEndpoint) return;

  fetch(CONFIG.formEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Never block the RSVP on a network/save failure.
  });
}

waitlistForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(waitlistForm);
  const fullName = (data.get("fullName") || "").toString().trim();
  const whatsapp = (data.get("whatsapp") || "").toString().trim();
  const email = (data.get("email") || "").toString().trim();

  if (!fullName || !whatsapp || !email) {
    waitlistError.textContent = t("waitlist.error");
    waitlistError.hidden = false;
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    waitlistError.textContent = t("waitlist.emailError");
    waitlistError.hidden = false;
    return;
  }
  waitlistError.hidden = true;

  submitWaitlistEntry({ fullName, whatsapp, email });
  waitlistForm.reset();
  showScreen("waitlist-confirmed");
});

function submitWaitlistEntry(entry) {
  const payload = {
    type: "waitlist",
    submittedAt: new Date().toISOString(),
    language: state.lang,
    ...entry,
  };

  // Local backup so nothing is lost even without a remote endpoint configured.
  try {
    const key = "commonground-waitlist";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    existing.push(payload);
    localStorage.setItem(key, JSON.stringify(existing));
  } catch (err) {
    // localStorage can fail in private browsing / storage-full states — non-fatal.
  }

  if (!CONFIG.formEndpoint) return;

  fetch(CONFIG.formEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Never block the signup on a network/save failure.
  });
}

// ---------------------------------------------------------------------------
// Payment — Pix key / Wise tag copy buttons + WhatsApp payment proof
// (whatsappBtn itself is declared earlier, alongside applyLang())
// ---------------------------------------------------------------------------
function wireCopyButton(buttonId, value) {
  const btn = document.getElementById(buttonId);
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch (err) {
      // Clipboard API can be unavailable (e.g. insecure context) — fall back silently,
      // the value is still selectable/copyable by hand from the page.
    }
    btn.textContent = t("approved.copied");
    btn.classList.add("copied");
    setTimeout(() => {
      btn.textContent = t("approved.copy");
      btn.classList.remove("copied");
    }, 1600);
  });
}

wireCopyButton("copy-pix-btn", CONFIG.pixKey);
wireCopyButton("copy-wise-btn", CONFIG.wiseTag);

// ---------------------------------------------------------------------------
// Direct link to the payment screen for approved applicants — send someone
// "yoursite.com/#approved" (e.g. on WhatsApp, using the number they gave you)
// once you've reviewed their application, and it opens straight to the
// Pix/WhatsApp screen, skipping the whole questionnaire. Shows in English
// (the default language), since this path never touches the landing screen's
// flag switcher.
// ---------------------------------------------------------------------------
if (window.location.hash === "#approved") {
  showScreen("approved");
}

// ---------------------------------------------------------------------------
// Direct link to a specific event — category.html's ticket/RSVP buttons send
// "index.html?event=YYYY-MM-DD&lang=xx" so a visitor who already picked an
// event on a category page doesn't have to re-pick it from the generic
// select-event list. Pre-selects that date and jumps straight to whichever
// screen select-event-continue would have (day-select, or contact) — see
// proceedPastSelectEvent() above. Does nothing if the date isn't actually on
// sale (e.g. a stale/bookmarked link to a past event).
// ---------------------------------------------------------------------------
const requestedEventDate = new URLSearchParams(window.location.search).get("event");
if (requestedEventDate && EVENTS_CONFIG.events.some((event) => event.date === requestedEventDate)) {
  state.skippedQuestions = true;
  state.answers = [];
  state.dayOption = null;
  state.selectedEvents = [requestedEventDate];
  proceedPastSelectEvent();
}
