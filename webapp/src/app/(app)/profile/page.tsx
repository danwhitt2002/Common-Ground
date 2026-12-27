"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LANGUAGE_LEVEL_LABELS,
  ageFromDob,
  type LanguageLevel,
} from "@/lib/onboarding-data";
import { getCurrentUser, getMyProfile, signOut, type MyProfile } from "@/lib/onboarding-client";
import { getBookingsForUser } from "@/lib/events-client";
import { getCurrentMembership } from "@/lib/membership-client";
import { isMembershipCurrentlyActive, TIER_LABELS, type Membership } from "@/lib/membership-data";
import { useLanguage } from "@/lib/i18n";

export default function ProfilePage() {
  const { t, tOption } = useLanguage();
  const router = useRouter();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [daysAgo, setDaysAgo] = useState(0);
  const [age, setAge] = useState<number | null>(null);
  const [eventsBeenTo, setEventsBeenTo] = useState(0);
  const [membership, setMembership] = useState<Membership | null>(null);

  const load = useCallback(async () => {
    const user = await getCurrentUser();
    if (!user) {
      setLoading(false);
      return;
    }
    const p = await getMyProfile(user.id);
    setProfile(p);
    if (p) {
      const createdMs = p.createdAt ? new Date(p.createdAt).getTime() : NaN;
      setDaysAgo(Number.isFinite(createdMs) ? Math.max(0, Math.floor((Date.now() - createdMs) / 86400000)) : 0);
      setAge(p.dobDay && p.dobMonth && p.dobYear ? ageFromDob(p.dobDay, p.dobMonth, p.dobYear) : null);
    }
    const bookings = await getBookingsForUser(user.id);
    setEventsBeenTo(bookings.filter((b) => b.status === "checked_in").length);
    setMembership(await getCurrentMembership(user.id));
    setLoading(false);
  }, []);

  const member = isMembershipCurrentlyActive(membership);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  if (loading) return null;

  if (!profile) {
    return (
      <div className="px-6 pt-2 pb-12">
        <h1 className="font-display text-4xl">{t("profile.title")}</h1>
        <p className="text-ink-dim mt-4 text-base leading-relaxed">{t("profile.signUpPrompt")}</p>
        <Link href="/join" className="bg-accent text-bg mt-6 block rounded-full py-3 text-center font-semibold">
          {t("common.joinCommonGround")}
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        {profile.photoPreviewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photoPreviewUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="bg-card flex h-full w-full items-center justify-center text-6xl">🙂</div>
        )}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, var(--bg) 0%, transparent 45%)" }}
        />
      </div>

      <div className="mt-4 px-6">
        <div className="flex gap-3">
          <div className="border-line bg-card flex flex-col items-center justify-center rounded-2xl border px-4 py-2.5">
            <span className="text-lg font-bold">{daysAgo}</span>
            <span className="text-ink-dim text-center text-[10px] leading-tight">
              {t("profile.joinedDaysAgo")}
              <br />
              {t("profile.daysAgo")}
            </span>
          </div>
          <div className="border-line bg-card flex flex-col items-center justify-center rounded-2xl border px-4 py-2.5">
            <span className="text-lg font-bold">{eventsBeenTo}</span>
            <span className="text-ink-dim text-center text-[10px] leading-tight">
              {t("profile.beenTo")}
              <br />
              {t("profile.events")}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <h1 className="font-display text-4xl">
            {profile.firstName}
            {age !== null && <span className="text-ink-dim">, {age}</span>}
          </h1>
          {member && (
            <span className="bg-accent/20 text-accent rounded-full px-2.5 py-1 text-xs font-semibold">
              {t("common.memberBadge")}
            </span>
          )}
        </div>
        {profile.country && <p className="text-ink-dim mt-1 text-base">{profile.country}</p>}
        {profile.bringsToRio && <p className="text-ink-dim mt-1 text-base">{profile.bringsToRio}</p>}
        {profile.instagramVisible && profile.instagram && (
          <p className="text-accent mt-1 text-sm font-semibold">@{profile.instagram.replace(/^@/, "")}</p>
        )}

        {profile.bio && <p className="mt-4 text-base leading-relaxed">{profile.bio}</p>}

        {profile.interests.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.interests.map((i) => (
              <span key={i} className="border-line rounded-full border px-3 py-1 text-xs">
                {tOption(i)}
              </span>
            ))}
          </div>
        )}

        {(profile.languageEn || profile.languagePt) && (
          <div className="mt-4 flex gap-4 text-sm">
            {profile.languageEn && (
              <p className="text-ink-dim">
                {t("common.languageEnglish")}:{" "}
                <span className="text-ink font-semibold">
                  {tOption(LANGUAGE_LEVEL_LABELS[profile.languageEn as LanguageLevel])}
                </span>
              </p>
            )}
            {profile.languagePt && (
              <p className="text-ink-dim">
                {t("common.languagePortuguese")}:{" "}
                <span className="text-ink font-semibold">
                  {tOption(LANGUAGE_LEVEL_LABELS[profile.languagePt as LanguageLevel])}
                </span>
              </p>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col gap-2.5">
          <Link
            href="/membership"
            className="border-line bg-card flex items-center justify-between rounded-2xl border px-4 py-3.5"
          >
            <span>
              <span className="block text-sm font-semibold">
                {member && membership ? tOption(TIER_LABELS[membership.tier]) : t("common.becomeMember")}
              </span>
              <span className="text-ink-dim text-xs">
                {member ? t("profile.manageMembership") : t("profile.membershipTeaser")}
              </span>
            </span>
            <span className="text-accent text-lg" aria-hidden="true">
              →
            </span>
          </Link>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.replace("/");
              router.refresh();
            }}
            className="text-ink-dim py-2 text-center text-sm"
          >
            {t("profile.logOut")}
          </button>
        </div>
      </div>
    </div>
  );
}
