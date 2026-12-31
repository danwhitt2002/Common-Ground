import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/onboarding-client";
import { seedEvents, formatCents, type EventSeries, type EventOccurrence, type Booking } from "@/lib/events-data";

const EVENTS_KEY = "cg_demo_events";
const BOOKINGS_KEY = "cg_demo_bookings";
const ADMIN_KEY = "cg_demo_admin";

const OFFER_WINDOW_HOURS = 24;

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

function demoEvents(): EventSeries[] {
  const existing = readJson<EventSeries[] | null>(EVENTS_KEY, null);
  if (existing && existing.length > 0) return existing;
  const seeded = seedEvents();
  writeJson(EVENTS_KEY, seeded);
  return seeded;
}

function demoBookings(): Booking[] {
  return readJson<Booking[]>(BOOKINGS_KEY, []);
}

function saveDemoBookings(bookings: Booking[]) {
  writeJson(BOOKINGS_KEY, bookings);
}

export function isAdminDemo(): boolean {
  return readJson<boolean>(ADMIN_KEY, false);
}

export function setAdminDemo(value: boolean) {
  writeJson(ADMIN_KEY, value);
}

export async function isAdmin(userId: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return isAdminDemo();
  const supabase = createClient();
  const { data } = await supabase.from("profiles").select("is_admin").eq("id", userId).maybeSingle();
  return Boolean(data?.is_admin);
}

export async function isMember(userId: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    const all = readJson<Record<string, boolean>>("cg_demo_members", {});
    return Boolean(all[userId]);
  }
  const supabase = createClient();
  const { data } = await supabase.from("profiles").select("is_member").eq("id", userId).maybeSingle();
  return Boolean(data?.is_member);
}

export async function getEvents(): Promise<EventSeries[]> {
  if (!isSupabaseConfigured()) return demoEvents();
  const supabase = createClient();
  const { data: events } = await supabase.from("events").select("*");
  const { data: occurrences } = await supabase.from("event_occurrences").select("*");
  if (!events) return [];
  return events.map((e) => rowToEvent(e, (occurrences ?? []).filter((o) => o.event_id === e.id)));
}

export async function getEventBySlug(slug: string): Promise<EventSeries | null> {
  const all = await getEvents();
  return all.find((e) => e.slug === slug) ?? null;
}

function rowToEvent(e: Record<string, unknown>, occRows: Record<string, unknown>[]): EventSeries {
  return {
    id: e.id as string,
    slug: e.slug as string,
    title: e.title as string,
    subtitle: (e.subtitle as string) ?? null,
    description: (e.description as string) ?? null,
    category: e.category as EventSeries["category"],
    accessType: e.access_type as EventSeries["accessType"],
    heroImageUrl: (e.hero_image_url as string) ?? null,
    locationName: (e.location_name as string) ?? null,
    locationMapsUrl: (e.location_maps_url as string) ?? null,
    ticketPriceCents: (e.ticket_price_cents as number) ?? null,
    memberPriceCents: (e.member_price_cents as number) ?? null,
    dropInPriceCents: (e.drop_in_price_cents as number) ?? null,
    capacity: e.capacity as number,
    cancellationHours: e.cancellation_hours as number,
    earlyAccessHours: e.early_access_hours as number,
    occurrences: occRows.map((o) => ({
      id: o.id as string,
      eventId: o.event_id as string,
      startsAt: o.starts_at as string,
      endsAt: (o.ends_at as string) ?? null,
      capacity: (o.capacity as number) ?? null,
      createdAt: o.created_at as string,
    })),
  };
}

export function effectiveCapacity(event: EventSeries, occurrence: EventOccurrence): number {
  return occurrence.capacity ?? event.capacity;
}

// When public (non-member) booking opens for this occurrence, if members'
// early access is switched on. Members can always book right away.
export function publicBookingOpensAt(event: EventSeries, occurrence: EventOccurrence): Date {
  const opensAt = new Date(occurrence.createdAt);
  opensAt.setHours(opensAt.getHours() + event.earlyAccessHours);
  return opensAt;
}

export function canBookNow(
  event: EventSeries,
  occurrence: EventOccurrence,
  opts: { isMember: boolean; earlyAccessEnabled: boolean; now?: Date },
): boolean {
  if (!opts.earlyAccessEnabled || opts.isMember) return true;
  const now = opts.now ?? new Date();
  return now >= publicBookingOpensAt(event, occurrence);
}

