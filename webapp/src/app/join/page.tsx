"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StepShell from "@/components/onboarding/StepShell";
import DOBPicker from "@/components/onboarding/DOBPicker";
import SingleWheelPicker from "@/components/onboarding/SingleWheelPicker";
import { SingleChoiceList, MultiChoiceList, TagToggleList } from "@/components/onboarding/OptionList";
import PageHeader from "@/components/PageHeader";
import {
  BRINGS_TO_RIO_OPTIONS,
  HOW_LONG_OPTIONS,
  WHY_JOINED_OPTIONS,
  HOPING_TO_MEET_OPTIONS,
  SEXUALITY_TOP_OPTIONS,
  SEXUALITY_LGBTQ_OPTIONS,
  RELIGION_TOP_OPTIONS,
  RELIGION_RELIGIOUS_OPTIONS,
  RELIGION_NOT_RELIGIOUS_OPTIONS,
  RELATIONSHIP_STATUS_OPTIONS,
  INTEREST_OPTIONS,
  LANGUAGE_LEVELS,
  LANGUAGE_LEVEL_LABELS,
  ageFromDob,
  emptyOnboardingData,
  type LanguageLevel,
} from "@/lib/onboarding-data";
import {
  getCurrentUser,
  hasProfile,
  signUpWithEmail,
  signInWithGoogle,
  uploadProfilePhoto,
  submitProfile,
  type CurrentUser,
} from "@/lib/onboarding-client";

const TOTAL_STEPS = 13;

