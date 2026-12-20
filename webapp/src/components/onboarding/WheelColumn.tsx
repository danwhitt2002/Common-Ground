"use client";

import { useEffect, useRef } from "react";

const ITEM_HEIGHT = 40;
const VISIBLE_ROWS = 5;
const PADDING_ROWS = Math.floor(VISIBLE_ROWS / 2);

export default function WheelColumn({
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
  const containerRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScroll = useRef(false);
  const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    isProgrammaticScroll.current = true;
    el.scrollTo({ top: selectedIndex * ITEM_HEIGHT, behavior: "instant" as ScrollBehavior });
    const id = setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 50);
    return () => clearTimeout(id);
    // Only re-sync on external changes (e.g. day count shrinking), not every render —
    // selectedIndex changes are handled by the effect below instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || isProgrammaticScroll.current) return;
    const target = selectedIndex * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - target) > 1) {
      el.scrollTo({ top: target, behavior: "smooth" });
    }
  }, [selectedIndex]);

  function handleScroll() {
    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => {
      const el = containerRef.current;
      if (!el || isProgrammaticScroll.current) return;
      const index = Math.round(el.scrollTop / ITEM_HEIGHT);
      const clamped = Math.min(Math.max(index, 0), items.length - 1);
      el.scrollTo({ top: clamped * ITEM_HEIGHT, behavior: "smooth" });
      if (clamped !== selectedIndex) onChange(clamped);
    }, 80);
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      role="listbox"
      aria-label={ariaLabel}
      className="scrollbar-none h-[200px] flex-1 snap-y snap-mandatory overflow-y-scroll"
      style={{ scrollSnapType: "y mandatory" }}
    >
      <div style={{ height: PADDING_ROWS * ITEM_HEIGHT }} />
      {items.map((label, index) => (
        <div
          key={label + index}
          role="option"
          aria-selected={index === selectedIndex}
          onClick={() => onChange(index)}
          className={`flex snap-center items-center justify-center text-base transition-colors ${
            index === selectedIndex ? "text-ink font-semibold" : "text-ink-dim"
          }`}
          style={{ height: ITEM_HEIGHT }}
        >
          {label}
        </div>
      ))}
      <div style={{ height: PADDING_ROWS * ITEM_HEIGHT }} />
    </div>
  );
}
