"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import CheckoutScreen from "@/components/CheckoutScreen";
import BottomSheet from "@/components/BottomSheet";
import { formatCents } from "@/lib/events-data";
import { getCurrentUser, type CurrentUser } from "@/lib/onboarding-client";
import {
  getCurrentMembership,
  createMembership,
  cancelMembership,
  getMembershipTierSettings,
  getEarlySpotsRemaining,
  earlyTierIsOpen,
} from "@/lib/membership-client";
import { isMembershipCurrentlyActive, type MembershipTierSettings, type Membership } from "@/lib/membership-data";

const BENEFITS = [
  "Free or member-price entry to every ticketed event",
  "48-hour early access before public booking opens",
  "A digital member card with partner discounts",
  "Priority seating at Common Table dinners",
];

// Placeholder — no real partners confirmed yet. This is only here so the
// section's layout can be previewed; replace with real partners (or remove
// entirely) once something is actually signed.
const EXAMPLE_PARTNERS = [
  { name: "Example Café", discount: "10% off" },
  { name: "Example Studio", discount: "Free trial class" },
  { name: "Example Coworking Space", discount: "1 free day pass" },
];

const TIER_LABELS: Record<Membership["tier"], string> = {
  founding_lifetime: "Founding Member",
  early: "Grounds Pass — early rate",
  standard: "Grounds Pass",
};

