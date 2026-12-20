"use client";

import BrandMark from "@/components/BrandMark";

export default function StepShell({
  step,
  totalSteps,
  title,
  subtitle,
  children,
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled = false,
  nextLoading = false,
}: {
  step: number;
  totalSteps: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  nextLoading?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col px-6 pt-6 pb-8">
      <div className="flex items-center gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="text-ink-dim -ml-2 flex h-9 w-9 items-center justify-center text-xl"
          >
            ←
          </button>
        ) : (
          <div className="h-9 w-9" />
        )}
        <div className="bg-line h-1.5 flex-1 overflow-hidden rounded-full">
          <div
            className="bg-accent h-full rounded-full transition-all"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      <div className="mt-8">
        <BrandMark className="h-5 w-auto self-start" />
        <h1 className="font-display mt-5 text-3xl">{title}</h1>
        {subtitle && <p className="text-ink-dim mt-2 text-base leading-relaxed">{subtitle}</p>}
      </div>

      <div className="mt-6 flex-1">{children}</div>

      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled || nextLoading}
        className="bg-accent text-bg mt-8 w-full rounded-full py-3.5 text-base font-semibold disabled:opacity-40"
      >
        {nextLoading ? "Please wait…" : nextLabel}
      </button>
    </div>
  );
}
