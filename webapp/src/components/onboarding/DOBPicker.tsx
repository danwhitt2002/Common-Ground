"use client";

import WheelColumn from "./WheelColumn";
import { MONTH_NAMES, ageFromDob, daysInMonth } from "@/lib/onboarding-data";

export default function DOBPicker({
  day,
  month,
  year,
  onChange,
}: {
  day: number;
  month: number;
  year: number;
  onChange: (next: { day: number; month: number; year: number }) => void;
}) {
  const maxDay = daysInMonth(month, year);
  const days = Array.from({ length: maxDay }, (_, i) => String(i + 1));
  const months = MONTH_NAMES;
  const currentYear = new Date().getFullYear();
  const minYear = currentYear - 100;
  const maxYear = currentYear - 13;
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => String(minYear + i));

  const age = ageFromDob(day, month, year);
  const isUnder18 = age < 18;

  function handleDayChange(index: number) {
    onChange({ day: index + 1, month, year });
  }
  function handleMonthChange(index: number) {
    const newMonth = index + 1;
    const newMaxDay = daysInMonth(newMonth, year);
    onChange({ day: Math.min(day, newMaxDay), month: newMonth, year });
  }
  function handleYearChange(index: number) {
    const newYear = minYear + index;
    const newMaxDay = daysInMonth(month, newYear);
    onChange({ day: Math.min(day, newMaxDay), month, year: newYear });
  }

  return (
    <div>
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 rounded-lg border-y border-line bg-white/[0.03]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "linear-gradient(to bottom, var(--bg) 0%, transparent 25%, transparent 75%, var(--bg) 100%)",
          }}
          aria-hidden="true"
        />
        <div className="flex">
          <WheelColumn items={days} selectedIndex={day - 1} onChange={handleDayChange} ariaLabel="Day" />
          <WheelColumn
            items={[...months]}
            selectedIndex={month - 1}
            onChange={handleMonthChange}
            ariaLabel="Month"
          />
          <WheelColumn
            items={years}
            selectedIndex={year - minYear}
            onChange={handleYearChange}
            ariaLabel="Year"
          />
        </div>
      </div>

      <p className="text-ink-dim mt-4 text-center text-sm">
        You&rsquo;re <span className="text-ink font-semibold">{age}</span> years old. Your age will show
        on your profile — your full birthdate stays private.
      </p>

      {isUnder18 && (
        <p className="bg-error/10 text-error mt-3 rounded-lg px-4 py-3 text-center text-sm">
          You need to be 18 or older to join Common Ground. Come back and join us once you turn 18!
        </p>
      )}
    </div>
  );
}
