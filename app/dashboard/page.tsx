"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { useAccount } from "@/components/AppShell";
import { BusinessCard } from "@/components/BusinessCard";
import { MilestoneCard } from "@/components/MilestoneCard";
import { Action, Icon, PageHeading } from "@/components/Ui";
import { businessTagLabels, businesses } from "@/data/businesses";
import type { Business, SubscriptionTier } from "@/types/business";
import { hasTierAccess } from "@/utils/access";
import { defaultKpiData, filterBusinesses, getBusinessById, getBusinessSetupStrength, getChecklistCompletion, getDashboardAIRecommendations, getNextActionSuggestion, weekGroups } from "@/utils/benchmarks";
import { useAccessProfile, useActiveBlueprint, useBlueprintProgress, useBusinessPanel, useKpiState } from "@/utils/storage";

const filterIds = ["low2k", "low5k", "low10k", "solo", "crew", "high", "indoor", "outdoor", "mobile", "beginner", "recurring", "seasonal"] as const;
const prompts = ["What should I focus on this week?", "How should I price my services?", "How do I get my first customer?"];

function LaunchDashboard({ business, tier, isActive, promptName, onFinishNaming }: { business: Business; tier: SubscriptionTier; isActive: boolean; promptName: boolean; onFinishNaming: () => void }) {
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

  function editName() {
    setNameDraft(businessName);
    setEditing(true);
  }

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
  const setup = getBusinessSetupStrength(panel);
  const recommendations = getDashboardAIRecommendations(panel, kpis);
  const stats = getChecklistCompletion(taskProgress);
  const next = getNextActionSuggestion(business.executionPlan, taskProgress);
  const currentPhaseIndex = weekGroups.findIndex((group) => group.weeks.some((week) => !progress[week - 1]));
  const phase = business.blueprintPhases[currentPhaseIndex < 0 ? business.blueprintPhases.length - 1 : currentPhaseIndex];
  const hasCore = hasTierAccess(tier, "core");
  const hasCoach = hasTierAccess(tier, "pro");
  const taskHref = next && !next.completed && hasCore ? `/blueprint?task=${encodeURIComponent(business.executionPlan[next.stageIndex].checklist[next.taskIndex].id)}#roadmap` : "/blueprint";

  return <>
    <div ref={dashboardHeading} tabIndex={-1} aria-label="Business dashboard"><PageHeading eyebrow="Your business" title={businessName || business.name} description={businessName ? `${business.name} Blueprint · Your private workspace` : "Make this plan yours, then take it one step at a time."} action={!naming && hydrated ? <button type="button" className="sla-button sla-button--secondary" onClick={editName}>{businessName ? "Edit business name" : "Name your business"}</button> : undefined} /></div>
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
    <section className="sla-launch-hero">
      <div className="sla-launch-copy">
        <p className="sla-eyebrow"><Icon name="blueprint" size={16} />{isActive ? "Active blueprint" : "Your selected blueprint"}</p>
        <h2>{businessName ? "Your launch plan" : "Your Blueprint"}</h2>
        <p className="sla-muted">{phase.title} · {next?.weekLabel ?? "Week 1"}</p>
        <Action href="/blueprint">{hasCore ? "Continue Blueprint" : "View Blueprint"}</Action>
      </div>
      <div className="sla-hero-progress">
        <div className="sla-progress-dial" style={{ background: `conic-gradient(var(--accent-secondary) ${stats.percentage}%, var(--border) 0)` }}>
          <div><strong>{stats.percentage}%</strong><small>complete</small></div>
        </div>
        <div className="sla-hero-progress-copy"><strong>Launch progress</strong><span>{stats.completed} of {stats.total} tasks complete</span></div>
      </div>
    </section>
    <div className="sla-dashboard-grid">
      <section className="sla-card sla-next">
        <div className="sla-section-icon"><Icon name="briefcase" /></div>
        <div><p className="sla-eyebrow">Your next step</p><h2>{hasCore ? next?.title ?? "Review your roadmap" : "Unlock the launch roadmap"}</h2>
          <p className="sla-muted">{hasCore ? next?.description : "Get the full checklist, startup guidance and weekly action plan with Core."}</p>
          {hasCore && next && !next.completed && <p className="sla-task-meta"><Icon name="clock" size={15} />{next.weekLabel} · {next.effortLabel}</p>}
        </div>
        <Action href={hasCore ? taskHref : "/pricing?plan=core"} variant="secondary">{hasCore && next?.completed ? "Review roadmap" : hasCore ? "Start task" : "Compare plans"}</Action>
      </section>
      <section className="sla-card sla-metrics">
        <h2>Progress overview</h2>
        <dl><div><dt>Tasks done</dt><dd>{stats.completed}<small> / {stats.total}</small></dd></div><div><dt>Weeks done</dt><dd>{progress.filter(Boolean).length}<small> / 13</small></dd></div><div><dt>Launch progress</dt><dd>{stats.percentage}%</dd></div></dl>
      </section>
      <section className="sla-card sla-roadmap">
        <div className="sla-section-heading"><h2>Blueprint roadmap</h2><Action href="/blueprint#roadmap" variant="quiet">Full blueprint</Action></div>
        <ol>{business.blueprintPhases.map((item, index) => {
          const group = weekGroups[index];
          const completed = group?.weeks.filter((week) => progress[week - 1]).length ?? 0;
          const total = group?.weeks.length ?? 1;
          const state = completed === total ? "complete" : index === currentPhaseIndex ? "current" : "upcoming";
          return <li key={item.title} data-state={state}><span className="sla-phase-icon">{state === "complete" ? <Icon name="check" size={16} /> : index + 1}</span><div><strong>{item.title}</strong><small>{group?.title.split(":")[0]}</small></div><span className="sla-phase-status">{state === "complete" ? "Complete" : state === "current" ? "Current" : "Upcoming"}</span></li>;
        })}</ol>
      </section>
      <section className="sla-card sla-coach-tile">
        <div className="sla-section-icon"><Icon name="coach" /></div>
        <h2>AI Business Coach</h2><p className="sla-muted">Get help with your next decision using your Blueprint and business context.</p>
        <div className="sla-suggestions">{prompts.map((prompt) => <Action key={prompt} href={hasCoach ? `/ai-coach?draft=${encodeURIComponent(prompt)}` : "/pricing?plan=pro"} variant="quiet">{prompt}</Action>)}</div>
        <Action href={hasCoach ? "/ai-coach" : "/pricing?plan=pro"} variant="secondary">{hasCoach ? "Ask AI Coach" : "Explore Pro"}</Action>
      </section>
    </div>
    {hasCore && <MilestoneCard tasks={stats.completed} total={stats.total} firstWeekDone={Boolean(progress[0])} weeks={progress.filter(Boolean).length} />}
    <div className="sla-dashboard-support">
      <section className="sla-card"><div className="sla-section-heading"><h2>Business workspace</h2><Icon name="briefcase" size={18} /></div><p className="sla-muted">{hasCore ? `${setup.completed} of ${setup.total} setup items recorded` : "Available with Core"}</p><Action href="/business" variant="quiet">Open workspace</Action></section>
      <section className="sla-card"><div className="sla-section-heading"><h2>Weekly benchmarks</h2><Icon name="chart" size={18} /></div><p className="sla-muted">{hasCore ? `${kpis.leads} leads · ${kpis.quotes} quotes · ${kpis.jobs} jobs won` : "Available with Core"}</p><Action href="/benchmarks" variant="quiet">View benchmarks</Action></section>
      {hasCore && !!recommendations.length && <details className="sla-card sla-education"><summary>Suggested priorities</summary><ul className="mt-2 grid gap-3">{recommendations.map((item) => <li key={item.title}><strong>{item.title}</strong><p className="sla-muted">{item.body}</p>{item.href && <Action href={item.href} variant="quiet">Open</Action>}</li>)}</ul></details>}
    </div>
  </>;
}

