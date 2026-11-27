"use client";

import { Fragment, PropsWithChildren, useEffect, useState } from "react";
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

export function AppShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();
  const { hydrated, profile } = useAccessProfile();
  const [sessionUserId, setSessionUserId] = useState<string | null | undefined>(undefined);
  const normalizedPathname = pathname ?? "";
  const isLoginPage = normalizedPathname === "/login";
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

    function suspendSession() {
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
      } else if (event === "SIGNED_OUT") {
        clearScopedClientState();
        setSessionUserId(null);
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

    if (!sessionUserId && !isLoginPage) {
      router.replace("/login");
    } else if (sessionUserId && profile.userId === sessionUserId && isLoginPage) {
      router.replace(getFirstAvailableAppPath(readClientAccessProfile()));
    }
  }, [isLoginPage, profile.userId, router, sessionResolved, sessionUserId]);

  useEffect(() => {
    if (!sessionResolved || !hydrated || isLoginPage) {
      return;
    }

    if (!canAccessPath(normalizedPathname, profile)) {
      router.replace(getFirstAvailableAppPath(profile));
    }
  }, [hydrated, isLoginPage, normalizedPathname, profile, router, sessionResolved]);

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
    <>
      {!isLoginPage && <Navbar profile={profile} />}
      <main className={isLoginPage ? "relative z-0 min-h-screen max-w-full overflow-x-hidden" : "relative z-0 min-h-screen max-w-full overflow-x-hidden lg:pl-[20rem]"}>
        <div className={isLoginPage ? "relative z-10 w-full max-w-full overflow-x-hidden" : "relative z-10 w-full max-w-full overflow-x-hidden px-4 pb-12 pt-44 sm:px-6 lg:px-8 lg:pt-32"}>
          <Fragment key={sessionUserId ?? "signed-out"}>{children}</Fragment>
        </div>
      </main>
    </>
  );
}
