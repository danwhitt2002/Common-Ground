"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LANGUAGE_LEVEL_LABELS, type LanguageLevel } from "@/lib/onboarding-data";
import { getCurrentUser, type CurrentUser } from "@/lib/onboarding-client";
import { getPublicProfile, isMember, type PublicProfile } from "@/lib/events-client";
import { useLanguage } from "@/lib/i18n";

export default function MemberProfileClient({ userId }: { userId: string }) {
  const { t, tOption } = useLanguage();
  const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);
  const [viewerIsMember, setViewerIsMember] = useState(false);
  const [profile, setProfile] = useState<PublicProfile | null | undefined>(undefined);

  const load = useCallback(async () => {
    const currentUser = await getCurrentUser();
    setUser(currentUser);
    if (!currentUser) return;
    const member = await isMember(currentUser.id);
    setViewerIsMember(member);
    if (member) setProfile(await getPublicProfile(userId));
  }, [userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  if (user === undefined) return null;

  if (!user || !viewerIsMember) {
    return (
      <div className="px-6 pt-6 pb-12">
        <Link href="/" className="text-ink-dim">
          {t("common.back")}
        </Link>
        <h1 className="font-display mt-4 text-3xl">{t("common.membersOnlyTitle")}</h1>
        <p className="text-ink-dim mt-3 text-base leading-relaxed">
          {user ? t("memberProfile.becomeGroundsPass") : t("memberProfile.signUpAndBecomeMember")}
        </p>
        <Link
          href={user ? "/membership" : "/join"}
          className="bg-accent text-bg mt-6 block rounded-full py-3 text-center font-semibold"
        >
          {user ? t("common.becomeMember") : t("common.joinCommonGround")}
        </Link>
      </div>
    );
  }

  if (profile === undefined) return null;

  if (!profile) {
    return (
      <div className="px-6 pt-6 pb-12">
        <Link href="/" className="text-ink-dim">
          {t("common.back")}
        </Link>
        <p className="text-ink-dim mt-8 text-center">{t("memberProfile.notAvailable")}</p>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <div className="relative aspect-square w-full overflow-hidden">
        {profile.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photoUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="bg-card flex h-full w-full items-center justify-center text-6xl">🙂</div>
        )}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, var(--bg) 0%, transparent 45%)" }}
        />
        <Link href="/" className="text-ink absolute top-4 left-4 rounded-full bg-black/30 px-3 py-1.5 text-sm">
          {t("common.back")}
        </Link>
      </div>

      <div className="mt-4 px-6">
        <h1 className="font-display text-4xl">
          {profile.firstName}
          {profile.age !== null && <span className="text-ink-dim">, {profile.age}</span>}
        </h1>
        {profile.country && <p className="text-ink-dim mt-1 text-base">{profile.country}</p>}
        {profile.bringsToRio && <p className="text-ink-dim mt-1 text-base">{profile.bringsToRio}</p>}
        {profile.instagram && <p className="text-accent mt-1 text-sm font-semibold">@{profile.instagram.replace(/^@/, "")}</p>}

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
      </div>
    </div>
  );
}
