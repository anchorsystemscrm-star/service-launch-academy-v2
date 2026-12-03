"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { clearSupabaseBrowserSession, getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabaseClient";
import { clearScopedClientState } from "@/utils/storage";
import { Icon } from "./Ui";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    clearScopedClientState();
    let needsReload = false;
    try {
      if (isSupabaseConfigured()) {
        const { error } = await getSupabaseBrowserClient().auth.signOut();
        if (error) throw error;
      }
    } catch {
      needsReload = true;
      try {
        clearSupabaseBrowserSession();
      } catch {
        console.warn("Unable to remove the browser auth session.");
      }
    } finally {
      if (needsReload) window.location.replace("/login");
      else {
        router.replace("/login");
        router.refresh();
      }
      setPending(false);
    }
  }

  return <button className="sla-button sla-button--secondary" type="button" onClick={signOut} disabled={pending}><Icon name="logout" size={17} />{pending ? "Signing out…" : "Sign out"}</button>;
}
