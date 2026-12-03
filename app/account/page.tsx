"use client";

import { useAccount } from "@/components/AppShell";
import { SignOutButton } from "@/components/SignOutButton";
import { Action, Icon, PageHeading } from "@/components/Ui";
import { tierLabels } from "@/utils/access";
import { useAccessProfile } from "@/utils/storage";

export default function AccountPage() {
  const { email, name } = useAccount();
  const { profile } = useAccessProfile();
  return <div className="sla-page-stack sla-account-page">
    <PageHeading eyebrow="Settings" title="Your account" description="Account details, subscription and workspace access." />
    <section className="sla-card sla-account-section"><span className="sla-section-icon"><Icon name="user" /></span><div><h2>Profile</h2><dl><dt>Email address</dt><dd>{email || "Unavailable"}</dd>{name && <><dt>Name</dt><dd>{name}</dd></>}</dl></div></section>
    <section className="sla-card sla-account-section"><span className="sla-section-icon"><Icon name="card" /></span><div><h2>Subscription</h2><p className="sla-muted">Current access · {tierLabels[profile.tier]}</p><Action href="/pricing" variant="secondary">Compare plans</Action></div></section>
    <section className="sla-card sla-account-section"><span className="sla-section-icon"><Icon name="briefcase" /></span><div><h2>Workspace</h2><p className="sla-muted">Open the planning workspace or review your weekly benchmarks.</p><div className="sla-shortcuts"><Action href="/business" variant="secondary">Business workspace</Action><Action href="/benchmarks" variant="secondary">Benchmarks</Action></div></div></section>
    <section className="sla-card sla-account-section"><span className="sla-section-icon"><Icon name="lock" /></span><div><h2>Session</h2><p className="sla-muted">Signing out clears workspace data stored in this browser. Account data saved in the cloud, where available, is retained.</p><SignOutButton /></div></section>
  </div>;
}
