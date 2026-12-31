"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import {
  CATEGORY_LABELS,
  formatCents,
  type EventCategory,
  type EventAccessType,
  type EventSeries,
  type Booking,
} from "@/lib/events-data";
import { formatEventDateTime } from "@/lib/format-date";
import {
  getEvents,
  getAllBookings,
  createEvent,
  markCheckedIn,
  markNoShow,
  confirmBookingPayment,
  findBookingByToken,
  getAllProfilesForAdmin,
  setMemberStatus,
  isAdmin,
  isAdminDemo,
  setAdminDemo,
  type AdminProfileRow,
} from "@/lib/events-client";
import {
  getPendingMemberships,
  confirmMembership,
  getMembershipTierSettings,
  updateMembershipTierSettings,
  type PendingMembershipRow,
} from "@/lib/membership-client";
import { type MembershipTierSettings } from "@/lib/membership-data";
import { getCurrentUser, isSupabaseConfigured } from "@/lib/onboarding-client";

const MEMBERSHIP_TIER_LABELS: Record<string, string> = {
  founding_lifetime: "Founding Member (lifetime)",
  early: "Grounds Pass — early rate",
  standard: "Grounds Pass",
};

const ACCESS_TYPES: { value: EventAccessType; label: string }[] = [
  { value: "free_rsvp", label: "Free RSVP" },
  { value: "first_one_free", label: "First one free" },
  { value: "members_go_free", label: "Members go free" },
  { value: "member_price", label: "Member price" },
  { value: "members_only", label: "Members only" },
];

