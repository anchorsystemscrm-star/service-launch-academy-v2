"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { AccessProfile, tierLabels } from "@/utils/access";
import { BrandBlock } from "./BrandBlock";
import { Icon, IconName } from "./Ui";

const catalog = "/dashboard#business-catalog";
const primary: { href: string; label: string; mobile: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Dashboard", mobile: "Home", icon: "home" },
  { href: "/blueprint", label: "My Blueprint", mobile: "Blueprint", icon: "blueprint" },
  { href: "/ai-coach", label: "AI Business Coach", mobile: "AI Coach", icon: "coach" },
  { href: catalog, label: "Business Library", mobile: "Resources", icon: "library" },
  { href: "/account", label: "Account", mobile: "Account", icon: "user" }
];
const secondary: { href: string; label: string; icon: IconName }[] = [
  { href: "/business", label: "Business Workspace", icon: "briefcase" },
  { href: "/benchmarks", label: "Weekly progress", icon: "chart" }
];

export function Navbar({ profile, email, name }: { profile: AccessProfile; email: string; name: string }) {
  const path = usePathname();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("popstate", update);
    };
  }, [path]);

  const hasBlueprint = Boolean(profile.selectedBusinessId);
  const links = hasBlueprint ? primary.filter((item) => item.href !== catalog) : primary;
  const current = path === "/dashboard" && !hasBlueprint && hash === "#business-catalog" ? catalog : path === "/account/blueprints" ? "/account" : path === "/blueprint/starter" ? "/blueprint" : path;
  const label = [...primary, ...secondary].find((item) => item.href === current)?.label ?? "Plans";
  const initials = (name || email || "S").slice(0, 1).toUpperCase();

  function itemLink(item: (typeof primary)[number] | (typeof secondary)[number], mobile = false) {
    return (
      <Link key={item.href} href={item.href} aria-current={current === item.href ? "page" : undefined} onClick={() => setHash(item.href === catalog ? "#business-catalog" : "")}>
        <Icon name={item.icon} size={mobile ? 20 : 18} /><span>{mobile && "mobile" in item ? item.mobile : item.label}</span>
      </Link>
    );
  }

  return <>
    <aside className="sla-sidebar">
      <BrandBlock href="/dashboard" />
      <nav aria-label="Main navigation">
        <p className="sla-nav-label">Workspace</p>
        {links.filter((item) => item.href !== "/account").map((item) => itemLink(item))}
        <p className="sla-nav-label">Operate</p>
        {secondary.map((item) => itemLink(item))}
      </nav>
      <div className="sla-sidebar-bottom">
        <div className="sla-plan-label"><span className="sla-plan-dot" /><span>{tierLabels[profile.tier]} plan</span><Link href="/pricing">{profile.tier === "elite" ? "Plans" : "Upgrade"}</Link></div>
        <Link href="/account" className="sla-account-link" aria-current={current === "/account" ? "page" : undefined}>
          <span className="sla-avatar">{initials}</span><span><strong>{name || "Your account"}</strong><small>{email || "Account settings"}</small></span><Icon name="chevron" size={16} />
        </Link>
      </div>
    </aside>
    <header className="sla-topbar">
      <div className="sla-topbar-mobile"><BrandBlock href="/dashboard" /></div>
      <div className="sla-topbar-desktop"><span>Workspace</span><Icon name="chevron" size={14} /><strong>{label}</strong></div>
      <Link href="/account" aria-label="Account settings" className="sla-avatar">{initials}</Link>
    </header>
    <nav className="sla-bottom-nav" aria-label="Mobile navigation" data-selected={hasBlueprint}>{links.map((item) => itemLink(item, true))}</nav>
  </>;
}
