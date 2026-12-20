import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/onboarding-client";

const DEMO_LEADS_KEY = "cg_demo_marketing_leads";

export async function subscribeMarketingLead(email: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) {
    try {
      const raw = window.localStorage.getItem(DEMO_LEADS_KEY);
      const all: string[] = raw ? JSON.parse(raw) : [];
      if (!all.includes(email)) all.push(email);
      window.localStorage.setItem(DEMO_LEADS_KEY, JSON.stringify(all));
    } catch {
      // Best-effort in demo mode.
    }
    return { ok: true };
  }
  const supabase = createClient();
  const { error } = await supabase.from("marketing_leads").insert({ email });
  return { ok: !error };
}