export default function JoinPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState(emptyOnboardingData());
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    // Reading `new Date()` during render is disallowed for a prerendered
    // client component, so the DOB wheel's default (today, 25 years back)
    // is set here on mount instead.
    const today = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData((d) => ({
      ...d,
      dobDay: today.getDate(),
      dobMonth: today.getMonth() + 1,
      dobYear: today.getFullYear() - 25,
    }));
  }, []);

  useEffect(() => {
    (async () => {
      const existing = await getCurrentUser();
      if (existing) {
        if (await hasProfile(existing.id)) {
          router.replace("/");
          return;
        }
        setUser(existing);
        setData((d) => ({ ...d, email: existing.email }));
        setStep(1);
      }
      setCheckingSession(false);
    })();
  }, [router]);

  function update<K extends keyof ReturnType<typeof emptyOnboardingData>>(
    key: K,
    value: ReturnType<typeof emptyOnboardingData>[K],
  ) {
    setData((d) => ({ ...d, [key]: value }));
  }

  function toggleInArray(key: "hopingToMeet" | "whyJoined" | "interests", value: string) {
    setData((d) => {
      const current = d[key];
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { ...d, [key]: next };
    });
  }

  async function handleCreateAccount() {
    setAuthError(null);
    if (!data.email || password.length < 6) {
      setAuthError("Enter your email and a password with at least 6 characters.");
      return;
    }
    setSubmitting(true);
    const result = await signUpWithEmail(data.email, password);
    setSubmitting(false);
    if (result.status === "error") {
      setAuthError(result.message);
      return;
    }
    if (result.status === "confirmation_required") {
      setAwaitingConfirmation(true);
      return;
    }
    setUser(result.user);
    setStep(1);
  }

  async function handleFinalSubmit() {
    if (!user) return;
    setSubmitting(true);
    setSubmitError(null);
    const photoUrl = data.photoFile ? await uploadProfilePhoto(user.id, data.photoFile) : null;
    const result = await submitProfile(user.id, data, photoUrl);
    setSubmitting(false);
    if (!result.ok) {
      setSubmitError(result.message ?? "Something went wrong — please try again.");
      return;
    }
    router.replace("/");
  }

  if (checkingSession) {
    return (
      <div className="min-h-dvh">
        <PageHeader />
      </div>
    );
  }

  if (awaitingConfirmation) {
    return (
      <div className="flex min-h-dvh flex-col px-6">
        <PageHeader />
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <h1 className="font-display text-3xl">Check your email</h1>
          <p className="text-ink-dim mt-3 max-w-xs text-base leading-relaxed">
            We sent a confirmation link to <span className="text-ink">{data.email}</span>. Open it,
            then come back here to finish setting up your profile.
          </p>
        </div>
      </div>
    );
  }

  const age = ageFromDob(data.dobDay, data.dobMonth, data.dobYear);

  switch (step) {
    case 0:
      return (
        <StepShell
          step={1}
          totalSteps={TOTAL_STEPS}
          title="Join Common Ground"
          subtitle="Free to join — see every event, RSVP, and build your profile."
          onNext={handleCreateAccount}
          nextLabel="Create account"
          nextLoading={submitting}
        >
          <div className="flex flex-col gap-3">
            <input
              type="email"
              inputMode="email"
              placeholder="Email"
              value={data.email}
              onChange={(e) => update("email", e.target.value)}
              className="border-line bg-card rounded-xl border px-4 py-3 text-base"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border-line bg-card rounded-xl border px-4 py-3 text-base"
            />
            {authError && <p className="text-error text-sm">{authError}</p>}
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="border-line rounded-xl border px-4 py-3 text-base font-medium"
            >
              Continue with Google
            </button>
            <label className="mt-2 flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={data.marketingOptIn}
                onChange={(e) => update("marketingOptIn", e.target.checked)}
                className="mt-0.5"
              />
              <span className="text-ink-dim">
                Send me occasional emails about new events and what&rsquo;s happening at Common Ground.
                (We&rsquo;ll always email you about bookings you make, either way.)
              </span>
            </label>
          </div>
        </StepShell>
      );

    case 1:
      return (
        <StepShell
          step={2}
          totalSteps={TOTAL_STEPS}
          title="What's your first name?"
          onBack={() => setStep(0)}
          onNext={() => setStep(2)}
          nextDisabled={!data.firstName.trim()}
        >
          <input
            autoFocus
            type="text"
            placeholder="First name"
            value={data.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            className="border-line bg-card w-full rounded-xl border px-4 py-3 text-base"
          />
        </StepShell>
      );

    case 2:
      return (
        <StepShell
          step={3}
          totalSteps={TOTAL_STEPS}
          title="When's your birthday?"
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
          nextDisabled={age < 18}
        >
          <DOBPicker
            day={data.dobDay}
            month={data.dobMonth}
            year={data.dobYear}
            onChange={({ day, month, year }) => {
              setData((d) => ({ ...d, dobDay: day, dobMonth: month, dobYear: year }));
            }}
          />
        </StepShell>
      );

    case 3:
      return (
        <StepShell
          step={4}
          totalSteps={TOTAL_STEPS}
          title="Add a profile photo"
          subtitle="Required — helps other members recognize you at events."
          onBack={() => setStep(2)}
          onNext={() => setStep(4)}
          nextDisabled={!data.photoFile}
        >
          <div className="flex flex-col items-center">
            <label className="border-line bg-card relative flex h-32 w-32 cursor-pointer items-center justify-center overflow-hidden rounded-full border">
              {data.photoPreviewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={data.photoPreviewUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-ink-dim text-3xl">+</span>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  update("photoFile", file);
                  update("photoPreviewUrl", URL.createObjectURL(file));
                }}
              />
            </label>
          </div>
        </StepShell>
      );

    case 4:
      return (
        <StepShell
          step={5}
          totalSteps={TOTAL_STEPS}
          title="Which country are you from?"
          onBack={() => setStep(3)}
          onNext={() => setStep(5)}
          nextDisabled={!data.country.trim()}
        >
          <input
            autoFocus
            type="text"
            placeholder="Country"
            value={data.country}
            onChange={(e) => update("country", e.target.value)}
            className="border-line bg-card w-full rounded-xl border px-4 py-3 text-base"
          />
        </StepShell>
      );

    case 5: {
      const isOther = data.bringsToRio === "✨ Something else";
      return (
        <StepShell
          step={6}
          totalSteps={TOTAL_STEPS}
          title="What brings you to Rio?"
          onBack={() => setStep(4)}
          onNext={() => setStep(6)}
          nextDisabled={!data.bringsToRio || (isOther && !data.bringsToRioOther.trim())}
        >
          <SingleChoiceList
            options={BRINGS_TO_RIO_OPTIONS}
            selected={data.bringsToRio}
            onSelect={(v) => update("bringsToRio", v)}
          />
          {isOther && (
            <input
              autoFocus
              type="text"
              placeholder="Tell us what brought you here"
              value={data.bringsToRioOther}
              onChange={(e) => update("bringsToRioOther", e.target.value)}
              className="border-line bg-card mt-3 w-full rounded-xl border px-4 py-3 text-base"
            />
          )}
        </StepShell>
      );
    }

    case 6:
      return (
        <StepShell
          step={7}
          totalSteps={TOTAL_STEPS}
          title="How long are you in Rio?"
          onBack={() => setStep(5)}
          onNext={() => setStep(7)}
          nextDisabled={!data.howLongInRio}
        >
          <SingleChoiceList
            options={HOW_LONG_OPTIONS}
            selected={data.howLongInRio}
            onSelect={(v) => update("howLongInRio", v)}
          />
        </StepShell>
      );

    case 7:
      return (
        <StepShell
          step={8}
          totalSteps={TOTAL_STEPS}
          title="Who are you hoping to meet through Common Ground?"
          subtitle="Private — only used to help us match you well, never shown on your profile."
          onBack={() => setStep(6)}
          onNext={() => setStep(8)}
          nextDisabled={data.hopingToMeet.length === 0}
        >
          <MultiChoiceList
            options={HOPING_TO_MEET_OPTIONS}
            selected={data.hopingToMeet}
            onToggle={(v) => toggleInArray("hopingToMeet", v)}
          />
        </StepShell>
      );

    case 8: {
      const isOther = data.whyJoined.includes("✨ Something else");
      return (
        <StepShell
          step={9}
          totalSteps={TOTAL_STEPS}
          title="Why do you want to join Common Ground?"
          subtitle="Private — only used to help us match you well, never shown on your profile."
          onBack={() => setStep(7)}
          onNext={() => setStep(9)}
          nextDisabled={data.whyJoined.length === 0 || (isOther && !data.whyJoinedOther.trim())}
        >
          <MultiChoiceList
            options={WHY_JOINED_OPTIONS}
            selected={data.whyJoined}
            onToggle={(v) => toggleInArray("whyJoined", v)}
          />
          {isOther && (
            <input
              autoFocus
              type="text"
              placeholder="Tell us more"
              value={data.whyJoinedOther}
              onChange={(e) => update("whyJoinedOther", e.target.value)}
              className="border-line bg-card mt-3 w-full rounded-xl border px-4 py-3 text-base"
            />
          )}
        </StepShell>
      );
    }

    case 9: {
      const sexualityBranch =
        data.sexuality === "Straight" || data.sexuality === "Prefer not to say"
          ? data.sexuality
          : data.sexuality
            ? "LGBTQ+"
            : "";

      const religionBranch = (RELIGION_RELIGIOUS_OPTIONS as readonly string[]).includes(data.religion)
        ? "Religious"
        : (RELIGION_NOT_RELIGIOUS_OPTIONS as readonly string[]).includes(data.religion)
          ? "Not religious"
          : data.religion === "Prefer not to say"
            ? "Prefer not to say"
            : "";

      return (
        <StepShell
          step={10}
          totalSteps={TOTAL_STEPS}
          title="A couple more optional questions"
          subtitle="Helps us curate some of our events. Optional, and never shown on your profile."
          onBack={() => setStep(8)}
          onNext={() => setStep(10)}
        >
          <p className="text-ink-dim mb-2 text-sm">Sexuality</p>
          <SingleChoiceList
            options={SEXUALITY_TOP_OPTIONS}
            selected={sexualityBranch}
            onSelect={(v) => {
              if (v === "LGBTQ+") {
                update(
                  "sexuality",
                  (SEXUALITY_LGBTQ_OPTIONS as readonly string[]).includes(data.sexuality)
                    ? data.sexuality
                    : SEXUALITY_LGBTQ_OPTIONS[0],
                );
              } else {
                update("sexuality", v);
              }
            }}
          />
          {sexualityBranch === "LGBTQ+" && (
            <div className="mt-3">
              <SingleWheelPicker
                items={[...SEXUALITY_LGBTQ_OPTIONS]}
                selectedIndex={SEXUALITY_LGBTQ_OPTIONS.indexOf(
                  data.sexuality as (typeof SEXUALITY_LGBTQ_OPTIONS)[number],
                )}
                onChange={(i) => update("sexuality", SEXUALITY_LGBTQ_OPTIONS[i])}
                ariaLabel="Sexuality"
              />
            </div>
          )}

          <p className="text-ink-dim mt-6 mb-2 text-sm">Religion</p>
          <SingleChoiceList
            options={RELIGION_TOP_OPTIONS}
            selected={religionBranch}
            onSelect={(v) => {
              if (v === "Religious") {
                update(
                  "religion",
                  (RELIGION_RELIGIOUS_OPTIONS as readonly string[]).includes(data.religion)
                    ? data.religion
                    : RELIGION_RELIGIOUS_OPTIONS[0],
                );
              } else if (v === "Not religious") {
                update(
                  "religion",
                  (RELIGION_NOT_RELIGIOUS_OPTIONS as readonly string[]).includes(data.religion)
                    ? data.religion
                    : RELIGION_NOT_RELIGIOUS_OPTIONS[0],
                );
              } else {
                update("religion", v);
              }
            }}
          />
          {religionBranch === "Religious" && (
            <div className="mt-3">
              <SingleWheelPicker
                items={[...RELIGION_RELIGIOUS_OPTIONS]}
                selectedIndex={RELIGION_RELIGIOUS_OPTIONS.indexOf(
                  data.religion as (typeof RELIGION_RELIGIOUS_OPTIONS)[number],
                )}
                onChange={(i) => update("religion", RELIGION_RELIGIOUS_OPTIONS[i])}
                ariaLabel="Religion"
              />
            </div>
          )}
          {religionBranch === "Not religious" && (
            <div className="mt-3">
              <SingleWheelPicker
                items={[...RELIGION_NOT_RELIGIOUS_OPTIONS]}
                selectedIndex={RELIGION_NOT_RELIGIOUS_OPTIONS.indexOf(
                  data.religion as (typeof RELIGION_NOT_RELIGIOUS_OPTIONS)[number],
                )}
                onChange={(i) => update("religion", RELIGION_NOT_RELIGIOUS_OPTIONS[i])}
                ariaLabel="Religion"
              />
            </div>
          )}

          <p className="text-ink-dim mt-6 mb-2 text-sm">Relationship status</p>
          <SingleChoiceList
            options={RELATIONSHIP_STATUS_OPTIONS}
            selected={data.relationshipStatus}
            onSelect={(v) => update("relationshipStatus", v)}
          />
        </StepShell>
      );
    }

    case 10:
      return (
        <StepShell
          step={11}
          totalSteps={TOTAL_STEPS}
          title="Interests & languages"
          onBack={() => setStep(9)}
          onNext={() => setStep(11)}
          nextDisabled={!data.languageEn || !data.languagePt}
        >
          <p className="text-ink-dim mb-2 text-sm">What are you into?</p>
          <TagToggleList
            options={INTEREST_OPTIONS}
            selected={data.interests}
            onToggle={(v) => toggleInArray("interests", v)}
          />

          <p className="text-ink-dim mt-6 mb-2 text-sm">English level</p>
          <LanguageLevelRow value={data.languageEn} onChange={(v) => update("languageEn", v)} />

          <p className="text-ink-dim mt-4 mb-2 text-sm">Portuguese level</p>
          <LanguageLevelRow value={data.languagePt} onChange={(v) => update("languagePt", v)} />
        </StepShell>
      );

    case 11:
      return (
        <StepShell
          step={12}
          totalSteps={TOTAL_STEPS}
          title="Tell us about yourself"
          subtitle="Just a couple of sentences for your profile — what you do, and maybe a fun fact."
          onBack={() => setStep(10)}
          onNext={() => setStep(12)}
          nextDisabled={data.bio.trim().length < 10}
        >
          <textarea
            autoFocus
            placeholder={'e.g. "I\u2019m a graphic designer who moved here for the surf. Fun fact: I once got lost for 6 hours on a hike and still made it back before dark."'}
            value={data.bio}
            onChange={(e) => update("bio", e.target.value)}
            rows={5}
            className="border-line bg-card w-full rounded-xl border px-4 py-3 text-base"
          />
        </StepShell>
      );

    case 12:
      return (
        <StepShell
          step={13}
          totalSteps={TOTAL_STEPS}
          title="Last thing — your guest list"
          subtitle="When you book an event, other members can see who's going. Want to be included in that list?"
          onBack={() => setStep(11)}
          onNext={handleFinalSubmit}
          nextLabel="Join Common Ground"
          nextLoading={submitting}
        >
          <div className="flex items-center justify-between rounded-xl border border-line px-4 py-3.5">
            <span className="text-base">Show me on event guest lists</span>
            <button
              type="button"
              role="switch"
              aria-checked={data.guestListVisible}
              onClick={() => update("guestListVisible", !data.guestListVisible)}
              className={`h-7 w-12 rounded-full p-1 transition-colors ${
                data.guestListVisible ? "bg-accent" : "bg-line"
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-bg transition-transform ${
                  data.guestListVisible ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="mt-4">
            <label className="text-ink-dim mb-1.5 block text-sm">WhatsApp number (optional)</label>
            <input
              type="tel"
              placeholder="+55 ..."
              value={data.whatsapp}
              onChange={(e) => update("whatsapp", e.target.value)}
              className="border-line bg-card w-full rounded-xl border px-4 py-3 text-base"
            />
          </div>

          <div className="mt-4">
            <label className="text-ink-dim mb-1.5 block text-sm">Instagram handle (optional)</label>
            <input
              type="text"
              placeholder="@yourhandle"
              value={data.instagram}
              onChange={(e) => update("instagram", e.target.value)}
              className="border-line bg-card w-full rounded-xl border px-4 py-3 text-base"
            />
            <label className="mt-2 flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={data.instagramVisible}
                onChange={(e) => update("instagramVisible", e.target.checked)}
              />
              <span className="text-ink-dim">Show my Instagram on my profile</span>
            </label>
          </div>

          {submitError && <p className="text-error mt-3 text-sm">{submitError}</p>}
        </StepShell>
      );

    default:
      return null;
  }
}

function LanguageLevelRow({
  value,
  onChange,
}: {
  value: LanguageLevel | null;
  onChange: (v: LanguageLevel) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {LANGUAGE_LEVELS.map((level) => (
        <button
          key={level}
          type="button"
          onClick={() => onChange(level)}
          className={`rounded-xl border px-3 py-2.5 text-sm transition-colors ${
            value === level ? "border-accent bg-accent/10 text-ink" : "border-line text-ink-dim"
          }`}
        >
          {LANGUAGE_LEVEL_LABELS[level]}
        </button>
      ))}
    </div>
  );
}