export type AvailabilityKind = "available" | "low" | "soldOut";

export type Availability = {
  confirmedCount: number;
  capacity: number;
  remaining: number;
  label: string;
  kind: AvailabilityKind;
};

// "Low" kicks in at <=5 spots left, or under 20% remaining for larger
// events (capacity > 25) — so a 100-person event still reads as "low" at
// a meaningful number of spots, not just the last 5.
export function availabilityFor(
  event: EventSeries,
  occurrence: EventOccurrence,
  bookings: Booking[],
): Availability {
  const capacity = effectiveCapacity(event, occurrence);
  const confirmedCount = bookings.filter(
    (b) =>
      b.occurrenceId === occurrence.id &&
      (b.status === "confirmed" || b.status === "checked_in" || b.status === "pending_payment"),
  ).length;
  const remaining = capacity - confirmedCount;
  const isLow =
    remaining > 0 && (capacity > 25 ? remaining < capacity * 0.2 : remaining <= 5);

  let kind: AvailabilityKind = "available";
  let label = "Available";
  if (remaining <= 0) {
    kind = "soldOut";
    label = "Sold out · Join waitlist";
  } else if (isLow) {
    kind = "low";
    label = `Only ${remaining} spot${remaining === 1 ? "" : "s"} left`;
  }
  return { confirmedCount, capacity, remaining, label, kind };
}

export async function getAllBookings(): Promise<Booking[]> {
  if (!isSupabaseConfigured()) return demoBookings();
  const supabase = createClient();
  const { data } = await supabase.from("bookings").select("*");
  return (data ?? []).map(rowToBooking);
}

export async function getBookingsForUser(userId: string): Promise<Booking[]> {
  const all = await getAllBookings();
  return all.filter((b) => b.userId === userId);
}

export async function getBookingsForOccurrence(occurrenceId: string): Promise<Booking[]> {
  const all = await getAllBookings();
  return all.filter((b) => b.occurrenceId === occurrenceId);
}

function rowToBooking(b: Record<string, unknown>): Booking {
  return {
    id: b.id as string,
    occurrenceId: b.occurrence_id as string,
    userId: b.user_id as string,
    status: b.status as Booking["status"],
    qrToken: b.qr_token as string,
    guestCount: b.guest_count as number,
    isFirstVisit: Boolean(b.is_first_visit),
    amountDueCents: (b.amount_due_cents as number) ?? null,
    waitlistPosition: (b.waitlist_position as number) ?? null,
    offerExpiresAt: (b.offer_expires_at as string) ?? null,
    bookedAt: b.booked_at as string,
    cancelledAt: (b.cancelled_at as string) ?? null,
    checkedInAt: (b.checked_in_at as string) ?? null,
  };
}

export function hasVisitedSeries(userId: string, eventId: string, bookings: Booking[], events: EventSeries[]): boolean {
  const occurrenceIds = new Set(
    events.find((e) => e.id === eventId)?.occurrences.map((o) => o.id) ?? [],
  );
  return bookings.some(
    (b) =>
      b.userId === userId &&
      occurrenceIds.has(b.occurrenceId) &&
      (b.status === "confirmed" || b.status === "checked_in" || b.status === "no_show"),
  );
}

