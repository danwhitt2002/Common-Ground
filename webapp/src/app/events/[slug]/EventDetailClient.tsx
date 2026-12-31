"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import BottomSheet from "@/components/BottomSheet";
import CheckoutScreen from "@/components/CheckoutScreen";
import AttendeePhotoStack from "@/components/events/AttendeePhotoStack";
import {
  CATEGORY_BADGE_CLASSES,
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  type EventSeries,
  type Booking,
} from "@/lib/events-data";
import { formatEventDate, formatEventDateTime } from "@/lib/format-date";
import {
  getEventBySlug,
  getAllBookings,
  availabilityFor,
  resolveExpiredOffers,
  hasVisitedSeries,
  resolveBookingAction,
  createBooking,
  createPaidBooking,
  cancelBooking,
  getGuestList,
  isMember,
  publicBookingOpensAt,
  canBookNow,
  type GuestListEntry,
} from "@/lib/events-client";
import { getCurrentUser, type CurrentUser } from "@/lib/onboarding-client";
import { getMembershipTierSettings } from "@/lib/membership-client";
import { useLanguage } from "@/lib/i18n";

export default function EventDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const { t, tOption } = useLanguage();

  const [event, setEvent] = useState<EventSeries | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [viewerIsMember, setViewerIsMember] = useState(false);
  const [earlyAccessEnabled, setEarlyAccessEnabled] = useState(false);
  const [now, setNow] = useState(0);
  const [selectedOccurrenceId, setSelectedOccurrenceId] = useState<string | null>(null);
  const [spots, setSpots] = useState(1);
  const [guestList, setGuestList] = useState<GuestListEntry[]>([]);
  const [guestSheetOpen, setGuestSheetOpen] = useState(false);
  const [guestPreviewOpen, setGuestPreviewOpen] = useState(false);
  const [becomeMemberOpen, setBecomeMemberOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [upcomingOccurrences, setUpcomingOccurrences] = useState<EventSeries["occurrences"]>([]);

  const load = useCallback(async () => {
    const ev = await getEventBySlug(slug);
    if (!ev) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    for (const occ of ev.occurrences) {
      await resolveExpiredOffers(occ.id);
    }
    const all = await getAllBookings();
    const relevant = all.filter((b) => ev.occurrences.some((o) => o.id === b.occurrenceId));
    setEvent(ev);
    setBookings(relevant);

    const currentUser = await getCurrentUser();
    setUser(currentUser);
    if (currentUser) setViewerIsMember(await isMember(currentUser.id));
    setEarlyAccessEnabled((await getMembershipTierSettings()).earlyAccessEnabled);
    setNow(Date.now());

    const upcoming = ev.occurrences
      .filter((o) => new Date(o.startsAt).getTime() > Date.now())
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
    setUpcomingOccurrences(upcoming);

    setSelectedOccurrenceId((prev) => {
      if (prev && ev.occurrences.some((o) => o.id === prev)) return prev;
      return (upcoming[0] ?? ev.occurrences[0])?.id ?? null;
    });
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    // One-time async data load on mount/slug change — load() batches its
    // setState calls at the end of each async step, not synchronously here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  useEffect(() => {
    if (!selectedOccurrenceId) return;
    getGuestList(selectedOccurrenceId, bookings).then(setGuestList);
  }, [selectedOccurrenceId, bookings]);

  if (loading) {
    return (
      <div className="min-h-dvh">
        <PageHeader />
      </div>
    );
  }

  if (notFound || !event) {
    return (
      <div className="min-h-dvh px-6">
        <PageHeader />
        <p className="text-ink-dim mt-8 text-center">{t("eventDetail.notFound")}</p>
        <Link href="/" className="text-accent mt-4 block text-center font-semibold">
          {t("eventDetail.backToEvents")}
        </Link>
      </div>
    );
  }

  const selectedOccurrence = event.occurrences.find((o) => o.id === selectedOccurrenceId) ?? null;
  const availability = selectedOccurrence ? availabilityFor(event, selectedOccurrence, bookings) : null;
  const existingBooking = user
    ? bookings.find(
        (b) => b.occurrenceId === selectedOccurrenceId && b.userId === user.id && b.status !== "cancelled",
      )
    : undefined;
  const hasVisitedBefore = user ? hasVisitedSeries(user.id, event.id, bookings, [event]) : false;
  const action = resolveBookingAction(event, Boolean(user), viewerIsMember, hasVisitedBefore);
  const soldOut = Boolean(availability && availability.remaining <= 0);
  const earlyAccessLocked = Boolean(
    selectedOccurrence &&
      (action.kind === "free_rsvp" || action.kind === "paid_stub") &&
      !canBookNow(event, selectedOccurrence, { isMember: viewerIsMember, earlyAccessEnabled, now: new Date(now) }),
  );
  const earlyAccessHoursRemaining = selectedOccurrence
    ? Math.max(1, Math.ceil((publicBookingOpensAt(event, selectedOccurrence).getTime() - now) / 3_600_000))
    : 0;

  if (existingBooking?.status === "pending_payment") {
    return (
      <div className="flex min-h-dvh flex-col pb-10">
        <PageHeader />
        <div className="px-6">
          <Link href="/" className="text-ink-dim">
            {t("common.back")}
          </Link>
          <h1 className="font-display mt-2 text-3xl">{event.title}</h1>
          {selectedOccurrence && (
            <p className="text-ink-dim mt-1 text-sm">{formatEventDateTime(selectedOccurrence.startsAt)}</p>
          )}
        </div>
        <CheckoutScreen
          title={t("eventDetail.ticketSuffix", { title: event.title })}
          amountCents={existingBooking.amountDueCents ?? 0}
          onConfirmPaid={async () => {}}
          onCancel={async () => {
            await cancelBooking(existingBooking.id);
            await load();
          }}
          onDone={load}
        />
      </div>
    );
  }

  async function handleReserve() {
    if (earlyAccessLocked) return;
    if (action.kind === "sign_up_required") {
      router.push("/join");
      return;
    }
    if (action.kind === "members_only_block") {
      setBecomeMemberOpen(true);
      return;
    }
    if (action.kind === "paid_stub") {
      if (!selectedOccurrenceId || !user) return;
      setSubmitting(true);
      setActionMessage(null);
      const result = await createPaidBooking({
        occurrenceId: selectedOccurrenceId,
        userId: user.id,
        spots,
        unitAmountCents: action.amountCents,
      });
      setSubmitting(false);
      if (!result.ok) {
        setActionMessage(result.message ?? t("eventDetail.genericError"));
        return;
      }
      await load();
      return;
    }
    if (!selectedOccurrenceId || !user || !event) return;
    setSubmitting(true);
    setActionMessage(null);
    const result = await createBooking({
      occurrenceId: selectedOccurrenceId,
      userId: user.id,
      spots,
      isFirstVisit: event.accessType === "first_one_free" && !hasVisitedBefore,
    });
    setSubmitting(false);
    if (!result.ok) {
      setActionMessage(result.message ?? t("eventDetail.genericError"));
      return;
    }
    await load();
    setActionMessage(
      result.booking?.status === "waitlisted"
        ? t("eventDetail.waitlistedMessage")
        : t("eventDetail.confirmedMessage"),
    );
  }

  async function handleCancel() {
    if (!existingBooking) return;
    setSubmitting(true);
    await cancelBooking(existingBooking.id);
    setSubmitting(false);
    setActionMessage(t("eventDetail.bookingCancelled"));
    await load();
  }

  const reserveLabel =
    action.kind === "sign_up_required"
      ? t("eventDetail.signUpToBook")
      : action.kind === "members_only_block"
        ? t("common.becomeMember")
        : earlyAccessLocked
          ? t("eventDetail.earlyAccessOpensIn", { hours: earlyAccessHoursRemaining })
          : soldOut
            ? t("eventDetail.joinWaitlist")
            : t("eventDetail.reserveSpot", { label: tOption(action.label) });

  return (
    <div className="flex min-h-dvh flex-col pb-28">
      <PageHeader />
      <div className="px-6">
        <Link href="/" className="text-ink-dim">
          ← Back
        </Link>
      </div>

      <div
        className={`mx-6 mt-4 flex aspect-[16/9] items-center justify-center rounded-2xl text-5xl ${CATEGORY_BADGE_CLASSES[event.category]}`}
      >
        {CATEGORY_ICONS[event.category]}
      </div>

      <div className="px-6">
        <span
          className={`mt-4 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${CATEGORY_BADGE_CLASSES[event.category]}`}
        >
          {CATEGORY_ICONS[event.category]} {tOption(CATEGORY_LABELS[event.category])}
        </span>
        <h1 className="font-display mt-2 text-3xl">{event.title}</h1>
        {event.subtitle && <p className="text-ink-dim mt-1 text-base">{event.subtitle}</p>}

        {upcomingOccurrences.length > 1 && (
          <div className="mt-4 flex gap-2 overflow-x-auto">
            {upcomingOccurrences.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setSelectedOccurrenceId(o.id)}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-sm whitespace-nowrap ${
                  o.id === selectedOccurrenceId ? "border-accent bg-accent/10 text-ink" : "border-line text-ink-dim"
                }`}
              >
                {formatEventDate(o.startsAt)}
              </button>
            ))}
          </div>
        )}

        <div className="border-line bg-card mt-4 rounded-2xl border p-4">
          <p className="text-base font-semibold">
            {selectedOccurrence ? formatEventDateTime(selectedOccurrence.startsAt) : t("eventDetail.datesTbcFull")}
          </p>
          {event.locationName && (
            <p className="text-ink-dim mt-1 text-sm">
              {event.locationMapsUrl ? (
                <a href={event.locationMapsUrl} target="_blank" rel="noopener" className="underline">
                  {event.locationName}
                </a>
              ) : (
                event.locationName
              )}
            </p>
          )}
          {availability && (
            <p
              className={`mt-2 text-sm font-semibold ${
                availability.kind === "soldOut" ? "text-error" : availability.kind === "low" ? "text-accent" : "text-ink-dim"
              }`}
            >
              {availability.kind === "soldOut"
                ? t("common.soldOutWaitlist")
                : availability.kind === "low"
                  ? availability.remaining === 1
                    ? t("common.spotsLeftOne")
                    : t("common.spotsLeftMany", { count: availability.remaining })
                  : t("common.available")}
            </p>
          )}
          {guestList.length > 0 || (availability?.confirmedCount ?? 0) > 0 ? (
            <AttendeePhotoStack
              count={availability?.confirmedCount ?? 0}
              photos={guestList.map((g) => g.photoUrl)}
              onClick={() => (viewerIsMember ? setGuestSheetOpen(true) : setGuestPreviewOpen(true))}
            />
          ) : null}
        </div>

        {event.description && <p className="text-ink-dim mt-4 text-base leading-relaxed">{event.description}</p>}

        <p className="text-ink-dim mt-4 text-xs leading-relaxed">
          {t("eventDetail.cancellationPolicy", {
            hours: event.cancellationHours,
            earlyAccess:
              earlyAccessEnabled && event.accessType === "member_price"
                ? t("eventDetail.earlyAccessSuffix", { hours: event.earlyAccessHours })
                : "",
          })}
        </p>

        {actionMessage && (
          <p className="bg-accent/10 text-accent mt-4 rounded-xl px-4 py-3 text-sm">{actionMessage}</p>
        )}
      </div>

      <div className="border-line bg-bg fixed inset-x-0 bottom-0 z-20 border-t px-6 py-4">
        {existingBooking ? (
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm">
                {existingBooking.status === "waitlisted"
                  ? t("eventDetail.waitlistPosition", { position: existingBooking.waitlistPosition ?? "" })
                  : existingBooking.status === "waitlist_offered"
                    ? t("eventDetail.waitlistOfferCheckTickets")
                    : t("eventDetail.bookedIn")}
              </p>
              <button
                type="button"
                onClick={handleCancel}
                disabled={submitting}
                className="border-line rounded-full border px-4 py-2 text-sm font-semibold disabled:opacity-40"
              >
                {t("common.cancel")}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            {(action.kind === "free_rsvp" || action.kind === "paid_stub") && (
              <div className="border-line flex items-center rounded-full border">
                <button
                  type="button"
                  onClick={() => setSpots((s) => Math.max(1, s - 1))}
                  className="px-3 py-2 text-lg"
                  aria-label={t("eventDetail.decrease")}
                >
                  −
                </button>
                <span className="w-6 text-center text-sm font-semibold">{spots}</span>
                <button
                  type="button"
                  onClick={() => setSpots((s) => Math.min(4, s + 1))}
                  className="px-3 py-2 text-lg"
                  aria-label={t("eventDetail.increase")}
                >
                  +
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={handleReserve}
              disabled={submitting || earlyAccessLocked}
              className="bg-accent text-bg flex-1 rounded-full py-3.5 text-base font-semibold disabled:opacity-40"
            >
              {submitting ? t("common.pleaseWait") : reserveLabel}
            </button>
          </div>
        )}
      </div>

      <BottomSheet open={guestSheetOpen} onClose={() => setGuestSheetOpen(false)}>
        <h2 className="font-display text-2xl">{t("common.whosGoing")}</h2>
        <div className="mt-4 flex flex-col gap-3">
          {guestList.length === 0 && <p className="text-ink-dim text-sm">{t("common.noOneBookedYet")}</p>}
          {guestList.map((g) => (
            <Link key={g.userId} href={`/members/${g.userId}`} className="flex items-center gap-3">
              <div className="bg-line flex h-10 w-10 items-center justify-center overflow-hidden rounded-full">
                {g.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.photoUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span>🙂</span>
                )}
              </div>
              <p className="text-sm">
                {g.firstName}
                {g.age ? `, ${g.age}` : ""}
              </p>
            </Link>
          ))}
        </div>
      </BottomSheet>

      <BottomSheet open={guestPreviewOpen} onClose={() => setGuestPreviewOpen(false)}>
        <h2 className="font-display text-2xl">{t("common.whosGoing")}</h2>
        <div className="mt-4 flex flex-col gap-3">
          {guestList.length === 0 && <p className="text-ink-dim text-sm">{t("common.noOneBookedYet")}</p>}
          {guestList.slice(0, 3).map((g) => (
            <div key={g.userId} className="flex items-center gap-3">
              <div className="bg-line flex h-10 w-10 items-center justify-center overflow-hidden rounded-full">
                {g.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.photoUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span>🙂</span>
                )}
              </div>
              <p className="text-sm">
                {g.firstName}
                {g.age ? `, ${g.age}` : ""}
              </p>
            </div>
          ))}
        </div>
        {(availability?.confirmedCount ?? 0) > Math.min(3, guestList.length) && (
          <p className="text-ink-dim mt-3 text-sm">
            {t("eventDetail.moreGoing", { n: (availability?.confirmedCount ?? 0) - Math.min(3, guestList.length) })}
          </p>
        )}
        <Link
          href="/membership"
          className="bg-accent text-bg mt-4 block rounded-full py-3 text-center text-base font-semibold"
        >
          {t("common.becomeMember")}
        </Link>
        <button
          type="button"
          onClick={() => setGuestPreviewOpen(false)}
          className="text-ink-dim mt-2 block w-full py-2 text-center text-sm"
        >
          {t("common.notNow")}
        </button>
      </BottomSheet>

      <BottomSheet open={becomeMemberOpen} onClose={() => setBecomeMemberOpen(false)}>
        <h2 className="font-display text-2xl">{t("common.membersOnlyTitle")}</h2>
        <p className="text-ink-dim mt-2 text-sm leading-relaxed">{t("eventDetail.membersOnlyBody")}</p>
        <Link
          href="/membership"
          className="bg-accent text-bg mt-4 block rounded-full py-3 text-center text-base font-semibold"
        >
          {t("common.becomeMember")}
        </Link>
        <button
          type="button"
          onClick={() => setBecomeMemberOpen(false)}
          className="text-ink-dim mt-2 block w-full py-2 text-center text-sm"
        >
          {t("common.notNow")}
        </button>
      </BottomSheet>
    </div>
  );
}