export default function DashboardPage() {
  const { name } = useAccount();
  const { profile, setSelectedBusinessId } = useAccessProfile();
  const { activeBlueprintId } = useActiveBlueprint();
  const [query, setQuery] = useState("");
  const [namingBusiness, setNamingBusiness] = useState<string | null>(null);
  const [filters, setFilters] = useState<string[]>([]);
  const selected = getBusinessById(profile.selectedBusinessId);
  const matches = filterBusinesses(businesses, query, filters);

  function selectBusiness(id: string) {
    setSelectedBusinessId(id);
    setNamingBusiness(id);
  }

  return <div className="sla-page-stack">
    {selected ? <LaunchDashboard key={selected.id} business={selected} tier={profile.tier} isActive={activeBlueprintId === selected.id} promptName={namingBusiness === selected.id} onFinishNaming={() => setNamingBusiness(null)} /> : <>
      <PageHeading eyebrow="Your workspace" title={name ? `Welcome, ${name.split(/\s+/)[0]}` : "Welcome to your dashboard"} description="Pick a service idea and make it yours." />
      <section className="sla-launch-hero">
        <div className="sla-launch-copy"><p className="sla-eyebrow"><Icon name="blueprint" size={16} /> Get started</p><h2>Choose your business</h2><p className="sla-muted">Compare service ideas, preview a Blueprint and choose what you want to build.</p><Action href="#business-catalog">Explore businesses</Action></div>
        <ol className="sla-onboarding-steps"><li><span>1</span>Choose a service</li><li><span>2</span>Name your business</li><li><span>3</span>Try your first task</li></ol>
      </section></>}
    <section id="business-catalog" className="sla-catalog">
      <div className="sla-section-heading"><div><p className="sla-eyebrow">Resources</p><h2>Business library</h2><p className="sla-muted">Compare {businesses.length} service Blueprints and choose one to explore.</p></div></div>
      <div className="sla-catalog-controls">
        <label className="sla-search"><Icon name="search" size={18} /><input aria-label="Search businesses" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search businesses…" /></label>
        <details className="sla-filters"><summary><Icon name="filter" size={17} /> Filters{filters.length ? ` (${filters.length})` : ""}</summary><div className="sla-filter-options">{filterIds.map((id) => <button type="button" key={id} aria-pressed={filters.includes(id)} onClick={() => setFilters((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])}>{businessTagLabels[id]}</button>)}{filters.length > 0 && <button type="button" onClick={() => setFilters([])}>Clear filters</button>}</div></details>
      </div>
      <p className="sla-results" aria-live="polite">{matches.length} {matches.length === 1 ? "business" : "businesses"}</p>
      {matches.length ? <div className="sla-catalog-grid">{matches.map((candidate) => <BusinessCard key={candidate.id} business={candidate} tagLabels={businessTagLabels} onSelect={selectBusiness} isActiveBlueprint={activeBlueprintId === candidate.id} />)}</div> : <div className="sla-card sla-empty"><Icon name="search" /><h3>No businesses found</h3><p className="sla-muted">Try a different name or clear your filters.</p></div>}
    </section>
  </div>;
}
