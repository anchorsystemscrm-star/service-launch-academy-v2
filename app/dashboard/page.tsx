"use client";


import { useEffect, useRef, useState, type FormEvent } from "react";

import { useAccount } from "@/components/AppShell";
import { BusinessCard } from "@/components/BusinessCard";
import { ServiceArtwork, serviceTheme } from "@/components/ServiceArtwork";
import { MilestoneCard } from "@/components/MilestoneCard";
import { Action, Icon, PageHeading } from "@/components/Ui";
import { businessTagLabels, businesses } from "@/data/businesses";
import type { Business, SubscriptionTier } from "@/types/business";
import { hasTierAccess } from "@/utils/access";
import { defaultKpiData, filterBusinesses, getBusinessById, getChecklistCompletion, getNextActionSuggestion } from "@/utils/benchmarks";
import { useAccessProfile, useActiveBlueprint, useBlueprintProgress, useBusinessPanel, useKpiState } from "@/utils/storage";

const filterIds = ["low2k", "low5k", "low10k", "solo", "crew", "high", "indoor", "outdoor", "mobile", "beginner", "recurring", "seasonal"] as const;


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
  const { activeBlueprintId } = useActiveBlueprint();
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");
  const [namingBusiness, setNamingBusiness] = useState<string | null>(null);
  const [filters, setFilters] = useState<string[]>([]);
  const selected = getBusinessById(profile.selectedBusinessId);
  const matches = filterBusinesses(businesses, query, filters);
  const shown = showAll || query.trim() || filters.length ? matches : matches.slice(0, 6);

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
      </section></>}
    <section id="business-catalog" className="sla-catalog">
      <div className="sla-section-heading"><div><h2>{selected ? "Explore other services" : "Service ideas"}</h2><p className="sla-muted">Pick one to see a step-by-step plan.</p></div></div>
      <div className="sla-catalog-controls">
        <label className="sla-search"><Icon name="search" size={18} /><input aria-label="Search businesses" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search businesses…" /></label>
        <details className="sla-filters"><summary><Icon name="filter" size={17} /> Filters{filters.length ? ` (${filters.length})` : ""}</summary><div className="sla-filter-options">{filterIds.map((id) => <button type="button" key={id} aria-pressed={filters.includes(id)} onClick={() => setFilters((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])}>{businessTagLabels[id]}</button>)}{filters.length > 0 && <button type="button" onClick={() => setFilters([])}>Clear filters</button>}</div></details>
      </div>
      <p className="sla-results" aria-live="polite">{shown.length < matches.length ? `Showing ${shown.length} of ${matches.length} services` : `${matches.length} ${matches.length === 1 ? "service" : "services"}`}</p>
      {matches.length ? <div className="sla-catalog-grid">{shown.map((candidate) => <BusinessCard key={candidate.id} business={candidate} tagLabels={businessTagLabels} onSelect={selectBusiness} isActiveBlueprint={activeBlueprintId === candidate.id} />)}</div> : <div className="sla-card sla-empty"><Icon name="search" /><h3>No businesses found</h3><p className="sla-muted">Try a different name or clear your filters.</p></div>}
      {shown.length < matches.length && <button type="button" className="sla-button sla-button--secondary mt-4" onClick={() => setShowAll(true)}>See all {matches.length} services</button>}
    </section>
  </div>;
}