export async function createBooking(args: {
  occurrenceId: string;
  userId: string;
  spots: number;
  isFirstVisit: boolean;
}): Promise<{ ok: boolean; booking?: Booking; message?: string }> {
  const { occurrenceId, userId, spots, isFirstVisit } = args;

  if (!isSupabaseConfigured()) {
    const bookings = demoBookings();
    if (bookings.some((b) => b.occurrenceId === occurrenceId && b.userId === userId && b.status !== "cancelled")) {
      return { ok: false, message: "You've already got a booking for this date." };
    }
    const events = demoEvents();
    const event = events.flatMap((e) => e.occurrences.map((o) => ({ e, o }))).find(({ o }) => o.id === occurrenceId);
    if (!event) return { ok: false, message: "That event couldn't be found." };
    const { remaining } = availabilityFor(event.e, event.o, bookings);
    const waitlisted = bookings.filter((b) => b.occurrenceId === occurrenceId && b.status === "waitlisted");

    const booking: Booking = {
      id: crypto.randomUUID(),
      occurrenceId,
      userId,
      status: remaining >= spots ? "confirmed" : "waitlisted",
      qrToken: crypto.randomUUID(),
      guestCount: Math.max(0, spots - 1),
      isFirstVisit,
      amountDueCents: null,
      waitlistPosition: remaining >= spots ? null : waitlisted.length + 1,
      offerExpiresAt: null,
      bookedAt: new Date().toISOString(),
      cancelledAt: null,
      checkedInAt: null,
    };
    bookings.push(booking);
    saveDemoBookings(bookings);
    return { ok: true, booking };
  }

  const supabase = createClient();
  const { data: existing } = await supabase
    .from("bookings")
    .select("id")
    .eq("occurrence_id", occurrenceId)
    .eq("user_id", userId)
    .neq("status", "cancelled")
    .maybeSingle();
  if (existing) return { ok: false, message: "You've already got a booking for this date." };

  const { data: inserted, error } = await supabase
    .from("bookings")
    .insert({ occurrence_id: occurrenceId, user_id: userId, guest_count: Math.max(0, spots - 1), is_first_visit: isFirstVisit })
    .select()
    .single();
  if (error || !inserted) return { ok: false, message: error?.message ?? "Something went wrong." };
  return { ok: true, booking: rowToBooking(inserted) };
}

// A paid-access booking: holds its spot like a confirmed one, but starts as
// "pending_payment" until an admin confirms the money actually arrived (see
// the admin pending-payments screen and confirmBookingPayment below).
export async function createPaidBooking(args: {
  occurrenceId: string;
  userId: string;
  spots: number;
  unitAmountCents: number;
}): Promise<{ ok: boolean; booking?: Booking; message?: string }> {
  const { occurrenceId, userId, spots, unitAmountCents } = args;
  const amountDueCents = unitAmountCents * spots;

  if (!isSupabaseConfigured()) {
    const bookings = demoBookings();
    if (bookings.some((b) => b.occurrenceId === occurrenceId && b.userId === userId && b.status !== "cancelled")) {
      return { ok: false, message: "You've already got a booking for this date." };
    }
    const booking: Booking = {
      id: crypto.randomUUID(),
      occurrenceId,
      userId,
      status: "pending_payment",
      qrToken: crypto.randomUUID(),
      guestCount: Math.max(0, spots - 1),
      isFirstVisit: false,
      amountDueCents,
      waitlistPosition: null,
      offerExpiresAt: null,
      bookedAt: new Date().toISOString(),
      cancelledAt: null,
      checkedInAt: null,
    };
    bookings.push(booking);
    saveDemoBookings(bookings);
    return { ok: true, booking };
  }

  const supabase = createClient();
  const { data: existing } = await supabase
    .from("bookings")
    .select("id")
    .eq("occurrence_id", occurrenceId)
    .eq("user_id", userId)
    .neq("status", "cancelled")
    .maybeSingle();
  if (existing) return { ok: false, message: "You've already got a booking for this date." };

  const { data: inserted, error } = await supabase
    .from("bookings")
    .insert({
      occurrence_id: occurrenceId,
      user_id: userId,
      status: "pending_payment",
      guest_count: Math.max(0, spots - 1),
      is_first_visit: false,
      amount_due_cents: amountDueCents,
    })
    .select()
    .single();
  if (error || !inserted) return { ok: false, message: error?.message ?? "Something went wrong." };
  return { ok: true, booking: rowToBooking(inserted) };
}

// Admin action: the money has actually arrived — activate the booking.
export async function confirmBookingPayment(bookingId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) {
    const bookings = demoBookings();
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false };
    booking.status = "confirmed";
    saveDemoBookings(bookings);
    return { ok: true };
  }
  const supabase = createClient();
  const { error } = await supabase.from("bookings").update({ status: "confirmed" }).eq("id", bookingId);
  return { ok: !error };
}

async function offerNextWaitlisted(occurrenceId: string, bookings: Booking[]) {
  const waiting = bookings
    .filter((b) => b.occurrenceId === occurrenceId && b.status === "waitlisted")
    .sort((a, b) => (a.waitlistPosition ?? 0) - (b.waitlistPosition ?? 0));
  const next = waiting[0];
  if (!next) return;
  next.status = "waitlist_offered";
  next.offerExpiresAt = new Date(Date.now() + OFFER_WINDOW_HOURS * 60 * 60 * 1000).toISOString();
}

