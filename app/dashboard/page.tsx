"use client";


import { useEffect, useRef, useState, type FormEvent } from "react";

import { useAccount } from "@/components/AppShell";
import { BlueprintCatalog } from "@/components/BlueprintCatalog";
import { ServiceArtwork, serviceTheme } from "@/components/ServiceArtwork";
import { MilestoneCard } from "@/components/MilestoneCard";
import { Action, Icon, PageHeading } from "@/components/Ui";
import type { Business, SubscriptionTier } from "@/types/business";
import { hasTierAccess } from "@/utils/access";
import { defaultKpiData, getBusinessById, getChecklistCompletion, getNextActionSuggestion } from "@/utils/benchmarks";
import { useAccessProfile, useBlueprintProgress, useBusinessPanel, useKpiState } from "@/utils/storage";



function LaunchDashboard({ business, tier, promptName, onFinishNaming }: { business: Business; tier: SubscriptionTier; promptName: boolean; onFinishNaming: () => void }) {
  const { progress, taskProgress } = useBlueprintProgress(business.id, business.executionPlan);
  const { kpis } = useKpiState(business.id, defaultKpiData);
  const { panel, setField, hydrated } = useBusinessPanel(business, progress, taskProgress, kpis);
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const identityHeading = useRef<HTMLHeadingElement>(null);
  const dashboardHeading = useRef<HTMLDivElement>(null);
  const businessName = panel.businessName.trim();
  const naming = editing || (promptName && hydrated);

  useEffect(() => {
    if (naming && hydrated) identityHeading.current?.focus();
  }, [naming, hydrated]);

  function closeNaming() {
    setNameDraft("");
    setEditing(false);
    onFinishNaming();
    requestAnimationFrame(() => dashboardHeading.current?.focus());
  }

  function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated) return;
    const clean = (editing ? nameDraft : nameDraft || businessName).trim().replace(/\s+/g, " ").slice(0, 60);
    if (!clean && !editing) return;
    setField("businessName", clean);
    closeNaming();
  }
  const stats = getChecklistCompletion(taskProgress);
  const next = getNextActionSuggestion(business.executionPlan, taskProgress);
  const hasCore = hasTierAccess(tier, "core");
  const hasCoach = hasTierAccess(tier, "pro");
  const nextTask = hasCore && next && !next.completed ? next : null;
  const isStarterOffer = Boolean(nextTask?.title.match(/lock the starter offer|define your starter offer/i));
  const nextTitle = !hasCore ? "See your plan" : isStarterOffer ? "Write your first offer" : nextTask?.title ?? "Review your plan";
  const nextInfo = !hasCore ? "See what you’ll work on, from choosing what to sell to finding customers."
    : isStarterOffer ? "Tell a customer what you do in one sentence."
    : nextTask ? "Open the task for short instructions and examples." : "See what you finished and revisit any task.";
  const taskHref = nextTask ? `/blueprint?task=${encodeURIComponent(business.executionPlan[nextTask.stageIndex].checklist[nextTask.taskIndex].id)}#roadmap` : "/blueprint";

  return <>
    <div ref={dashboardHeading} tabIndex={-1} aria-label="Business dashboard"><PageHeading title={businessName || business.name} description={businessName ? `${business.name} plan` : "Your business plan"} /></div>
    {naming && <form className="sla-card sla-identity" onSubmit={saveName} aria-labelledby="business-name-heading">
      <div className="sla-section-icon"><Icon name="briefcase" /></div>
      <div><h2 id="business-name-heading" ref={identityHeading} tabIndex={-1}>What should we call your business?</h2>
        <p className="sla-muted">A working name is fine. You can change it anytime, and it stays in this browser.</p>
        <div className="sla-identity-fields"><label htmlFor="working-business-name">Business name<input id="working-business-name" name="working-business-name" type="text" autoComplete="off" maxLength={60} value={editing ? nameDraft : nameDraft || businessName} onChange={(event) => { setNameDraft(event.target.value); setEditing(true); }} placeholder="e.g. Weekend Shine" /></label>
          <button type="submit" className="sla-button sla-button--primary" disabled={!editing && !businessName}>Save name</button>
          <button type="button" className="sla-button sla-button--secondary" onClick={closeNaming}>{businessName ? "Cancel" : "Skip for now"}</button>
        </div>
      </div>
    </form>}
    {!naming && <section className="sla-card sla-dashboard-next sla-service-theme sla-selected-service" style={serviceTheme(business.id)} aria-labelledby="dashboard-next-title">
      <div className="sla-next-visual">
        <div><p className="sla-eyebrow">Next up{nextTask ? ` · ${nextTask.weekLabel} · ${nextTask.effortLabel}` : ""}</p>
          <h2 id="dashboard-next-title">{nextTitle}</h2><p className="sla-muted">{nextInfo}</p></div>
        <div className="sla-selected-art"><ServiceArtwork id={business.id} /></div>
      </div>
      <Action href={taskHref}>{nextTask ? "Start task" : hasCore ? "Open your plan" : "View Blueprint"}</Action>
      {hasCore && <div className="sla-dashboard-progress">
        <span>{stats.completed} of {stats.total} tasks done</span>
        {nextTask && <Action href="/blueprint#roadmap" variant="quiet" icon={false}>View roadmap</Action>}
      </div>}
    </section>}
    {hasCore && !naming && <MilestoneCard tasks={stats.completed} total={stats.total} firstWeekDone={Boolean(progress[0])} weeks={progress.filter(Boolean).length} />}
    <details className="sla-card sla-extra-tools">
      <summary>More tools and settings <Icon name="chevron" size={16} /></summary>
      <div className="sla-dashboard-support">
        <Action href="/account#business-name" variant="quiet">{businessName ? "Edit business name" : "Name your business"}</Action>
        <Action href="/account#blueprint-settings" variant="quiet">Blueprint settings</Action>
        <Action href="/business" variant="quiet">Business notes</Action>
        <Action href="/benchmarks" variant="quiet">Track quotes and jobs</Action>
        <Action href={hasCoach ? "/ai-coach" : "/pricing?plan=pro"} variant="quiet">AI Coach</Action>
      </div>
    </details>
  </>;
}

export default function DashboardPage() {
  const { name } = useAccount();
  const { profile, setSelectedBusinessId } = useAccessProfile();
  const [namingBusiness, setNamingBusiness] = useState<string | null>(null);
  const selected = getBusinessById(profile.selectedBusinessId);

  function selectBusiness(id: string) {
    setSelectedBusinessId(id);
    setNamingBusiness(id);
  }

  return <div className="sla-page-stack">
    {selected ? <LaunchDashboard key={selected.id} business={selected} tier={profile.tier} promptName={namingBusiness === selected.id} onFinishNaming={() => setNamingBusiness(null)} /> : <>
      <PageHeading eyebrow="Your workspace" title={name ? `Hi, ${name.split(/\s+/)[0]}` : "Let’s pick a business"} description="You only need one service idea to get started." />
      <section className="sla-card sla-dashboard-next">
        <p className="sla-eyebrow">First step</p><h2>Pick a service</h2><p className="sla-muted">Find one you’d like to try. You can change your mind later.</p>
        <Action href="#business-catalog">See service ideas</Action>
      </section><BlueprintCatalog onSelect={selectBusiness} /></>}
  </div>;
}