const CATEGORIES: EventCategory[] = ["move", "work", "eat", "play", "celebrate"];

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [events, setEvents] = useState<EventSeries[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [profiles, setProfiles] = useState<AdminProfileRow[]>([]);
  const [pendingMemberships, setPendingMemberships] = useState<PendingMembershipRow[]>([]);
  const [tierSettings, setTierSettings] = useState<MembershipTierSettings | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [checkInCode, setCheckInCode] = useState("");
  const [checkInMessage, setCheckInMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [e, b, p, pm, ts] = await Promise.all([
      getEvents(),
      getAllBookings(),
      getAllProfilesForAdmin(),
      getPendingMemberships(),
      getMembershipTierSettings(),
    ]);
    setEvents(e);
    setBookings(b);
    setProfiles(p);
    setPendingMemberships(pm);
    setTierSettings(ts);
  }, []);

  useEffect(() => {
    (async () => {
      const user = await getCurrentUser();
      const ok = user ? await isAdmin(user.id) : false;
      setAllowed(ok);
      setChecking(false);
      if (ok) await load();
    })();
  }, [load]);

  if (checking) {
    return (
      <div className="min-h-dvh">
        <PageHeader />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="min-h-dvh px-6">
        <PageHeader />
        <p className="text-ink-dim mt-8 text-center">This area is for Common Ground admins only.</p>
        {!isSupabaseConfigured() && (
          <button
            type="button"
            onClick={() => {
              setAdminDemo(true);
              window.location.reload();
            }}
            className="bg-accent text-bg mt-4 block w-full rounded-full py-3 text-center font-semibold"
          >
            Enable admin mode (demo only)
          </button>
        )}
        <Link href="/" className="text-accent mt-4 block text-center font-semibold">
          ← Back to Events
        </Link>
      </div>
    );
  }

  async function handleCheckIn() {
    setCheckInMessage(null);
    const booking = await findBookingByToken(checkInCode.trim());
    if (!booking) {
      setCheckInMessage("No ticket found with that code.");
      return;
    }
    if (booking.status === "checked_in") {
      setCheckInMessage("Already checked in.");
      return;
    }
    if (booking.status !== "confirmed") {
      setCheckInMessage(`This ticket isn't a confirmed booking (status: ${booking.status}).`);
      return;
    }
    await markCheckedIn(booking.id);
    setCheckInMessage("Checked in ✓");
    setCheckInCode("");
    await load();
  }

  return (
    <div className="min-h-dvh px-6 pb-16">
      <PageHeader />
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl">Admin</h1>
        {!isSupabaseConfigured() && (
          <button
            type="button"
            onClick={() => {
              setAdminDemo(!isAdminDemo());
              window.location.reload();
            }}
            className="text-ink-dim text-xs underline"
          >
            Exit admin mode
          </button>
        )}
      </div>

      <section className="mt-6">
        <h2 className="font-display text-2xl">Check in a ticket</h2>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            placeholder="Paste or type the ticket code"
            value={checkInCode}
            onChange={(e) => setCheckInCode(e.target.value)}
            className="border-line bg-card flex-1 rounded-xl border px-4 py-3 text-sm"
          />
          <button
            type="button"
            onClick={handleCheckIn}
            className="bg-accent text-bg rounded-xl px-4 py-3 text-sm font-semibold"
          >
            Check in
          </button>
        </div>
        {checkInMessage && <p className="text-accent mt-2 text-sm">{checkInMessage}</p>}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl">Settings</h2>
        <div className="border-line bg-card mt-3 flex items-center justify-between gap-3 rounded-xl border p-4">
          <div>
            <p className="text-sm font-semibold">Members&apos; early access</p>
            <p className="text-ink-dim mt-0.5 text-xs">
              When on, members can book each event before everyone else (set per-event, 48h by
              default). Off at launch — turn on once there&apos;s an actual base of members for
              &quot;early&quot; to mean anything.
            </p>
          </div>
          <button
            type="button"
            disabled={!tierSettings}
            onClick={async () => {
              if (!tierSettings) return;
              const next = { ...tierSettings, earlyAccessEnabled: !tierSettings.earlyAccessEnabled };
              setTierSettings(next);
              await updateMembershipTierSettings(next);
            }}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
              tierSettings?.earlyAccessEnabled ? "bg-accent text-bg" : "border-line border"
            }`}
          >
            {tierSettings?.earlyAccessEnabled ? "On" : "Off"}
          </button>
        </div>
      </section>

      <PendingPaymentsSection
        events={events}
        bookings={bookings}
        profiles={profiles}
        pendingMemberships={pendingMemberships}
        onChanged={load}
      />

      <CreateEventForm onCreated={load} />

      <section className="mt-8">
        <h2 className="font-display text-2xl">Events</h2>
        <div className="mt-3 flex flex-col gap-3">
          {events.map((event) => (
            <div key={event.id} className="border-line bg-card rounded-2xl border p-4">
              <button
                type="button"
                className="flex w-full items-center justify-between text-left"
                onClick={() => setExpandedEventId(expandedEventId === event.id ? null : event.id)}
              >
                <div>
                  <p className="font-semibold">{event.title}</p>
                  <p className="text-ink-dim text-xs">
                    {CATEGORY_LABELS[event.category]} · {ACCESS_TYPES.find((a) => a.value === event.accessType)?.label}
                  </p>
                </div>
                <span className="text-ink-dim">{expandedEventId === event.id ? "−" : "+"}</span>
              </button>

              {expandedEventId === event.id && (
                <div className="mt-3 flex flex-col gap-3">
                  {event.occurrences.map((occ) => {
                    const occBookings = bookings.filter((b) => b.occurrenceId === occ.id);
                    return (
                      <div key={occ.id} className="border-line rounded-xl border p-3">
                        <p className="text-sm font-semibold">{formatEventDateTime(occ.startsAt)}</p>
                        {occBookings.length === 0 && <p className="text-ink-dim mt-1 text-xs">No bookings yet.</p>}
                        <div className="mt-2 flex flex-col gap-2">
                          {occBookings.map((b) => (
                            <div key={b.id} className="flex items-center justify-between gap-2 text-xs">
                              <span className="text-ink-dim">
                                {b.userId.slice(0, 12)}… · {b.status}
                                {b.waitlistPosition ? ` (#${b.waitlistPosition})` : ""}
                              </span>
                              <div className="flex gap-1.5">
                                {b.status === "confirmed" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await markCheckedIn(b.id);
                                        await load();
                                      }}
                                      className="border-line rounded-full border px-2.5 py-1 font-semibold"
                                    >
                                      Check in
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await markNoShow(b.id);
                                        await load();
                                      }}
                                      className="border-line rounded-full border px-2.5 py-1 font-semibold"
                                    >
                                      No-show
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl">Members</h2>
        <div className="mt-3 flex flex-col gap-2">
          {profiles.length === 0 && <p className="text-ink-dim text-sm">No members have signed up yet.</p>}
          {profiles.map((p) => (
            <div key={p.id} className="border-line bg-card flex items-center justify-between rounded-xl border p-3">
              <div>
                <p className="text-sm font-semibold">{p.firstName || p.id.slice(0, 10)}</p>
                {p.email && <p className="text-ink-dim text-xs">{p.email}</p>}
              </div>
              <button
                type="button"
                onClick={async () => {
                  await setMemberStatus(p.id, !p.isMember);
                  await load();
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  p.isMember ? "bg-accent text-bg" : "border-line border"
                }`}
              >
                {p.isMember ? "Member ✓" : "Make member"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function CreateEventForm({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<EventCategory>("move");
  const [accessType, setAccessType] = useState<EventAccessType>("free_rsvp");
  const [locationName, setLocationName] = useState("");
  const [capacity, setCapacity] = useState(20);
  const [ticketPrice, setTicketPrice] = useState("");
  const [memberPrice, setMemberPrice] = useState("");
  const [dropInPrice, setDropInPrice] = useState("");
  const [description, setDescription] = useState("");
  const [occurrenceLocal, setOccurrenceLocal] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function handleCreate() {
    if (!title.trim() || !slug.trim() || !occurrenceLocal) {
      setMessage("Title, slug, and at least one date are required.");
      return;
    }
    const result = await createEvent(
      {
        slug: slug.trim(),
        title: title.trim(),
        subtitle: null,
        description: description || null,
        category,
        accessType,
        heroImageUrl: null,
        locationName: locationName || null,
        locationMapsUrl: null,
        ticketPriceCents: ticketPrice ? Math.round(Number(ticketPrice) * 100) : null,
        memberPriceCents: memberPrice ? Math.round(Number(memberPrice) * 100) : null,
        dropInPriceCents: dropInPrice ? Math.round(Number(dropInPrice) * 100) : null,
        capacity,
        cancellationHours: 24,
        earlyAccessHours: 48,
      },
      [new Date(occurrenceLocal).toISOString()],
    );
    if (!result.ok) {
      setMessage(result.message ?? "Something went wrong.");
      return;
    }
    setMessage("Event created ✓");
    setTitle("");
    setSlug("");
    setOccurrenceLocal("");
    onCreated();
  }

  return (
    <section className="mt-8">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="font-display flex w-full items-center justify-between text-2xl"
      >
        Create event <span className="text-ink-dim text-lg">{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-2.5">
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border-line bg-card rounded-xl border px-4 py-2.5 text-sm"
          />
          <input
            placeholder="URL slug (e.g. beach-day)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="border-line bg-card rounded-xl border px-4 py-2.5 text-sm"
          />
          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory)}
              className="border-line bg-card flex-1 rounded-xl border px-4 py-2.5 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
            <select
              value={accessType}
              onChange={(e) => setAccessType(e.target.value as EventAccessType)}
              className="border-line bg-card flex-1 rounded-xl border px-4 py-2.5 text-sm"
            >
              {ACCESS_TYPES.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          <input
            placeholder="Location"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            className="border-line bg-card rounded-xl border px-4 py-2.5 text-sm"
          />
          <input
            type="datetime-local"
            value={occurrenceLocal}
            onChange={(e) => setOccurrenceLocal(e.target.value)}
            className="border-line bg-card rounded-xl border px-4 py-2.5 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Capacity"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="border-line bg-card flex-1 rounded-xl border px-4 py-2.5 text-sm"
            />
          </div>
          {(accessType === "members_go_free" || accessType === "member_price") && (
            <input
              type="number"
              placeholder="Ticket price (R$)"
              value={ticketPrice}
              onChange={(e) => setTicketPrice(e.target.value)}
              className="border-line bg-card rounded-xl border px-4 py-2.5 text-sm"
            />
          )}
          {accessType === "member_price" && (
            <input
              type="number"
              placeholder="Member price (R$)"
              value={memberPrice}
              onChange={(e) => setMemberPrice(e.target.value)}
              className="border-line bg-card rounded-xl border px-4 py-2.5 text-sm"
            />
          )}
          {accessType === "first_one_free" && (
            <input
              type="number"
              placeholder="Drop-in price after first visit (R$)"
              value={dropInPrice}
              onChange={(e) => setDropInPrice(e.target.value)}
              className="border-line bg-card rounded-xl border px-4 py-2.5 text-sm"
            />
          )}
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="border-line bg-card rounded-xl border px-4 py-2.5 text-sm"
          />
          {message && <p className="text-accent text-sm">{message}</p>}
          <button
            type="button"
            onClick={handleCreate}
            className="bg-accent text-bg rounded-full py-3 text-sm font-semibold"
          >
            Create event
          </button>
        </div>
      )}
    </section>
  );
}

interface PendingBookingRow {
  booking: Booking;
  event: EventSeries;
  occurrence: EventSeries["occurrences"][number];
  firstName: string;
}

function PendingPaymentsSection({
  events,
  bookings,
  profiles,
  pendingMemberships,
  onChanged,
}: {
  events: EventSeries[];
  bookings: Booking[];
  profiles: AdminProfileRow[];
  pendingMemberships: PendingMembershipRow[];
  onChanged: () => void;
}) {
  const pendingBookings: PendingBookingRow[] = bookings
    .filter((b) => b.status === "pending_payment")
    .flatMap((booking) => {
      const event = events.find((e) => e.occurrences.some((o) => o.id === booking.occurrenceId));
      const occurrence = event?.occurrences.find((o) => o.id === booking.occurrenceId);
      if (!event || !occurrence) return [];
      const firstName = profiles.find((p) => p.id === booking.userId)?.firstName || booking.userId.slice(0, 10);
      return [{ booking, event, occurrence, firstName }];
    });

  const nothingPending = pendingMemberships.length === 0 && pendingBookings.length === 0;

  return (
    <section className="mt-8">
      <h2 className="font-display text-2xl">Pending payments</h2>
      {nothingPending && <p className="text-ink-dim mt-2 text-sm">Nothing waiting on confirmation.</p>}

      <div className="mt-3 flex flex-col gap-2">
        {pendingMemberships.map(({ membership, firstName }) => (
          <div
            key={membership.id}
            className="border-line bg-card flex items-center justify-between gap-3 rounded-xl border p-3"
          >
            <div>
              <p className="text-sm font-semibold">
                {firstName} — {MEMBERSHIP_TIER_LABELS[membership.tier] ?? membership.tier}
              </p>
              <p className="text-ink-dim text-xs">{formatCents(membership.priceCents)}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await confirmMembership(membership.id);
                onChanged();
              }}
              className="bg-accent text-bg shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold"
            >
              Confirm
            </button>
          </div>
        ))}

        {pendingBookings.map(({ booking, event, occurrence, firstName }) => (
          <div
            key={booking.id}
            className="border-line bg-card flex items-center justify-between gap-3 rounded-xl border p-3"
          >
            <div>
              <p className="text-sm font-semibold">
                {firstName} — {event.title}
              </p>
              <p className="text-ink-dim text-xs">
                {formatCents(booking.amountDueCents ?? 0)} · {formatEventDateTime(occurrence.startsAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await confirmBookingPayment(booking.id);
                onChanged();
              }}
              className="bg-accent text-bg shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold"
            >
              Confirm
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
