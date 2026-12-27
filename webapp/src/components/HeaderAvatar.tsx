"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getCurrentUser, getMyProfile } from "@/lib/onboarding-client";

export default function HeaderAvatar() {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);

  const load = useCallback(async () => {
    const user = await getCurrentUser();
    if (!user) return;
    setSignedIn(true);
    const profile = await getMyProfile(user.id);
    setPhotoUrl(profile?.photoPreviewUrl ?? null);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return (
    <Link
      href="/profile"
      aria-label={signedIn ? "Your profile" : "Sign up"}
      className="border-line bg-card flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border"
    >
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="text-lg" aria-hidden="true">
          🙂
        </span>
      )}
    </Link>
  );
}