export async function cancelBooking(bookingId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) {
    const bookings = demoBookings();
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false };
    const wasConfirmed = booking.status === "confirmed";
    booking.status = "cancelled";
    booking.cancelledAt = new Date().toISOString();
    if (wasConfirmed) {
      await offerNextWaitlisted(booking.occurrenceId, bookings);
    }
    renumberWaitlist(booking.occurrenceId, bookings);
    saveDemoBookings(bookings);
    return { ok: true };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
    .eq("id", bookingId);
  return { ok: !error };
}

function renumberWaitlist(occurrenceId: string, bookings: Booking[]) {
  const waiting = bookings
    .filter((b) => b.occurrenceId === occurrenceId && b.status === "waitlisted")
    .sort((a, b) => new Date(a.bookedAt).getTime() - new Date(b.bookedAt).getTime());
  waiting.forEach((b, i) => {
    b.waitlistPosition = i + 1;
  });
}

export async function acceptWaitlistOffer(bookingId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) {
    const bookings = demoBookings();
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking || booking.status !== "waitlist_offered") return { ok: false };
    booking.status = "confirmed";
    booking.waitlistPosition = null;
    booking.offerExpiresAt = null;
    saveDemoBookings(bookings);
    return { ok: true };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("bookings")
    .update({ status: "confirmed", waitlist_position: null, offer_expires_at: null })
    .eq("id", bookingId);
  return { ok: !error };
}

// Resolves any waitlist offers on this occurrence that expired without a
// response, passing the spot along — call before displaying an
// occurrence's availability/waitlist state.
export async function resolveExpiredOffers(occurrenceId: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    const bookings = demoBookings();
    let changed = false;
    for (const b of bookings) {
      if (
        b.occurrenceId === occurrenceId &&
        b.status === "waitlist_offered" &&
        b.offerExpiresAt &&
        new Date(b.offerExpiresAt).getTime() < Date.now()
      ) {
        b.status = "cancelled";
        b.cancelledAt = new Date().toISOString();
        changed = true;
      }
    }
    if (changed) {
      await offerNextWaitlisted(occurrenceId, bookings);
      renumberWaitlist(occurrenceId, bookings);
      saveDemoBookings(bookings);
    }
    return;
  }
  const supabase = createClient();
  const { data: expired } = await supabase
    .from("bookings")
    .select("id")
    .eq("occurrence_id", occurrenceId)
    .eq("status", "waitlist_offered")
    .lt("offer_expires_at", new Date().toISOString());
  if (expired && expired.length > 0) {
    await supabase
      .from("bookings")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .in(
        "id",
        expired.map((e) => e.id),
      );
    // The next booking's offer is picked up on next read in demo mode;
    // a live project should drive this from a scheduled function instead
    // of a client read, since nobody may ever load this occurrence again.
  }
}

export async function markCheckedIn(bookingId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) {
    const bookings = demoBookings();
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false };
    booking.status = "checked_in";
    booking.checkedInAt = new Date().toISOString();
    saveDemoBookings(bookings);
    return { ok: true };
  }
  const supabase = createClient();
  const { error } = await supabase
    .from("bookings")
    .update({ status: "checked_in", checked_in_at: new Date().toISOString() })
    .eq("id", bookingId);
  return { ok: !error };
}

export async function markNoShow(bookingId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) {
    const bookings = demoBookings();
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false };
    booking.status = "no_show";
    saveDemoBookings(bookings);
    return { ok: true };
  }
  const supabase = createClient();
  const { error } = await supabase.from("bookings").update({ status: "no_show" }).eq("id", bookingId);
  return { ok: !error };
}

