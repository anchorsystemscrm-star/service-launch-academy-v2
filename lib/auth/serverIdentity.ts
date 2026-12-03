import { createClient } from "@supabase/supabase-js";

import { normalizeSubscriptionTier } from "@/utils/access";

/** Server-only. Use Supabase Auth to validate the token and load current admin-managed claims. */
export async function verifyServerIdentity(request: Request) {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i);

  if (!match || match[1].length > 8192) {
    return null;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !publicKey) {
    throw new Error("Auth configuration unavailable");
  }

  const supabase = createClient(url, publicKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  const { data, error } = await supabase.auth.getUser(match[1]);

  if (error) {
    if (error.status === 400 || error.status === 401 || error.status === 403 || error.status === 404) {
      return null;
    }
    throw new Error("Auth verification unavailable");
  }

  if (!data.user?.id) {
    return null;
  }

  return {
    userId: data.user.id,
    tier: normalizeSubscriptionTier(data.user.app_metadata?.subscription_tier ?? data.user.app_metadata?.tier)
  };
}
