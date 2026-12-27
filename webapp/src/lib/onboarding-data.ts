// Sexuality is asked as a two-step pick: a top-level choice, then — only if
// "LGBTQ+" is chosen — a wheel of the specific options below. The stored
// value is always one of SEXUALITY_TOP_OPTIONS' first/last entry, or one of
// SEXUALITY_LGBTQ_OPTIONS; never the literal string "LGBTQ+".
export const SEXUALITY_TOP_OPTIONS = ["Straight", "LGBTQ+", "Prefer not to say"] as const;

export const SEXUALITY_LGBTQ_OPTIONS = [
  "Gay",
  "Lesbian",
  "Bisexual",
  "Pansexual",
  "Asexual",
  "Questioning",
  "Something else",
] as const;

// Same two-step pattern as sexuality, but with two possible wheels depending
// on the top-level branch.
export const RELIGION_TOP_OPTIONS = ["Religious", "Not religious", "Prefer not to say"] as const;

export const RELIGION_RELIGIOUS_OPTIONS = [
  "Christian",
  "Muslim",
  "Jewish",
  "Hindu",
  "Buddhist",
  "Something else",
] as const;

export const RELIGION_NOT_RELIGIOUS_OPTIONS = [
  "Atheist / agnostic",
  "Spiritual (not religious)",
  "Something else",
] as const;

export const RELATIONSHIP_STATUS_OPTIONS = [
  "Single",
  "In a relationship",
  "Married",
  "Ficante (situationship)",
  "Prefer not to say",
] as const;

export const BRINGS_TO_RIO_OPTIONS = [
  "🏖️ I'm from Rio (Carioca)",
  "💼 I moved here for work/digital nomad",
  "❤️ I moved here for a partner",
  "🎒 I'm travelling / backpacking",
  "🎓 I'm studying here",
  "✨ Something else",
] as const;

export const HOW_LONG_OPTIONS = [
  "Just visiting (less than a month)",
  "A few months",
  "6–12 months",
  "1+ year",
  "I live here",
] as const;

export const WHY_JOINED_OPTIONS = [
  "🧭 Explore Rio beyond the typical tourist spots",
  "🏠 Feel more at home and build a routine in Rio",
  "🤝 Meet new people",
  "🌍 Build a more international social circle",
  "💪 Push myself out of my comfort zone, try new things",
  "✨ Something else",
] as const;

export const HOPING_TO_MEET_OPTIONS = [
  "🏖️ Cariocas/locals",
  "💻 Digital nomads",
  "💕 Romantic connections",
  "🎒 Backpackers",
  "💡 Founders/entrepreneurs",
  "🤗 I'm open to meeting anyone",
] as const;

export const INTEREST_OPTIONS = [
  "Running",
  "Yoga",
  "Hiking",
  "Padel",
  "Surfing",
  "Beach days",
  "Cooking",
  "Live music",
  "Board games",
  "Startups & tech",
  "Photography",
  "Reading",
  "Dancing",
  "Volunteering",
  "Learning languages",
  "Travel",
] as const;

export const LANGUAGE_LEVELS = ["native", "fluent", "conversational", "basic"] as const;
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number];

export const LANGUAGE_LEVEL_LABELS: Record<LanguageLevel, string> = {
  native: "Native",
  fluent: "Fluent",
  conversational: "Conversational",
  basic: "Basic",
};

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export interface OnboardingData {
  email: string;
  password: string;
  marketingOptIn: boolean;
  firstName: string;
  dobDay: number;
  dobMonth: number; // 1-12
  dobYear: number;
  photoFile: File | null;
  photoPreviewUrl: string | null;
  country: string;
  bringsToRio: string;
  bringsToRioOther: string;
  howLongInRio: string;
  hopingToMeet: string[];
  whyJoined: string[];
  whyJoinedOther: string;
  sexuality: string;
  religion: string;
  relationshipStatus: string;
  interests: string[];
  languageEn: LanguageLevel | null;
  languagePt: LanguageLevel | null;
  bio: string;
  guestListVisible: boolean;
  whatsapp: string;
  instagram: string;
  instagramVisible: boolean;
}

// Static placeholder — JoinPage overwrites dobDay/dobMonth/dobYear on mount
// (in a useEffect) with today's date so this stays prerender-safe: reading
// `new Date()` directly during a client component's render is disallowed.
export function emptyOnboardingData(): OnboardingData {
  return {
    email: "",
    password: "",
    marketingOptIn: false,
    firstName: "",
    dobDay: 1,
    dobMonth: 1,
    dobYear: 2000,
    photoFile: null,
    photoPreviewUrl: null,
    country: "",
    bringsToRio: "",
    bringsToRioOther: "",
    howLongInRio: "",
    hopingToMeet: [],
    whyJoined: [],
    whyJoinedOther: "",
    sexuality: "",
    religion: "",
    relationshipStatus: "",
    interests: [],
    languageEn: null,
    languagePt: null,
    bio: "",
    guestListVisible: true,
    whatsapp: "",
    instagram: "",
    instagramVisible: false,
  };
}

export function ageFromDob(day: number, month: number, year: number): number {
  const today = new Date();
  const dob = new Date(year, month - 1, day);
  let age = today.getFullYear() - dob.getFullYear();
  const hasHadBirthdayThisYear =
    today.getMonth() > dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());
  if (!hasHadBirthdayThisYear) age -= 1;
  return age;
}

export function daysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}
