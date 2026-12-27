"use client";

import WheelColumn from "./WheelColumn";
import { useLanguage } from "@/lib/i18n";

export default function SingleWheelPicker({
  items,
  selectedIndex,
  onChange,
  ariaLabel,
}: {
  items: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
  ariaLabel: string;
}) {
  const { tOption } = useLanguage();
  return (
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
      <WheelColumn
        items={items.map(tOption)}
        selectedIndex={Math.max(selectedIndex, 0)}
        onChange={onChange}
        ariaLabel={ariaLabel}
      />
    </div>
  );
}
