"use client";

import { useState, type FormEvent } from "react";
import type { Business } from "@/types/business";
import { defaultKpiData, getBusinessById } from "@/utils/benchmarks";
import { AppearanceSettings } from "@/components/AppearanceSettings";
import { useAccount } from "@/components/AppShell";
import { SignOutButton } from "@/components/SignOutButton";
import { Action, Icon, PageHeading } from "@/components/Ui";
import { tierLabels } from "@/utils/access";
import { useAccessProfile, useBusinessPanel } from "@/utils/storage";

const emptyWeeks: boolean[] = [];
const emptyTasks: boolean[][] = [];

function AccountBusinessName({ business }: { business: Business }) {
  const { hydrated, panel, setField } = useBusinessPanel(business, emptyWeeks, emptyTasks, defaultKpiData);
  const [draft, setDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const name = draft ?? panel.businessName;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated) return;
    setField("businessName", name.trim().replace(/\s+/g, " ").slice(0, 60));
    setDraft(null);
    setSaved(true);
  }

  return <section id="business-name" className="sla-card sla-account-section sla-business-settings">
    <span className="sla-section-icon"><Icon name="briefcase" /></span>
    <div><h2>Business name</h2><p className="sla-muted">Change the name on your {business.name} plan. This saves to this browser.</p>
      <form className="sla-identity-fields" onSubmit={save}>
        <label htmlFor="account-business-name">Business name<input id="account-business-name" autoComplete="off" maxLength={60} value={name} onChange={(event) => { setDraft(event.target.value); setSaved(false); }} /></label>
        <button type="submit" className="sla-button sla-button--primary" disabled={!hydrated || draft === null}>Save name</button>
      </form>
      <p className="sla-muted" role="status">{saved ? "Business name saved." : ""}</p>
    </div>
  </section>;
}

export default function AccountPage() {
  const { email, name } = useAccount();
  const { profile } = useAccessProfile();
  const business = getBusinessById(profile.selectedBusinessId);
  return <div className="sla-page-stack sla-account-page">
    <PageHeading eyebrow="Settings" title="Your account" description="Change how the site looks and manage your profile." />
    <section className="sla-card sla-account-section"><span className="sla-section-icon"><Icon name="user" /></span><div><h2>Profile</h2><dl><dt>Email address</dt><dd>{email || "Unavailable"}</dd>{name && <><dt>Name</dt><dd>{name}</dd></>}</dl></div></section>
    <AppearanceSettings />
    {business && <section id="blueprint-settings" className="sla-card sla-account-section">
      <span className="sla-section-icon"><Icon name="blueprint" /></span>
      <div><h2>Your Blueprint</h2><p className="sla-muted">Current plan: {business.name}</p><Action href="/account/blueprints" variant="secondary">Change Blueprint</Action></div>
    </section>}
    {business && <AccountBusinessName key={business.id} business={business} />}
    <section className="sla-card sla-account-section"><span className="sla-section-icon"><Icon name="card" /></span><div><h2>Subscription</h2><p className="sla-muted">Current access · {tierLabels[profile.tier]}</p><Action href="/pricing" variant="secondary">Compare plans</Action></div></section>
    <section className="sla-card sla-account-section"><span className="sla-section-icon"><Icon name="briefcase" /></span><div><h2>Workspace</h2><p className="sla-muted">Open your business notes or see this week’s progress.</p><div className="sla-shortcuts"><Action href="/business" variant="secondary">Business workspace</Action><Action href="/benchmarks" variant="secondary">Weekly progress</Action></div></div></section>
    <section className="sla-card sla-account-section"><span className="sla-section-icon"><Icon name="lock" /></span><div><h2>Session</h2><p className="sla-muted">Signing out clears workspace data stored in this browser. Account data saved in the cloud, where available, is retained.</p><SignOutButton /></div></section>
  </div>;
}