export default function MembershipPage() {
  const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [settings, setSettings] = useState<MembershipTierSettings | null>(null);
  const [earlyOpen, setEarlyOpen] = useState(false);
  const [spotsLeft, setSpotsLeft] = useState(0);
  const [busyProduct, setBusyProduct] = useState<"founding_lifetime" | "grounds_pass" | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const currentUser = await getCurrentUser();
    setUser(currentUser);
    const [s, open, remaining] = await Promise.all([
      getMembershipTierSettings(),
      earlyTierIsOpen(),
      getEarlySpotsRemaining(),
    ]);
    setSettings(s);
    setEarlyOpen(open);
    setSpotsLeft(remaining);
    if (currentUser) {
      setMembership(await getCurrentMembership(currentUser.id));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function handleBecomeMember(product: "founding_lifetime" | "grounds_pass") {
    if (!user) return;
    setBusyProduct(product);
    const result = await createMembership(user.id, product);
    setBusyProduct(null);
    if (result.ok) await load();
  }

  async function handleConfirmPaid() {
    // Confirming is an admin action (see the admin pending-payments screen)
    // once the money actually lands — this tap only acknowledges it so the
    // checkout screen can show its "thanks" state. The membership stays
    // pending until then.
  }

  async function handleCancel() {
    if (!membership) return;
    setBusy(true);
    await cancelMembership(membership.id);
    setBusy(false);
    setCancelOpen(false);
    await load();
  }

  if (user === undefined) return null;

  if (!user) {
    return (
      <div className="px-6 pt-2 pb-12">
        <h1 className="font-display text-4xl">Membership</h1>
        <p className="text-ink-dim mt-4 text-base leading-relaxed">Sign up to see membership options here.</p>
        <Link href="/join" className="bg-accent text-bg mt-6 block rounded-full py-3 text-center font-semibold">
          Join Common Ground
        </Link>
      </div>
    );
  }

  if (membership?.status === "pending") {
    return (
      <div className="px-6 pt-2 pb-12">
        <h1 className="font-display text-4xl">Membership</h1>
        <CheckoutScreen
          title={TIER_LABELS[membership.tier]}
          amountCents={membership.priceCents}
          onConfirmPaid={handleConfirmPaid}
          onCancel={async () => {
            await cancelMembership(membership.id);
            await load();
          }}
          onDone={load}
        />
      </div>
    );
  }

  if (membership && isMembershipCurrentlyActive(membership)) {
    const isLifetime = membership.tier === "founding_lifetime";
    return (
      <div className="px-6 pt-2 pb-12">
        <h1 className="font-display text-4xl">Membership</h1>

        <div className="bg-bg-alt text-ink mt-5 rounded-2xl p-6">
          <p className="text-accent text-xs font-semibold tracking-wide uppercase">
            {isLifetime ? "Founding Member" : "Grounds Pass"}
          </p>
          <p className="font-display mt-1 text-2xl">{isLifetime ? "Lifetime member 💙" : "Member 💙"}</p>
          <p className="text-ink-dim mt-3 text-sm">
            {isLifetime ? (
              `Paid once (${formatCents(membership.priceCents)}) — thanks for being one of our first members.`
            ) : (
              <>
                {formatCents(membership.priceCents)}/month · next payment due{" "}
                {membership.currentPeriodEnd
                  ? new Date(membership.currentPeriodEnd + "T00:00:00").toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })
                  : "—"}
              </>
            )}
          </p>
        </div>

        <ul className="mt-6 flex flex-col gap-3">
          {BENEFITS.map((b) => (
            <li key={b} className="text-ink-dim flex items-start gap-2 text-sm leading-relaxed">
              <span>✓</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <h2 className="font-display text-xl">Partner perks</h2>
          <p className="text-ink-dim mt-1 text-xs">
            Show your digital member card at checkout to redeem. (Example list — no partners confirmed yet.)
          </p>
          <div className="mt-3 flex flex-col gap-2">
            {EXAMPLE_PARTNERS.map((p) => (
              <div
                key={p.name}
                className="border-line bg-card flex items-center justify-between rounded-xl border px-4 py-3"
              >
                <span className="text-sm font-semibold">{p.name}</span>
                <span className="text-accent text-sm font-semibold">{p.discount}</span>
              </div>
            ))}
          </div>
        </div>

        {!isLifetime && (
          <button
            onClick={() => setCancelOpen(true)}
            className="text-ink-dim mt-10 w-full py-2 text-center text-sm font-semibold"
          >
            Cancel membership
          </button>
        )}

        <BottomSheet open={cancelOpen} onClose={() => setCancelOpen(false)}>
          <h2 className="font-display text-xl">Cancel your Grounds Pass?</h2>
          <p className="text-ink-dim mt-2 text-sm leading-relaxed">
            You’ll keep member pricing until {membership.currentPeriodEnd ?? "the end of this period"}, then lose
            member access. This can’t be undone from here — you’d need to sign up again.
          </p>
          <button
            onClick={handleCancel}
            disabled={busy}
            className="mt-5 w-full rounded-full bg-red-500/90 py-3 font-semibold text-white disabled:opacity-60"
          >
            {busy ? "Cancelling…" : "Yes, cancel"}
          </button>
          <button onClick={() => setCancelOpen(false)} className="text-ink-dim mt-3 w-full py-1 text-center text-sm">
            Never mind
          </button>
        </BottomSheet>
      </div>
    );
  }

  const monthlyTier = earlyOpen ? "early" : "standard";
  const monthlyPriceCents = settings
    ? monthlyTier === "early"
      ? settings.earlyPriceCents
      : settings.standardPriceCents
    : 0;

  return (
    <div className="px-6 pt-2 pb-12">
      <h1 className="font-display text-4xl">Membership</h1>
      <p className="text-ink-dim mt-3 text-base leading-relaxed">
        Free or discounted entry to events, early access, and a digital member card.
      </p>

      <div className="bg-card border-line mt-6 rounded-2xl border p-6">
        <p className="text-ink-dim text-xs font-semibold tracking-wide uppercase">Grounds Pass</p>
        {earlyOpen && (
          <p className="text-accent mt-1 text-xs font-semibold tracking-wide uppercase">
            Early rate · {spotsLeft} spot{spotsLeft === 1 ? "" : "s"} left
          </p>
        )}
        <p className="font-display mt-1 text-3xl">
          {formatCents(monthlyPriceCents)}
          <span className="text-ink-dim text-base font-normal">/month</span>
        </p>
        {earlyOpen && settings && (
          <p className="text-ink-dim mt-1 text-sm">
            Locked in for as long as you stay a member — {formatCents(settings.standardPriceCents)}/month once early
            spots fill.
          </p>
        )}
        <button
          onClick={() => handleBecomeMember("grounds_pass")}
          disabled={busyProduct !== null}
          className="bg-accent text-bg mt-5 w-full rounded-full py-3 font-semibold disabled:opacity-60"
        >
          {busyProduct === "grounds_pass" ? "One moment…" : "Become a member"}
        </button>
      </div>

      {settings && (
        <div className="bg-card border-line mt-4 rounded-2xl border p-6">
          <p className="text-ink-dim text-xs font-semibold tracking-wide uppercase">Founding Member</p>
          <p className="font-display mt-1 text-3xl">{formatCents(settings.foundingLifetimePriceCents)}</p>
          <p className="text-ink-dim mt-1 text-sm">One-time payment — lifetime access, never renews.</p>
          <button
            onClick={() => handleBecomeMember("founding_lifetime")}
            disabled={busyProduct !== null}
            className="border-accent text-accent mt-5 w-full rounded-full border py-3 font-semibold disabled:opacity-60"
          >
            {busyProduct === "founding_lifetime" ? "One moment…" : "Buy the Founding Member pass"}
          </button>
        </div>
      )}

      <ul className="mt-6 flex flex-col gap-3">
        {BENEFITS.map((b) => (
          <li key={b} className="text-ink-dim flex items-start gap-2 text-sm leading-relaxed">
            <span>✓</span>
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <h2 className="font-display text-xl">Partner perks</h2>
        <p className="text-ink-dim mt-1 text-xs">
          (Example list — no partners confirmed yet.)
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {EXAMPLE_PARTNERS.map((p) => (
            <div
              key={p.name}
              className="border-line bg-card flex items-center justify-between rounded-xl border px-4 py-3"
            >
              <span className="text-sm font-semibold">{p.name}</span>
              <span className="text-ink-dim bg-line rounded-full px-2 py-0.5 text-xs font-semibold blur-[3px] select-none">
                XX% off
              </span>
            </div>
          ))}
        </div>
        <p className="text-ink-dim mt-2 text-xs">Become a member to see your discount.</p>
      </div>
    </div>
  );
}
