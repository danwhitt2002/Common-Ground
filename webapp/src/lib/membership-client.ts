import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/onboarding-client";
import {
  DEFAULT_MEMBERSHIP_TIER_SETTINGS,
  monthsFromNowDateOnly,
  type MembershipTierSettings,
  type Membership,
  type MembershipTier,
} from "@/lib/membership-data";

const MEMBERSHIPS_KEY = "cg_demo_memberships";
const TIER_SETTINGS_KEY = "cg_demo_membership_tier_settings";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Best-effort in demo mode.
  }
}

function demoMemberships(): Membership[] {
  return readJson<Membership[]>(MEMBERSHIPS_KEY, []);
}

function saveDemoMemberships(memberships: Membership[]) {
  writeJson(MEMBERSHIPS_KEY, memberships);
}

function rowToMembership(m: Record<string, unknown>): Membership {
  return {
    id: m.id as string,
    userId: m.user_id as string,
    tier: m.tier as MembershipTier,
    priceCents: m.price_cents as number,
    status: m.status as Membership["status"],
    createdAt: m.created_at as string,
    confirmedAt: (m.confirmed_at as string) ?? null,
    cancelledAt: (m.cancelled_at as string) ?? null,
    currentPeriodEnd: (m.current_period_end as string) ?? null,
  };
}

export async function getMembershipTierSettings(): Promise<MembershipTierSettings> {
  if (!isSupabaseConfigured()) {
    return readJson<MembershipTierSettings>(TIER_SETTINGS_KEY, DEFAULT_MEMBERSHIP_TIER_SETTINGS);
  }
  const supabase = createClient();
  const { data } = await supabase.from("membership_tier_settings").select("*").eq("id", true).maybeSingle();
  if (!data) return DEFAULT_MEMBERSHIP_TIER_SETTINGS;
  return {
    earlyClosingAt: (data.early_closing_at as string) ?? null,
    maxEarlyMembers: data.max_early_members as number,
    earlyPriceCents: data.early_price_cents as number,
    standardPriceCents: data.standard_price_cents as number,
    foundingLifetimePriceCents: data.founding_lifetime_price_cents as number,
    earlyAccessEnabled: Boolean(data.early_access_enabled),
  };
}

export async function updateMembershipTierSettings(settings: MembershipTierSettings): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) {
    writeJson(TIER_SETTINGS_KEY, settings);
    return { ok: true };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("membership_tier_settings")
    .update({
      early_closing_at: settings.earlyClosingAt,
      max_early_members: settings.maxEarlyMembers,
      early_price_cents: settings.earlyPriceCents,
      standard_price_cents: settings.standardPriceCents,
      founding_lifetime_price_cents: settings.foundingLifetimePriceCents,
      early_access_enabled: settings.earlyAccessEnabled,
    })
    .eq("id", true);
  return { ok: !error };
}

async function getAllMemberships(): Promise<Membership[]> {
  if (!isSupabaseConfigured()) return demoMemberships();
  const supabase = createClient();
  const { data } = await supabase.from("memberships").select("*");
  return (data ?? []).map(rowToMembership);
}

// Counts memberships that occupy an early-rate spot — pending ones
// included, since a pending payment still reserves the price until
// confirmed or cancelled.
export async function getEarlySpotsRemaining(): Promise<number> {
  const settings = await getMembershipTierSettings();
  const all = await getAllMemberships();
  const taken = all.filter((m) => m.tier === "early" && m.status !== "cancelled").length;
  return Math.max(0, settings.maxEarlyMembers - taken);
}

export async function earlyTierIsOpen(): Promise<boolean> {
  const settings = await getMembershipTierSettings();
  if (settings.earlyClosingAt && new Date(settings.earlyClosingAt).getTime() < Date.now()) return false;
  const remaining = await getEarlySpotsRemaining();
  return remaining > 0;
}

export async function getMembershipsForUser(userId: string): Promise<Membership[]> {
  const all = await getAllMemberships();
  return all.filter((m) => m.userId === userId);
}

// The membership that should drive the Membership tab's UI: the most
// recent non-cancelled one, if any.
export async function getCurrentMembership(userId: string): Promise<Membership | null> {
  const mine = await getMembershipsForUser(userId);
  const live = mine.filter((m) => m.status !== "cancelled");
  if (live.length === 0) return null;
  return live.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
}

