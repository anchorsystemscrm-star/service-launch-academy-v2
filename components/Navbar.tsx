"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { BrandBlock } from "@/components/BrandBlock";
import {
  AccessProfile,
  getPricingHref,
  getLockedCopy,
  hasTierAccess,
  navItems,
  tierDescriptions,
  tierLabels
} from "@/utils/access";
import { clearSupabaseBrowserSession, getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabaseClient";
import { clearScopedClientState } from "@/utils/storage";

interface NavbarProps {
  profile: AccessProfile;
}

export function Navbar({ profile }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const mobileNavRef = useRef<HTMLDivElement | null>(null);
  const normalizedPathname = pathname ?? "";
  const currentLabel = navItems.find((item) => normalizedPathname.startsWith(item.href))?.label ?? "Workspace";
  const recommendedUpgrade =
    profile.tier === "preview"
      ? {
          label: "Recommended Next Step",
          headline: "Unlock the Full System",
          subtext: "Access Blueprint, Business workspace, and Benchmarks",
          buttonLabel: "Compare Plans",
          href: getPricingHref(),
          glow: true
        }
      : profile.tier === "core"
        ? {
            label: "Recommended Upgrade",
            headline: "Activate AI Coach",
            subtext: "Get guided execution, pricing help, and sales scripts",
            buttonLabel: "Compare Plans",
            href: getPricingHref(),
            glow: true
          }
        : null;

  async function handleLogout() {
    setLoggingOut(true);

    clearScopedClientState();
    let needsReload = false;
    try {
      if (isSupabaseConfigured()) {
        const { error } = await getSupabaseBrowserClient().auth.signOut();
        if (error) {
          throw error;
        }
      }
    } catch {
      needsReload = true;
      // The SDK can leave a persisted session if server sign-out fails.
      try {
        clearSupabaseBrowserSession();
      } catch {
        console.warn("Unable to remove the browser auth session.");
      }
    } finally {
      if (needsReload) {
        window.location.replace("/login");
      } else {
        router.replace("/login");
        router.refresh();
      }
      setLoggingOut(false);
    }
  }

  useEffect(() => {
    const scroller = mobileNavRef.current;

    if (!scroller || typeof window === "undefined" || window.innerWidth >= 1024) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      if (scroller.scrollWidth > scroller.clientWidth + 12) {
        scroller.scrollTo({ left: 18, behavior: "smooth" });
      }
    }, 180);

    return () => window.clearTimeout(timeoutId);
  }, []);

  function renderNavItem(
    href: string,
    label: string,
    minTier: AccessProfile["tier"],
    compact = false
  ) {
    const active = normalizedPathname.startsWith(href);
    const enabled = hasTierAccess(profile.tier, minTier);
    const baseClass = compact
      ? "whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium"
      : "rounded-2xl px-4 py-3 text-sm font-medium";

    if (!enabled) {
      return (
        <button
          key={href}
          type="button"
          disabled
          title={getLockedCopy(minTier)}
          className={`${baseClass} cursor-not-allowed border border-white/10 bg-white/5 text-slate-500`}
        >
          {label}
        </button>
      );
    }

    return (
      <Link
        key={href}
        href={href}
        className={`${baseClass} transition ${
          active
            ? "border border-accent/60 bg-accent/10 text-white shadow-[inset_0_0_0_1px_rgba(83,180,255,0.18)]"
            : "border border-transparent text-slate-300 hover:border-white/10 hover:bg-white/5 hover:text-white"
        }`}
      >
        {label}
      </Link>
    );
  }

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[19rem] lg:block">
        <div className="flex h-full flex-col border-r border-white/10 bg-slate-950/88 px-4 pb-5 pt-4 backdrop-blur">
          <div>
            <BrandBlock
              href="/dashboard"
              size="shell"
              currentLabel={currentLabel}
              className="block rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] px-4 py-3 shadow-card transition hover:border-accent/40 hover:bg-white/10"
            />
          </div>

          <div className={`mt-5 rounded-[24px] border bg-white/5 p-4 ${recommendedUpgrade?.glow ? "border-accent/30 compare-plans-glow" : "border-white/10"}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              {recommendedUpgrade?.label ?? "Access Tier"}
            </p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white">
                {tierLabels[profile.tier]}
              </span>
              <Link
                href="/dashboard"
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:border-white/20 hover:bg-white/10"
              >
                Dashboard
              </Link>
            </div>
            <p className="mt-3 text-lg font-semibold text-white">
              {recommendedUpgrade?.headline ?? tierLabels[profile.tier]}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              {recommendedUpgrade?.subtext ?? tierDescriptions[profile.tier]}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {recommendedUpgrade ? (
                <a
                  href={recommendedUpgrade.href}
                  className="compare-plans-cta inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold text-white transition"
                >
                  {recommendedUpgrade.buttonLabel}
                </a>
              ) : (
                <Link
                  href={getPricingHref()}
                  className="compare-plans-cta inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold text-white transition"
                >
                  Compare Plans
                </Link>
              )}
            </div>
          </div>

          <nav className="mt-5 grid gap-2">
            {navItems.map((item) => renderNavItem(item.href, item.label, item.minTier))}
          </nav>

          <div className="mt-auto rounded-[24px] border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold text-white">Anchor Systems</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Pipeline, follow-up automation, scheduling, invoicing, and review requests in one
              premium operating layer.
            </p>
            <a
              href="https://anchorsystemscrm.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 w-full rounded-xl border border-accentSecondary/40 bg-accentSecondary/10 px-4 py-3 text-sm font-semibold text-white transition hover:border-accentSecondary/70 hover:bg-accentSecondary/15"
            >
              Run This Business on Anchor
            </a>
          </div>
        </div>
      </aside>

      <header className="fixed left-0 right-0 top-0 z-50 lg:left-[19rem]">
        <div className="border-b border-accent/10 bg-slate-950/88 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <BrandBlock
                href="/dashboard"
                size="compact"
                currentLabel={currentLabel}
                className="block lg:hidden"
              />
              <div className="hidden min-w-0 lg:block">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                  Anchor Systems Workspace
                </p>
                <p className="mt-1 truncate text-sm font-semibold text-white">{currentLabel}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-200 sm:inline-flex">
                {tierLabels[profile.tier]}
              </span>
              <Link
                href={getPricingHref()}
                className="hidden rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/20 hover:bg-white/10 sm:inline-flex"
              >
                Pricing
              </Link>
              <a
                href="https://anchorsystemscrm.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden rounded-xl border border-accentSecondary/40 bg-accentSecondary/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-accentSecondary/70 hover:bg-accentSecondary/15 sm:inline-flex"
              >
                Anchor Systems
              </a>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 bg-slate-950/88 px-4 pb-3 pt-2 backdrop-blur lg:hidden">
          <div className="relative">
            <div
              ref={mobileNavRef}
              className="flex flex-nowrap gap-2 overflow-x-auto scroll-smooth pb-1 pr-12 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
            {navItems.map((item) => renderNavItem(item.href, item.label, item.minTier, true))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex w-14 items-center justify-end bg-gradient-to-l from-slate-950/95 via-slate-950/78 to-transparent">
              <span className="pr-2 text-base text-slate-300/80">→</span>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
