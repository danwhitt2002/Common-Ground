"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "pt" | "es";

const STORAGE_KEY = "cg_lang";

// Scope is intentionally small for now — the Events/home page's own copy.
// Expand this dictionary as more screens get translated; event content
// itself (names, descriptions) is admin-entered data, not UI chrome, and
// isn't covered by this file.
const DICTS: Record<Lang, Record<string, string>> = {
  en: {
    "events.title": "Events",
    "events.subtitle": "Run clubs, supper clubs, cowork mornings, and parties.",
    "events.allEvents": "All events",
    "events.notMemberYet": "Not a member yet?",
    "events.joinCta": "Join Common Ground →",
  },
  pt: {
    "events.title": "Eventos",
    "events.subtitle": "Corridas em grupo, jantares, manhãs de coworking e festas.",
    "events.allEvents": "Todos os eventos",
    "events.notMemberYet": "Ainda não é membro?",
    "events.joinCta": "Participe do Common Ground →",
  },
  es: {
    "events.title": "Eventos",
    "events.subtitle": "Clubes de running, cenas sociales, mañanas de coworking y fiestas.",
    "events.allEvents": "Todos los eventos",
    "events.notMemberYet": "¿Aún no eres miembro?",
    "events.joinCta": "Únete a Common Ground →",
  },
};

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: keyof (typeof DICTS)["en"]) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => DICTS.en[key] ?? key,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "pt" || stored === "es") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLangState(stored);
    }
  }, []);

  function setLang(next: Lang) {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  function t(key: keyof (typeof DICTS)["en"]) {
    return DICTS[lang][key] ?? DICTS.en[key] ?? key;
  }

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
