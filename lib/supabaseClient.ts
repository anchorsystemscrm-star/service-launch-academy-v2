"use client";

import { createClient, SupabaseClient } from "@supabase/supabase-js";

function getAuthStorageKey(url: string) {
  // Match Supabase's existing default so current sessions can still be read.
  return `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;
}

export function clearSupabaseBrowserSession() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    return;
  }

  const key = getAuthStorageKey(url);
  for (const storageKey of [key, `${key}-code-verifier`, `${key}-user`]) {
    window.localStorage.removeItem(storageKey);
  }
}

let browserClient: SupabaseClient | null = null;

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabaseBrowserClient() {
  if (browserClient) {
    return browserClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Supabase environment variables are missing. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  browserClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storageKey: getAuthStorageKey(supabaseUrl),
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });

  return browserClient;
}
