"use client";

import { useLanguage } from "@/lib/i18n";

export function SingleChoiceList({
  options,
  selected,
  onSelect,
}: {
  options: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  const { tOption } = useLanguage();
  return (
    <div className="flex flex-col gap-2.5">
      {options.map((option) => {
        const isSelected = option === selected;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={`rounded-xl border px-4 py-3 text-left text-base transition-colors ${
              isSelected ? "border-accent bg-accent/10 text-ink" : "border-line text-ink-dim"
            }`}
          >
            {tOption(option)}
          </button>
        );
      })}
    </div>
  );
}

export function MultiChoiceList({
  options,
  selected,
  onToggle,
  hint,
}: {
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
  hint?: string;
}) {
  const { t, tOption } = useLanguage();
  return (
    <div>
      <p className="text-ink-dim mb-3 text-sm">{hint ?? t("join.chooseOneOrMore")}</p>
      <div className="flex flex-col gap-2.5">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => onToggle(option)}
              className={`rounded-xl border px-4 py-3 text-left text-base transition-colors ${
                isSelected ? "border-accent bg-accent/10 text-ink" : "border-line text-ink-dim"
              }`}
            >
              {tOption(option)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TagToggleList({
  options,
  selected,
  onToggle,
}: {
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const { tOption } = useLanguage();
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = selected.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => onToggle(option)}
            className={`rounded-full border px-3.5 py-2 text-sm transition-colors ${
              isSelected ? "border-accent bg-accent/10 text-ink" : "border-line text-ink-dim"
            }`}
          >
            {tOption(option)}
          </button>
        );
      })}
    </div>
  );
}
