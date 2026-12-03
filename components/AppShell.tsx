"use client";

import { Fragment, PropsWithChildren, createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabaseClient";
import { canAccessPath, getFirstAvailableAppPath } from "@/utils/access";
import {
  clearScopedClientState,
  readClientAccessProfile,
  suspendScopedClientState,
  bindClientSession,
  useAccessProfile
} from "@/utils/storage";

import { Navbar } from "./Navbar";

const AccountContext = createContext({ email: "", name: "" });

export function useAccount() {
  return useContext(AccountContext);
}

export function AppShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();
  const { hydrated, profile } = useAccessProfile();
  const [sessionUserId, setSessionUserId] = useState<string | null | undefined>(undefined);
  const [account, setAccount] = useState({ email: "", name: "" });
  const normalizedPathname = pathname ?? "";
  const isLoginPage = normalizedPathname === "/login";
  const isPublicPage = normalizedPathname === "/" || (normalizedPathname === "/pricing" && !sessionUserId);
  const sessionResolved = sessionUserId !== undefined;

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      suspendScopedClientState();
      setSessionUserId(null);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    let active = true;
    let authEventReceived = false;

    function updateAccount(user: { email?: string; user_metadata?: Record<string, unknown> }) {
      const name = user.user_metadata?.full_name ?? user.user_metadata?.name;
      setAccount({ email: user.email ?? "", name: typeof name === "string" ? name.trim().slice(0, 80) : "" });
    }

    function suspendSession() {
      setAccount({ email: "", name: "" });
      suspendScopedClientState();
      setSessionUserId(null);
    }

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active || authEventReceived) {
          return;
        }

        if (!error && data.session?.access_token) {
          bindClientSession(data.session);
          setSessionUserId(data.session.user.id);
          updateAccount(data.session.user);
        } else {
          suspendSession();
        }
      })
      .catch(() => {
        if (active && !authEventReceived) {
          suspendSession();
        }
      });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") {
        return;
      }

      authEventReceived = true;
      if (session?.access_token) {
        bindClientSession(session);
        setSessionUserId(session.user.id);
        updateAccount(session.user);
      } else if (event === "SIGNED_OUT") {
        clearScopedClientState();
        setSessionUserId(null);
        setAccount({ email: "", name: "" });
        router.refresh();
      } else {
        suspendSession();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    if (!sessionResolved) {
      return;
    }

    if (!sessionUserId && !isLoginPage && !isPublicPage) {
      router.replace("/login");
    } else if (sessionUserId && profile.userId === sessionUserId && isLoginPage) {
      router.replace(getFirstAvailableAppPath(readClientAccessProfile()));
    }
  }, [isLoginPage, isPublicPage, profile.userId, router, sessionResolved, sessionUserId]);

  useEffect(() => {
    if (!sessionResolved || !hydrated || isLoginPage) {
      return;
    }

    if (!canAccessPath(normalizedPathname, profile)) {
      router.replace(getFirstAvailableAppPath(profile));
    }
  }, [hydrated, isLoginPage, normalizedPathname, profile, router, sessionResolved]);

  if (isPublicPage || isLoginPage) return <main>{children}</main>;

  if (!isLoginPage && (!sessionUserId || !hydrated || profile.userId !== sessionUserId)) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="w-full max-w-lg rounded-[28px] border border-white/10 bg-panel-gradient p-8 text-center shadow-premium">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">Service Launch Academy</p>
          <h1 className="mt-4 text-2xl font-semibold text-white">Loading your workspace</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Validating your session and tier access before the app shell mounts.
          </p>
        </div>
      </main>
    );
  }

  return (
    <AccountContext.Provider value={account}>
      <a className="sla-skip" href="#app-content">Skip to content</a>
      <Navbar profile={profile} email={account.email} name={account.name} />
      <main className="sla-app-main" id="app-content">
        <div className="sla-app-content"><Fragment key={sessionUserId}>{children}</Fragment></div>
      </main>
    </AccountContext.Provider>
  );
}
