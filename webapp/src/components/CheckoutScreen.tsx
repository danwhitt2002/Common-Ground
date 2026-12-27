"use client";

import { useState } from "react";
import { formatCents } from "@/lib/events-data";
import { PAYMENT_INSTRUCTIONS } from "@/lib/membership-data";
import { useLanguage } from "@/lib/i18n";

export default function CheckoutScreen({
  title,
  amountCents,
  onConfirmPaid,
  onCancel,
  onDone,
}: {
  title: string;
  amountCents: number;
  onConfirmPaid: () => Promise<void>;
  /** Shown as "Cancel" before payment is marked done — backs out of the purchase. */
  onCancel?: () => void;
  /** Shown as "Done" after payment is marked done — just dismisses the screen. */
  onDone?: () => void;
}) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleConfirm() {
    setBusy(true);
    await onConfirmPaid();
    setBusy(false);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
        <span className="text-4xl">✅</span>
        <h2 className="font-display text-2xl">{t("checkout.thanksTitle")}</h2>
        <p className="text-ink-dim text-base leading-relaxed">{t("checkout.thanksBody")}</p>
        {onDone && (
          <button onClick={onDone} className="bg-accent text-bg mt-4 w-full rounded-full py-3 font-semibold">
            {t("checkout.done")}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 px-6 py-6">
      <div>
        <h2 className="font-display text-2xl">{title}</h2>
        <p className="text-ink-dim mt-1 text-base">
          {t("checkout.amountDue")} <span className="text-ink font-semibold">{formatCents(amountCents)}</span>
        </p>
      </div>

      <div className="bg-card border-line flex flex-col gap-4 rounded-2xl border p-5">
        <div>
          <p className="text-ink-dim text-xs font-semibold tracking-wide uppercase">Pix</p>
          <p className="mt-1 text-sm">{PAYMENT_INSTRUCTIONS.pix.keyType}</p>
          <p className="font-mono text-sm break-all">{PAYMENT_INSTRUCTIONS.pix.key}</p>
        </div>
        <div className="border-line border-t pt-4">
          <p className="text-ink-dim text-xs font-semibold tracking-wide uppercase">Wise / Revolut</p>
          <p className="mt-1 text-sm break-all">{PAYMENT_INSTRUCTIONS.wise.handle}</p>
        </div>
      </div>

      <p className="text-ink-dim text-sm leading-relaxed">{PAYMENT_INSTRUCTIONS.note}</p>

      <button
        onClick={handleConfirm}
        disabled={busy}
        className="bg-accent text-bg rounded-full py-3 font-semibold disabled:opacity-60"
      >
        {busy ? t("checkout.saving") : t("checkout.ivePaid")}
      </button>

      {onCancel && (
        <button onClick={onCancel} className="text-ink-dim py-1 text-center text-sm font-semibold">
          {t("common.cancel")}
        </button>
      )}
    </div>
  );
}
