// Two distinct membership products, kept as separate tiers:
//   - "founding_lifetime": the Founding Member pass — one-time, lifetime
//     access, already on sale under the old flow at a fixed R$699. That
//     price must never change for people who already bought it.
//   - "early"/"standard": the new recurring Grounds Pass — R$100/mo for the
//     first `maxEarlyMembers` signups (to reward early regulars), R$130/mo
//     after.
export type MembershipTier = "founding_lifetime" | "early" | "standard";
export type MembershipStatus = "pending" | "active" | "cancelled";

export interface Membership {
  id: string;
  userId: string;
  tier: MembershipTier;
  priceCents: number;
  status: MembershipStatus;
  createdAt: string;
  confirmedAt: string | null;
  cancelledAt: string | null;
  currentPeriodEnd: string | null; // YYYY-MM-DD; always null for founding_lifetime (never renews)
}

export interface MembershipTierSettings {
  earlyClosingAt: string | null;
  maxEarlyMembers: number;
  earlyPriceCents: number;
  standardPriceCents: number;
  // Fixed — do not change once any Founding Member has bought in at this price.
  foundingLifetimePriceCents: number;
  // Global switch for members' early-access booking window (see
  // EventSeries.earlyAccessHours). Off at launch — flip on once there's
  // an actual base of members for "early" to mean anything.
  earlyAccessEnabled: boolean;
}

export const DEFAULT_MEMBERSHIP_TIER_SETTINGS: MembershipTierSettings = {
  earlyClosingAt: null,
  maxEarlyMembers: 20,
  earlyPriceCents: 10000,
  standardPriceCents: 13000,
  foundingLifetimePriceCents: 69900,
  earlyAccessEnabled: false,
};

// Placeholder payment details — no real Pix key, Wise handle, or Revolut tag
// exists yet (no CNPJ). Replace these once the real details are available;
// nothing here should be treated as a live, working payment destination.
export const PAYMENT_INSTRUCTIONS = {
  pix: {
    keyType: "To be added",
    key: "PLACEHOLDER — add your real Pix key here",
  },
  wise: {
    handle: "PLACEHOLDER — add your Wise/Revolut handle or email here",
  },
  note: "Send the exact amount shown, then tap \"I've paid\" below. We'll confirm it by hand and activate this within a day.",
};

export function monthsFromNowDateOnly(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

export const TIER_LABELS: Record<MembershipTier, string> = {
  founding_lifetime: "Founding Member",
  early: "Grounds Pass — early rate",
  standard: "Grounds Pass",
};

export function isMembershipCurrentlyActive(membership: Membership | null): boolean {
  if (!membership) return false;
  if (membership.status !== "active") return false;
  if (!membership.currentPeriodEnd) return true; // lifetime, or otherwise open-ended
  return new Date(membership.currentPeriodEnd + "T23:59:59").getTime() >= Date.now();
}