export async function createEvent(event: Omit<EventSeries, "id" | "occurrences">, occurrenceStartsAt: string[]): Promise<{ ok: boolean; message?: string }> {
  if (!isSupabaseConfigured()) {
    const events = demoEvents();
    if (events.some((e) => e.slug === event.slug)) {
      return { ok: false, message: "An event with that URL slug already exists." };
    }
    const id = crypto.randomUUID();
    const newEvent: EventSeries = {
      ...event,
      id,
      occurrences: occurrenceStartsAt.map((startsAt) => ({
        id: crypto.randomUUID(),
        eventId: id,
        startsAt,
        endsAt: null,
        capacity: null,
        createdAt: new Date().toISOString(),
      })),
    };
    events.push(newEvent);
    writeJson(EVENTS_KEY, events);
    return { ok: true };
  }
  const supabase = createClient();
  const { data: inserted, error } = await supabase
    .from("events")
    .insert({
      slug: event.slug,
      title: event.title,
      subtitle: event.subtitle,
      description: event.description,
      category: event.category,
      access_type: event.accessType,
      hero_image_url: event.heroImageUrl,
      location_name: event.locationName,
      location_maps_url: event.locationMapsUrl,
      ticket_price_cents: event.ticketPriceCents,
      member_price_cents: event.memberPriceCents,
      drop_in_price_cents: event.dropInPriceCents,
      capacity: event.capacity,
      cancellation_hours: event.cancellationHours,
      early_access_hours: event.earlyAccessHours,
    })
    .select()
    .single();
  if (error || !inserted) return { ok: false, message: error?.message };
  const { error: occError } = await supabase.from("event_occurrences").insert(
    occurrenceStartsAt.map((startsAt) => ({ event_id: inserted.id, starts_at: startsAt })),
  );
  if (occError) return { ok: false, message: occError.message };
  return { ok: true };
}

export type BookingAction =
  | { kind: "free_rsvp"; label: string }
  | { kind: "paid_stub"; label: string; amountCents: number }
  | { kind: "members_only_block" }
  | { kind: "sign_up_required" };

export function resolveBookingAction(
  event: EventSeries,
  isLoggedIn: boolean,
  viewerIsMember: boolean,
  hasVisitedBefore: boolean,
): BookingAction {
  if (!isLoggedIn) return { kind: "sign_up_required" };
  switch (event.accessType) {
    case "free_rsvp":
      return { kind: "free_rsvp", label: "Free" };
    case "first_one_free":
      if (!hasVisitedBefore) return { kind: "free_rsvp", label: "Free — your first visit" };
      if (viewerIsMember) return { kind: "free_rsvp", label: "Free for members" };
      return {
        kind: "paid_stub",
        label: `${formatCents(event.dropInPriceCents ?? 0)} drop-in`,
        amountCents: event.dropInPriceCents ?? 0,
      };
    case "members_go_free":
      if (viewerIsMember) return { kind: "free_rsvp", label: "Free for members" };
      return {
        kind: "paid_stub",
        label: formatCents(event.ticketPriceCents ?? 0),
        amountCents: event.ticketPriceCents ?? 0,
      };
    case "member_price":
      if (viewerIsMember) {
        return {
          kind: "paid_stub",
          label: `${formatCents(event.memberPriceCents ?? 0)} member price`,
          amountCents: event.memberPriceCents ?? 0,
        };
      }
      return {
        kind: "paid_stub",
        label: formatCents(event.ticketPriceCents ?? 0),
        amountCents: event.ticketPriceCents ?? 0,
      };
    case "members_only":
      if (viewerIsMember) return { kind: "free_rsvp", label: "Included for members" };
      return { kind: "members_only_block" };
  }
}

export interface GuestListEntry {
  userId: string;
  firstName: string;
  photoUrl: string | null;
  age: number | null;
}

function ageFromDobString(dob: string | undefined): number | null {
  if (!dob) return null;
  const [y, m, d] = dob.split("-").map(Number);
  const dobDate = new Date(y, m - 1, d);
  const today = new Date();
  let age = today.getFullYear() - dobDate.getFullYear();
  if (
    today.getMonth() < dobDate.getMonth() ||
    (today.getMonth() === dobDate.getMonth() && today.getDate() < dobDate.getDate())
  ) {
    age -= 1;
  }
  return age;
}

export async function getGuestList(occurrenceId: string, bookings: Booking[]): Promise<GuestListEntry[]> {
  const attendeeIds = bookings
    .filter((b) => b.occurrenceId === occurrenceId && (b.status === "confirmed" || b.status === "checked_in"))
    .map((b) => b.userId);

  if (!isSupabaseConfigured()) {
    const raw = readJson<Record<string, Record<string, unknown>>>("cg_demo_profiles", {});
    return attendeeIds
      .map((id) => [id, raw[id]] as const)
      .filter((pair): pair is [string, Record<string, unknown>] => Boolean(pair[1]) && pair[1].guestListVisible !== false)
      .map(([id, p]) => ({
        userId: id,
        firstName: String(p.firstName ?? ""),
        photoUrl: (p.photoPreviewUrl as string) ?? null,
        age: ageFromDobString(
          p.dobYear && p.dobMonth && p.dobDay
            ? `${p.dobYear}-${String(p.dobMonth).padStart(2, "0")}-${String(p.dobDay).padStart(2, "0")}`
            : undefined,
        ),
      }));
  }

  const supabase = createClient();
  const { data } = await supabase.from("event_guest_lists").select("*").eq("occurrence_id", occurrenceId);
  return (data ?? []).map((row) => ({
    userId: row.user_id,
    firstName: row.first_name,
    photoUrl: row.photo_url,
    age: row.age,
  }));
}

