import { createClient } from "@/lib/supabase/client";
import type { OnboardingData } from "@/lib/onboarding-data";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

const DEMO_SESSION_KEY = "cg_demo_session";
const DEMO_PROFILES_KEY = "cg_demo_profiles";

interface DemoSession {
  id: string;
  email: string;
}

function readDemoSession(): DemoSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(DEMO_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeDemoProfile(id: string, data: OnboardingData) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(DEMO_PROFILES_KEY);
    const all = raw ? JSON.parse(raw) : {};
    all[id] = {
      ...data,
      photoFile: undefined,
      photoPreviewUrl: data.photoPreviewUrl,
      createdAt: all[id]?.createdAt ?? new Date().toISOString(),
    };
    window.localStorage.setItem(DEMO_PROFILES_KEY, JSON.stringify(all));
  } catch {
    // Demo-mode persistence is best-effort only.
  }
}

export interface MyProfile extends OnboardingData {
  createdAt: string;
}

export async function getMyProfile(userId: string): Promise<MyProfile | null> {
  if (!isSupabaseConfigured()) {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(DEMO_PROFILES_KEY);
      const all = raw ? JSON.parse(raw) : {};
      return all[userId] ?? null;
    } catch {
      return null;
    }
  }
  const supabase = createClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (!data) return null;
  const [dobYear, dobMonth, dobDay] = (data.dob as string | null)?.split("-").map(Number) ?? [0, 0, 0];
  return {
    email: "",
    password: "",
    marketingOptIn: data.marketing_opt_in,
    firstName: data.first_name,
    dobDay,
    dobMonth,
    dobYear,
    photoFile: null,
    photoPreviewUrl: data.photo_url,
    country: data.country ?? "",
    bringsToRio: (data.brings_to_rio ?? [])[0] ?? "",
    bringsToRioOther: "",
    howLongInRio: data.how_long_in_rio ?? "",
    hopingToMeet: data.hoping_to_meet ?? [],
    whyJoined: data.why_joined ?? [],
    whyJoinedOther: "",
    sexuality: data.sexuality ?? "",
    religion: data.religion ?? "",
    relationshipStatus: data.relationship_status ?? "",
    interests: data.interests ?? [],
    languageEn: data.language_en,
    languagePt: data.language_pt,
    bio: data.bio ?? "",
    guestListVisible: data.guest_list_visible,
    whatsapp: data.whatsapp ?? "",
    instagram: data.instagram ?? "",
    instagramVisible: data.instagram_visible,
    createdAt: data.created_at,
  };
}

export async function signOut(): Promise<void> {
  if (!isSupabaseConfigured()) {
    window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    return;
  }
  const supabase = createClient();
  await supabase.auth.signOut();
}

export interface CurrentUser {
  id: string;
  email: string;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isSupabaseConfigured()) {
    const session = readDemoSession();
    return session ? { id: session.id, email: session.email } : null;
  }
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { id: user.id, email: user.email ?? "" };
}

export async function hasProfile(userId: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    if (typeof window === "undefined") return false;
    try {
      const raw = window.localStorage.getItem(DEMO_PROFILES_KEY);
      const all = raw ? JSON.parse(raw) : {};
      return Boolean(all[userId]);
    } catch {
      return false;
    }
  }
  const supabase = createClient();
  const { data } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  return Boolean(data);
}

export type SignUpResult =
  | { status: "signed_in"; user: CurrentUser }
  | { status: "confirmation_required"; email: string }
  | { status: "error"; message: string };

export async function signUpWithEmail(email: string, password: string): Promise<SignUpResult> {
  if (!isSupabaseConfigured()) {
    const user: DemoSession = { id: `demo-${crypto.randomUUID()}`, email };
    window.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
    return { status: "signed_in", user };
  }
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
  });
  if (error) return { status: "error", message: error.message };
  if (data.session && data.user) {
    return { status: "signed_in", user: { id: data.user.id, email: data.user.email ?? email } };
  }
  return { status: "confirmation_required", email };
}

export async function signInWithGoogle(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });
}

export async function uploadProfilePhoto(userId: string, file: File): Promise<string | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const supabase = createClient();
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${userId}/photo.${ext}`;
  const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
  if (error) return null;
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return data.publicUrl;
}

export async function submitProfile(
  userId: string,
  data: OnboardingData,
  photoUrl: string | null,
): Promise<{ ok: boolean; message?: string }> {
  const bringsToRio =
    data.bringsToRio === "✨ Something else" && data.bringsToRioOther
      ? [data.bringsToRioOther]
      : [data.bringsToRio];

  const whyJoined =
    data.whyJoined.includes("✨ Something else") && data.whyJoinedOther
      ? data.whyJoined.map((v) => (v === "✨ Something else" ? data.whyJoinedOther : v))
      : data.whyJoined;

  if (!isSupabaseConfigured()) {
    writeDemoProfile(userId, data);
    return { ok: true };
  }

  const supabase = createClient();
  const dob = `${data.dobYear}-${String(data.dobMonth).padStart(2, "0")}-${String(data.dobDay).padStart(2, "0")}`;
  const { error } = await supabase.from("profiles").insert({
    id: userId,
    first_name: data.firstName,
    dob,
    photo_url: photoUrl,
    country: data.country,
    brings_to_rio: bringsToRio,
    how_long_in_rio: data.howLongInRio,
    hoping_to_meet: data.hopingToMeet,
    why_joined: whyJoined,
    sexuality: data.sexuality || null,
    religion: data.religion || null,
    relationship_status: data.relationshipStatus || null,
    interests: data.interests,
    language_en: data.languageEn,
    language_pt: data.languagePt,
    bio: data.bio,
    guest_list_visible: data.guestListVisible,
    whatsapp: data.whatsapp || null,
    instagram: data.instagram || null,
    instagram_visible: data.instagramVisible,
    marketing_opt_in: data.marketingOptIn,
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}