// `product` is the member's explicit choice between the two distinct
// products — the lifetime Founding Member pass, or the recurring Grounds
// Pass (whose rate is resolved automatically: early while spots remain,
// standard after).
export async function createMembership(
  userId: string,
  product: "founding_lifetime" | "grounds_pass",
): Promise<{ ok: boolean; membership?: Membership; message?: string }> {
  const existing = await getCurrentMembership(userId);
  if (existing) return { ok: false, message: "You already have a membership on file." };

  const settings = await getMembershipTierSettings();
  let tier: MembershipTier;
  let priceCents: number;
  if (product === "founding_lifetime") {
    tier = "founding_lifetime";
    priceCents = settings.foundingLifetimePriceCents;
  } else {
    const open = await earlyTierIsOpen();
    tier = open ? "early" : "standard";
    priceCents = tier === "early" ? settings.earlyPriceCents : settings.standardPriceCents;
  }

  if (!isSupabaseConfigured()) {
    const memberships = demoMemberships();
    const membership: Membership = {
      id: crypto.randomUUID(),
      userId,
      tier,
      priceCents,
      status: "pending",
      createdAt: new Date().toISOString(),
      confirmedAt: null,
      cancelledAt: null,
      currentPeriodEnd: null,
    };
    memberships.push(membership);
    saveDemoMemberships(memberships);
    return { ok: true, membership };
  }

  const supabase = createClient();
  const { data: inserted, error } = await supabase
    .from("memberships")
    .insert({ user_id: userId, tier, price_cents: priceCents, status: "pending" })
    .select()
    .single();
  if (error || !inserted) return { ok: false, message: error?.message ?? "Something went wrong." };
  return { ok: true, membership: rowToMembership(inserted) };
}

// Admin action: the money has actually arrived — activate the membership
// and flip the profile's is_member flag (used for event pricing/UI). A
// founding_lifetime pass never expires, so it gets no current_period_end.
export async function confirmMembership(membershipId: string): Promise<{ ok: boolean }> {
  const now = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    const memberships = demoMemberships();
    const membership = memberships.find((m) => m.id === membershipId);
    if (!membership) return { ok: false };
    membership.status = "active";
    membership.confirmedAt = now;
    membership.currentPeriodEnd = membership.tier === "founding_lifetime" ? null : monthsFromNowDateOnly(1);
    saveDemoMemberships(memberships);
    const members = readJson<Record<string, boolean>>("cg_demo_members", {});
    members[membership.userId] = true;
    writeJson("cg_demo_members", members);
    return { ok: true };
  }

  const supabase = createClient();
  const { data: membership, error: fetchError } = await supabase
    .from("memberships")
    .select("user_id, tier")
    .eq("id", membershipId)
    .single();
  if (fetchError || !membership) return { ok: false };
  const periodEnd = membership.tier === "founding_lifetime" ? null : monthsFromNowDateOnly(1);
  const { error } = await supabase
    .from("memberships")
    .update({ status: "active", confirmed_at: now, current_period_end: periodEnd })
    .eq("id", membershipId);
  if (error) return { ok: false };
  await supabase.from("profiles").update({ is_member: true }).eq("id", membership.user_id);
  return { ok: true };
}

// Admin action: manually reconfirm the next cycle's payment — the one step
// that becomes automatic once a real payment processor is wired in. Not
// applicable to founding_lifetime (never expires).
export async function renewMembership(membershipId: string): Promise<{ ok: boolean }> {
  const periodEnd = monthsFromNowDateOnly(1);
  if (!isSupabaseConfigured()) {
    const memberships = demoMemberships();
    const membership = memberships.find((m) => m.id === membershipId);
    if (!membership || membership.tier === "founding_lifetime") return { ok: false };
    membership.currentPeriodEnd = periodEnd;
    saveDemoMemberships(memberships);
    return { ok: true };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("memberships")
    .update({ current_period_end: periodEnd })
    .eq("id", membershipId)
    .neq("tier", "founding_lifetime");
  return { ok: !error };
}

export async function cancelMembership(membershipId: string): Promise<{ ok: boolean }> {
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const memberships = demoMemberships();
    const membership = memberships.find((m) => m.id === membershipId);
    if (!membership) return { ok: false };
    membership.status = "cancelled";
    membership.cancelledAt = now;
    saveDemoMemberships(memberships);
    const members = readJson<Record<string, boolean>>("cg_demo_members", {});
    delete members[membership.userId];
    writeJson("cg_demo_members", members);
    return { ok: true };
  }
  const supabase = createClient();
  const { data: membership, error: fetchError } = await supabase
    .from("memberships")
    .select("user_id")
    .eq("id", membershipId)
    .single();
  if (fetchError || !membership) return { ok: false };
  const { error } = await supabase
    .from("memberships")
    .update({ status: "cancelled", cancelled_at: now })
    .eq("id", membershipId);
  if (error) return { ok: false };
  await supabase.from("profiles").update({ is_member: false }).eq("id", membership.user_id);
  return { ok: true };
}

export interface PendingMembershipRow {
  membership: Membership;
  firstName: string;
}

export async function getPendingMemberships(): Promise<PendingMembershipRow[]> {
  const all = await getAllMemberships();
  const pending = all.filter((m) => m.status === "pending");

  if (!isSupabaseConfigured()) {
    const profiles = readJson<Record<string, Record<string, unknown>>>("cg_demo_profiles", {});
    return pending.map((membership) => ({
      membership,
      firstName: String(profiles[membership.userId]?.firstName ?? "Unknown"),
    }));
  }

  const supabase = createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, first_name")
    .in(
      "id",
      pending.map((m) => m.userId),
    );
  const byId = new Map((profiles ?? []).map((p) => [p.id, p.first_name as string]));
  return pending.map((membership) => ({ membership, firstName: byId.get(membership.userId) ?? "Unknown" }));
}