// The public subset of another member's profile — exactly what the
// `public_profiles` view exposes in real mode (never sexuality, religion,
// relationship status, dob, whatsapp, why-joined, or hoping-to-meet).
export interface PublicProfile {
  id: string;
  firstName: string;
  photoUrl: string | null;
  age: number | null;
  country: string;
  bringsToRio: string;
  howLongInRio: string;
  interests: string[];
  languageEn: string | null;
  languagePt: string | null;
  bio: string;
  instagram: string | null;
}

export async function getPublicProfile(userId: string): Promise<PublicProfile | null> {
  if (!isSupabaseConfigured()) {
    const raw = readJson<Record<string, Record<string, unknown>>>("cg_demo_profiles", {});
    const p = raw[userId];
    if (!p || p.guestListVisible === false) return null;
    return {
      id: userId,
      firstName: String(p.firstName ?? ""),
      photoUrl: (p.photoPreviewUrl as string) ?? null,
      age: ageFromDobString(
        p.dobYear && p.dobMonth && p.dobDay
          ? `${p.dobYear}-${String(p.dobMonth).padStart(2, "0")}-${String(p.dobDay).padStart(2, "0")}`
          : undefined,
      ),
      country: String(p.country ?? ""),
      bringsToRio: String(p.bringsToRio ?? ""),
      howLongInRio: String(p.howLongInRio ?? ""),
      interests: (p.interests as string[]) ?? [],
      languageEn: (p.languageEn as string) ?? null,
      languagePt: (p.languagePt as string) ?? null,
      bio: String(p.bio ?? ""),
      instagram: p.instagramVisible ? String(p.instagram ?? "") || null : null,
    };
  }

  const supabase = createClient();
  const { data } = await supabase.from("public_profiles").select("*").eq("id", userId).maybeSingle();
  if (!data || data.guest_list_visible === false) return null;
  return {
    id: data.id,
    firstName: data.first_name,
    photoUrl: data.photo_url,
    age: data.age,
    country: data.country,
    bringsToRio: data.brings_to_rio,
    howLongInRio: data.how_long_in_rio,
    interests: data.interests ?? [],
    languageEn: data.language_en,
    languagePt: data.language_pt,
    bio: data.bio,
    instagram: data.instagram,
  };
}

export async function findBookingByToken(token: string): Promise<Booking | null> {
  const all = await getAllBookings();
  return all.find((b) => b.qrToken === token || b.qrToken.startsWith(token)) ?? null;
}

export interface AdminProfileRow {
  id: string;
  firstName: string;
  email: string;
  isMember: boolean;
  isAdmin: boolean;
}

export async function getAllProfilesForAdmin(): Promise<AdminProfileRow[]> {
  if (!isSupabaseConfigured()) {
    const profiles = readJson<Record<string, Record<string, unknown>>>("cg_demo_profiles", {});
    const members = readJson<Record<string, boolean>>("cg_demo_members", {});
    return Object.entries(profiles).map(([id, p]) => ({
      id,
      firstName: String(p.firstName ?? ""),
      email: String(p.email ?? ""),
      isMember: Boolean(members[id]),
      isAdmin: false,
    }));
  }
  const supabase = createClient();
  const { data } = await supabase.from("profiles").select("id, first_name, is_member, is_admin");
  return (data ?? []).map((p) => ({
    id: p.id,
    firstName: p.first_name,
    email: "",
    isMember: Boolean(p.is_member),
    isAdmin: Boolean(p.is_admin),
  }));
}

export async function setMemberStatus(userId: string, value: boolean): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) {
    const members = readJson<Record<string, boolean>>("cg_demo_members", {});
    members[userId] = value;
    writeJson("cg_demo_members", members);
    return { ok: true };
  }
  const supabase = createClient();
  const { error } = await supabase.from("profiles").update({ is_member: value }).eq("id", userId);
  return { ok: !error };
}
