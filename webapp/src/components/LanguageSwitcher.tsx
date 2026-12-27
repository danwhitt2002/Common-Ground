"use client";

import { useLanguage, type Lang } from "@/lib/i18n";

const OPTIONS: { lang: Lang; flag: string; label: string }[] = [
  { lang: "en", flag: "🇬🇧", label: "English" },
  { lang: "pt", flag: "🇧🇷", label: "Português" },
  { lang: "es", flag: "🇪🇸", label: "Español" },
];

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center gap-0.5" role="group" aria-label="Language · Idioma">
      {OPTIONS.map((opt) => (
        <button
          key={opt.lang}
          type="button"
          aria-label={opt.label}
          aria-pressed={lang === opt.lang}
          onClick={() => setLang(opt.lang)}
          className={`flex h-7 w-7 items-center justify-center rounded-full text-base transition-opacity ${
            lang === opt.lang ? "bg-accent/15 opacity-100" : "opacity-40"
          }`}
        >
          {opt.flag}
        </button>
      ))}
    </div>
  );
}
