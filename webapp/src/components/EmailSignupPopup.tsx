"use client";

import { useEffect, useState } from "react";
import { subscribeMarketingLead } from "@/lib/marketing-leads";

const SEEN_KEY = "cg_email_popup_seen";

export default function EmailSignupPopup() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [optIn, setOptIn] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let seen = true;
    try {
      seen = Boolean(window.localStorage.getItem(SEEN_KEY));
    } catch {
      seen = true;
    }
    if (seen) return;
    const timer = setTimeout(() => {
      setVisible(true);
      try {
        window.localStorage.setItem(SEEN_KEY, "1");
      } catch {
        // If storage is unavailable we just won't persist the dismissal.
      }
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!optIn) {
      setError("Tick the box so we know it's okay to email you.");
      return;
    }
    setError(null);
    const result = await subscribeMarketingLead(email);
    if (!result.ok) {
      setError("Something went wrong — try again?");
      return;
    }
    setSubmitted(true);
    setTimeout(() => setVisible(false), 1800);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 px-4 pb-4 sm:items-center">
      <div className="bg-card border-line relative w-full max-w-sm rounded-2xl border p-6">
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Close"
          className="text-ink-dim absolute top-3 right-3 flex h-8 w-8 items-center justify-center text-lg"
        >
          ✕
        </button>

        {submitted ? (
          <p className="font-display py-6 text-center text-2xl">You&rsquo;re in 💙</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <h2 className="font-script text-accent text-3xl">Find your Common Ground!</h2>
            <p className="text-ink-dim mt-2 text-sm leading-relaxed">
              Get the first word on new events, parties, and Common Table dates — straight to your
              inbox.
            </p>
            <input
              type="email"
              required
              placeholder="Your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border-line bg-bg mt-4 w-full rounded-xl border px-4 py-3 text-base"
            />
            <label className="mt-3 flex items-start gap-2.5 text-xs">
              <input
                type="checkbox"
                checked={optIn}
                onChange={(e) => setOptIn(e.target.checked)}
                className="mt-0.5"
              />
              <span className="text-ink-dim">
                Yes, email me about new events and what&rsquo;s happening at Common Ground.
              </span>
            </label>
            {error && <p className="text-error mt-2 text-sm">{error}</p>}
            <button
              type="submit"
              className="bg-accent text-bg mt-4 w-full rounded-full py-3 text-base font-semibold"
            >
              Sign up
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
