import { createClient } from "@supabase/supabase-js";

import type { CoachMode } from "@/lib/ai/coachTypes";
import type { SubscriptionTier } from "@/types/business";

function positiveInteger(name: string, fallback: number, maximum: number) {
  const raw = process.env[name];
  if (raw === undefined) {
    return fallback;
  }
  const value = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value < 1 || value > maximum) {
    throw new Error("Invalid Coach limit configuration");
  }
  return value;
}

/** Server-only. Reserve cost before invoking the provider. Reservations are not refunded. */
export async function reserveCoachUsage(userId: string, tier: SubscriptionTier, mode: CoachMode) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || (tier !== "pro" && tier !== "elite")) {
    throw new Error("Coach usage reservation unavailable");
  }

  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  const { data, error } = await client.rpc("reserve_coach_usage", {
    p_user_id: userId,
    p_units: mode === "image" ? positiveInteger("AI_COACH_IMAGE_UNITS", 10, 1000) : 1,
    p_minute_limit: positiveInteger("AI_COACH_REQUESTS_PER_MINUTE", 3, 1000),
    p_account_day_limit: tier === "elite"
      ? positiveInteger("AI_COACH_ELITE_DAILY_UNITS", 40, 1000000)
      : positiveInteger("AI_COACH_PRO_DAILY_UNITS", 20, 1000000),
    p_global_day_limit: positiveInteger("AI_COACH_GLOBAL_DAILY_UNITS", 300, 1000000)
  });

  if (error || !["allowed", "rate_limited", "account_limit", "global_limit"].includes(data)) {
    throw new Error("Coach usage reservation unavailable");
  }
  return data as "allowed" | "rate_limited" | "account_limit" | "global_limit";
}
