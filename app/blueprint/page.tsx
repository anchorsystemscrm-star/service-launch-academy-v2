"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BlueprintTaskDetail, taskHref } from "@/components/BlueprintTaskDetail";
import { Action, Icon } from "@/components/Ui";
import { Suspense, useEffect, useState } from "react";

import { BlueprintUpgradePrompt } from "@/components/BlueprintUpgradePrompt";
import { ExecutionStageCard } from "@/components/ExecutionStageCard";
import { LockedFeatureCard } from "@/components/LockedFeatureCard";
import { MobileBlueprintFocus } from "@/components/MobileBlueprintFocus";
import { PhaseCard } from "@/components/PhaseCard";
import { ProgressTracker } from "@/components/ProgressTracker";
import { ScriptCard } from "@/components/ScriptCard";
import { ServiceArtwork, serviceTheme } from "@/components/ServiceArtwork";
import { WorkspaceSelectionEmptyState } from "@/components/WorkspaceSelectionEmptyState";
import {
  AccessProfile,
  getCheckoutHref,
  getPricingHref,
  getUpgradeMessage,
  hasTierAccess,
  isExternalHref,
  tierLabels
} from "@/utils/access";
import {
  buildBlueprint,
  buildScripts,
  defaultKpiData,
  formatWeekLabel,
  getNextActionSuggestion,
  getChecklistCompletion,
  getExecutionStageStatus,
  getBusinessById,
  milestoneTemplate
} from "@/utils/benchmarks";
import { STARTER_BUSINESS_ID, STARTER_HREF } from "@/utils/blueprintStarter";
import { useAccessProfile, useBlueprintProgress, useBlueprintTaskOutputState, useBusinessPanel } from "@/utils/storage";

const tabs = [
  { id: "plan", label: "Your tasks", minTier: "core" },
  { id: "setup", label: "What you need", minTier: "core" },
  { id: "pricing", label: "What to charge", minTier: "core" },
  { id: "growth", label: "Finding customers", minTier: "core" },
  { id: "compliance", label: "Licenses and insurance", minTier: "core" },
  { id: "prompts", label: "Ask AI Coach", minTier: "pro" },
  { id: "systems", label: "Grow your business", minTier: "elite" }
] as const;

function BlueprintWorkspace({ businessId, profile }: { businessId: string; profile: AccessProfile }) {
  const requestedTask = useSearchParams().get("task");
  const business = getBusinessById(businessId);

  if (!business) {
    return null;
  }

  const activeBusiness = business;

  const { progress, taskProgress, setWeekComplete, setTaskComplete } = useBlueprintProgress(activeBusiness.id, activeBusiness.executionPlan);
  const { panel } = useBusinessPanel(activeBusiness, progress, taskProgress, defaultKpiData);
  const businessName = panel.businessName.trim();
  const { outputMap: taskOutputMap, setTaskHasOutput } = useBlueprintTaskOutputState(activeBusiness.id);
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>("plan");

  const phases = buildBlueprint(activeBusiness);
  const scripts = buildScripts(activeBusiness);
  const hasCoreAccess = hasTierAccess(profile.tier, "core");
  const hasProAccess = hasTierAccess(profile.tier, "pro");
  const canAccessSystems = hasTierAccess(profile.tier, "elite");
  const coreCheckoutHref = getCheckoutHref("core");
  const checklistStats = getChecklistCompletion(taskProgress);
  const selectedTask = activeBusiness.executionPlan.flatMap((stage) => stage.checklist).find((item) => item.id === requestedTask);
  const next = getNextActionSuggestion(activeBusiness.executionPlan, taskProgress);
  const currentTaskId = next && !next.completed ? activeBusiness.executionPlan[next.stageIndex].checklist[next.taskIndex].id : undefined;
  const stageStatuses = activeBusiness.executionPlan.map((stage, stageIndex) => ({
    stage,
    stageIndex,
    status: getExecutionStageStatus(progress, taskProgress, stageIndex)
  }));
  const currentStage =
    stageStatuses.find((item) => item.status !== "completed") ?? stageStatuses[stageStatuses.length - 1];
  const currentWeekLabel = currentStage ? formatWeekLabel(currentStage.stageIndex) : "Week 1";


  useEffect(() => {
    if (requestedTask) setActiveTab("plan");
  }, [requestedTask]);
  useEffect(() => {
    if (!hasCoreAccess) {
      setActiveTab("plan");
      return;
    }

    if (activeTab === "prompts" && !hasProAccess) {
      setActiveTab("plan");
    }

    if (activeTab === "systems" && !canAccessSystems) {
      setActiveTab(hasProAccess ? "prompts" : "plan");
    }
  }, [activeTab, canAccessSystems, hasCoreAccess, hasProAccess]);

  function renderPreviewExperience() {
    return (
      <div className="mt-6 grid w-full max-w-full gap-6 overflow-x-hidden xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <div className="grid gap-6">
          <section className="panel-surface w-full max-w-full overflow-hidden p-6">
            <h2 className="text-xl font-semibold text-white">At a glance</h2>
            <div className="mt-4 grid gap-3 text-sm text-slate-200">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 break-words">
                <span className="text-muted">Summary:</span> {activeBusiness.teaser}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 break-words">
                <span className="text-muted">Best for:</span> {activeBusiness.bestFitOperatorType}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 break-words">
                <span className="text-muted">Startup range:</span> {activeBusiness.startup_cost_range}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 break-words">
                <span className="text-muted">90-day revenue:</span> {activeBusiness.revenue_90_range}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 break-words">
                <span className="text-muted">Recurring potential:</span> {activeBusiness.recurringRevenuePotential}
              </div>
            </div>
          </section>

          <section className="panel-surface w-full max-w-full overflow-hidden p-6">
            <h2 className="text-xl font-semibold text-white">Why this business works</h2>
            <p className="mt-4 text-sm leading-6 text-muted">{activeBusiness.whyAttractive}</p>
            <ul className="mt-4 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
              {activeBusiness.pros.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="grid gap-6">
          {activeBusiness.previewTeasers.map((teaser) => (
            <LockedFeatureCard
              key={teaser.title}
              title={teaser.title}
              requiredTier={teaser.title.includes("Pro") ? "pro" : "core"}
              description={teaser.description}
              bullets={teaser.items}
              ctaHref={getCheckoutHref(teaser.title.includes("Pro") ? "pro" : "core")}
            />
          ))}

          <section className="panel-surface w-full max-w-full overflow-hidden p-6 sm:p-8">
            <h2 className="text-2xl font-semibold text-white">What you can see in Preview.</h2>
            <p className="mt-4 text-sm leading-6 text-muted">
              {getUpgradeMessage("core")} Upgrade to unlock startup requirements, software stack, licensing guidance, insurance guidance,
              pricing design, lead generation systems, and the weekly launch plan.
            </p>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {activeBusiness.goodFor.map((item) => (
                <div key={item} className="rounded-[24px] border border-white/10 bg-white/5 p-4 text-sm text-slate-200 break-words">
                  {item}
                </div>
              ))}
            </div>
            <div className="mt-6 flex w-full max-w-full flex-col gap-3 sm:flex-row sm:flex-wrap">
              {isExternalHref(coreCheckoutHref) ? (
                <a
                  href={coreCheckoutHref}
                  className="inline-flex items-center justify-center rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-semibold text-white transition hover:border-accent/80 hover:bg-accent/20"
                >
                  Upgrade to Core
                </a>
              ) : (
                <Link
                  href={coreCheckoutHref}
                  className="inline-flex items-center justify-center rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-semibold text-white transition hover:border-accent/80 hover:bg-accent/20"
                >
                  Upgrade to Core
                </Link>
              )}
              <Link
                href={getPricingHref()}
                className="compare-plans-cta inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold text-white transition"
              >
                Compare Plans
              </Link>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl overflow-x-hidden animate-fade-up sla-service-theme sla-blueprint-service" style={serviceTheme(activeBusiness.id)}>
      <section className="sla-card sla-blueprint-header" data-focused={Boolean(selectedTask)}>
        <div className="sla-blueprint-brand"><div><p className="sla-eyebrow">Your step-by-step plan</p><h1>{businessName || activeBusiness.name}</h1><p className="sla-muted">{businessName ? `${activeBusiness.name} · ` : ""}{currentWeekLabel}</p></div><ServiceArtwork id={activeBusiness.id} /></div>
        {hasCoreAccess && !selectedTask && activeTab === "plan" && <div className="sla-shortcuts">
          {currentTaskId && <Action href={taskHref(currentTaskId)}>Start next task</Action>}
          <span className="sla-muted">{checklistStats.completed} of {checklistStats.total} tasks done</span>
        </div>}
      </section>

      {!selectedTask && activeBusiness.id === STARTER_BUSINESS_ID && <section className="sla-card sla-starter-entry" aria-labelledby="starter-entry-heading">
        <div><p className="sla-eyebrow">Hands-on starter</p><h2 id="starter-entry-heading">Build your first job plan</h2><p className="sla-muted">Write your offer, price a practice job, and save a sample quote. Included with Preview.</p></div>
        <Action href={STARTER_HREF}>Open starter plan</Action>
      </section>}
      {!hasCoreAccess ? (
        <>
          <details className="sla-card sla-blueprint-tools">
            <summary>Plan settings <Icon name="chevron" size={16} /></summary>
            <Action href="/account#blueprint-settings" variant="secondary">Blueprint settings</Action>
          </details>
          {renderPreviewExperience()}
        </>
      ) : (
      <div className="sla-blueprint-layout">
        <div className="hidden min-w-0 max-w-full gap-3 lg:grid">
          <ProgressTracker
            progress={progress}
            phases={phases}
            onToggleWeek={setWeekComplete}
          />
          <details className="sla-card sla-education">
            <summary>Business at a glance</summary>
            <div className="mt-4 grid gap-3 text-sm text-slate-200">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-muted">Summary:</span> {activeBusiness.summary}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-muted">Startup Cost:</span> {activeBusiness.startup_cost_range}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-muted">90 Days (Gross):</span> {activeBusiness.revenue_90_range}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-muted">1 Year (Gross):</span> {activeBusiness.revenue_1yr_range}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-muted">Margin Range:</span> {activeBusiness.margin_range}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-muted">Difficulty:</span> {activeBusiness.difficulty}
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-muted">Recommended First Offer:</span> {activeBusiness.recommended_first_offer}
              </div>
            </div>
            <p className="mt-4 text-xs uppercase tracking-[0.18em] text-muted">Typical ranges; results vary.</p>
          </details>


        </div>

        <section id="roadmap" className="sla-blueprint-main min-w-0">
          {!selectedTask && <details className="sla-card sla-blueprint-tools">
            <summary>Guides and plan settings <Icon name="chevron" size={16} /></summary>
            <div className="sla-tabs" aria-label="Blueprint sections">
            {tabs.map((tab) => (
              hasTierAccess(profile.tier, tab.minTier) ? (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full max-w-full break-words rounded-2xl px-4 py-2.5 text-sm font-semibold transition sm:w-auto ${
                    activeTab === tab.id
                      ? "border border-accent/60 bg-accent/10 text-white"
                      : "border border-white/10 bg-white/5 text-slate-200 hover:border-white/20 hover:bg-white/10"
                  }`}
                >
                  {tab.label}
                </button>
              ) : (
                <button
                  key={tab.id}
                  type="button"
                  disabled
                  title={getUpgradeMessage(tab.minTier)}
                  className="w-full max-w-full cursor-not-allowed break-words rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-500 sm:w-auto"
                >
                  {tab.label}
                </button>
              )
            ))}
          </div>
            <div className="sla-shortcuts mt-2"><Action href="/account#blueprint-settings" variant="secondary">Blueprint settings</Action></div>
          </details>}

          {activeTab === "plan" && (
            <div className="sla-blueprint-plan">
              <MobileBlueprintFocus
                key={selectedTask?.id ?? activeBusiness.id}
                selectedTaskId={selectedTask?.id}
                businessId={activeBusiness.id}
                executionPlan={activeBusiness.executionPlan}
                phases={phases}
                progress={progress}
                taskProgress={taskProgress}
                taskOutputMap={taskOutputMap}
                onToggleTask={setTaskComplete}
                onToggleWeek={setWeekComplete}
                onTaskOutputGenerated={setTaskHasOutput}
                hasProAccess={hasProAccess}
              />
              <div className="hidden lg:grid gap-4">
                {selectedTask ? <BlueprintTaskDetail stages={activeBusiness.executionPlan} id={selectedTask.id} progress={taskProgress} hasCoach={hasProAccess} onToggle={setTaskComplete} onOutput={setTaskHasOutput} /> : <>
                  <header className="sla-section-heading"><div><h2>Your tasks</h2><p className="sla-muted">Start anywhere, or follow the steps in order.</p></div></header>
                  {stageStatuses.map(({ stage, stageIndex, status }) => (
                    <ExecutionStageCard key={stage.title} stage={stage} stageIndex={stageIndex} taskProgress={taskProgress[stageIndex] ?? []} status={status} milestoneText={milestoneTemplate[Math.min(stageIndex, milestoneTemplate.length - 1)]} onToggleTask={setTaskComplete} currentTaskId={currentTaskId} />
                  ))}
                  <details className="sla-card sla-education"><summary>Phase objectives and learning resources</summary><div className="mt-4 grid gap-4">{phases.map((phase) => <PhaseCard key={phase.title} phase={phase} />)}</div></details>
                </>}
              </div>
              <BlueprintUpgradePrompt tier={profile.tier} progressPercentage={checklistStats.percentage} />
            </div>
          )}

          {activeTab === "setup" && (
            <div className="mt-6 grid gap-6">
              <section className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold text-white">Startup requirements</h3>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Required items</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.startupRequirements.requiredItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Optional upgrades</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.startupRequirements.optionalItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Vehicle needs</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.startupRequirements.vehicleNeeds.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Core tools and equipment</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.startupRequirements.tools.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              <section className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold text-white">Software / apps / tools stack</h3>
                <div className="mt-4 grid gap-3">
                  {activeBusiness.softwareStack.map((item) => (
                    <div key={`${item.category}-${item.tool}`} className="w-full max-w-full overflow-hidden rounded-[20px] border border-white/10 bg-slate-950/40 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-white">{item.category}</p>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-200">
                          {item.requirement}
                        </span>
                      </div>
                      <p className="mt-2 break-words text-sm text-slate-100">{item.tool}</p>
                      <p className="mt-2 break-words text-sm leading-6 text-muted">{item.notes}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold text-white">Startup budget buckets</h3>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {activeBusiness.startupRequirements.budgetBuckets.map((bucket) => (
                    <div key={bucket.label} className="w-full max-w-full overflow-hidden rounded-[20px] border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{bucket.label}</p>
                      <p className="mt-2 text-sm font-semibold text-white">{bucket.range}</p>
                      <p className="mt-2 break-words text-sm leading-6 text-muted">{bucket.note}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "pricing" && (
            <div className="mt-6 grid gap-4">
              <section className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold text-white">Offer and pricing setup</h3>
                <div className="mt-4 grid gap-4 lg:grid-cols-3">
                  <div className="w-full max-w-full overflow-hidden rounded-[20px] border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Starter</p>
                    <p className="mt-2 break-words text-sm text-white">{activeBusiness.offerPricing.starterOffer}</p>
                  </div>
                  <div className="w-full max-w-full overflow-hidden rounded-[20px] border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Standard</p>
                    <p className="mt-2 break-words text-sm text-white">{activeBusiness.offerPricing.standardOffer}</p>
                  </div>
                  <div className="w-full max-w-full overflow-hidden rounded-[20px] border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Premium</p>
                    <p className="mt-2 break-words text-sm text-white">{activeBusiness.offerPricing.premiumOffer}</p>
                  </div>
                </div>
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Add-ons and upsells</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {[...activeBusiness.offerPricing.addOns, ...activeBusiness.offerPricing.sampleUpsells].map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Pricing notes</p>
                    <p className="mt-3 break-words text-sm leading-6 text-muted">{activeBusiness.offerPricing.minimumPriceGuidance}</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.offerPricing.pricingNotes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              <section className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold text-white">Sales scripts</h3>
                <div className="mt-4 grid gap-4">
                  {scripts.map((script) => (
                    <ScriptCard key={script.title} script={script} />
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "growth" && (
            <div className="mt-6 grid gap-6">
              <section className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold text-white">Finding customers</h3>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  {[
                    { title: "Where to find your first customers", items: activeBusiness.acquisitionPlan.bestFirstLeadSources },
                    { title: "Online sources", items: activeBusiness.acquisitionPlan.onlineSources },
                    { title: "Offline sources", items: activeBusiness.acquisitionPlan.offlineSources },
                    { title: "Ways to meet local customers", items: activeBusiness.acquisitionPlan.localOutreachIdeas },
                    { title: "Referral ideas", items: activeBusiness.acquisitionPlan.referralIdeas },
                    { title: "Neighborhood marketing", items: activeBusiness.acquisitionPlan.neighborhoodMarketingIdeas },
                    { title: "Ways to show people your work", items: activeBusiness.acquisitionPlan.socialProofIdeas },
                    { title: "Before / after content", items: activeBusiness.acquisitionPlan.beforeAfterContentIdeas }
                  ].map(({ title, items }) => (
                    <div key={title} className="w-full max-w-full overflow-hidden rounded-[20px] border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-sm font-semibold text-white">{title}</p>
                      <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                        {items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold text-white">Operations setup</h3>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  {[
                    { title: "Lead response", items: activeBusiness.operationsSetup.leadResponseProcess },
                    { title: "Quoting", items: activeBusiness.operationsSetup.quotingProcess },
                    { title: "Scheduling", items: activeBusiness.operationsSetup.schedulingProcess },
                    { title: "Job prep", items: activeBusiness.operationsSetup.jobPrep },
                    { title: "Completion checklist", items: activeBusiness.operationsSetup.completionChecklist },
                    { title: "Invoicing", items: activeBusiness.operationsSetup.invoicing },
                    { title: "Review requests", items: activeBusiness.operationsSetup.reviewRequestProcess },
                    { title: "Follow-up", items: activeBusiness.operationsSetup.followUpProcess }
                  ].map(({ title, items }) => (
                    <div key={title} className="w-full max-w-full overflow-hidden rounded-[20px] border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-sm font-semibold text-white">{title}</p>
                      <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                        {items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "compliance" && (
            <div className="mt-6 grid gap-6">
              <section className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold text-white">Licensing guidance</h3>
                <p className="mt-4 break-words text-sm leading-6 text-muted">{activeBusiness.licensingGuidance.disclaimer}</p>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Where to check</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.licensingGuidance.whereToCheck.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Checklist</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.licensingGuidance.checklist.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Common categories</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.licensingGuidance.commonCategories.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Questions for local agencies</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.licensingGuidance.agencyPrompts.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              <section className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                <h3 className="text-lg font-semibold text-white">Insurance guidance</h3>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  {[
                    ["General liability", activeBusiness.insuranceGuidance.generalLiability],
                    ["Commercial auto", activeBusiness.insuranceGuidance.commercialAuto],
                    ["Workers comp", activeBusiness.insuranceGuidance.workersComp],
                    ["Equipment coverage", activeBusiness.insuranceGuidance.equipmentCoverage]
                  ].map(([title, copy]) => (
                    <div key={title} className="w-full max-w-full overflow-hidden rounded-[20px] border border-white/10 bg-slate-950/40 p-4">
                      <p className="text-sm font-semibold text-white">{title}</p>
                      <p className="mt-3 break-words text-sm leading-6 text-muted">{copy}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Questions to ask your agent</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.insuranceGuidance.questionsToAsk.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="min-w-0 max-w-full">
                    <p className="text-sm font-semibold text-white">Documents to keep on file</p>
                    <ul className="mt-3 grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                      {activeBusiness.insuranceGuidance.documentsToKeep.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === "prompts" && hasProAccess && (
            <div className="mt-6 grid gap-6">
              {(
                [
                  ["setup", activeBusiness.promptSuggestions.setup],
                  ["pricing", activeBusiness.promptSuggestions.pricing],
                  ["marketing", activeBusiness.promptSuggestions.marketing],
                  ["operations", activeBusiness.promptSuggestions.operations],
                  ["sales", activeBusiness.promptSuggestions.sales]
                ] as const
              ).map(([category, prompts]) => (
                <section key={category} className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                  <h3 className="text-lg font-semibold capitalize text-white">{category} prompts</h3>
                  <ul className="mt-4 grid gap-3 pl-5 text-sm leading-6 text-slate-200">
                    {prompts.map((prompt) => (
                      <li key={prompt}>{prompt}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}

          {activeTab === "prompts" && !hasProAccess && (
            <div className="mt-6">
              <LockedFeatureCard
                title="Pro unlocks service-specific AI prompts"
                requiredTier="pro"
                description="Prompt categories are structured around setup, pricing, marketing, operations, and sales so the AI coach never feels blank."
                bullets={[
                  "Setup prompts for licensing, insurance, and software choices",
                  "Pricing prompts for package design and objection handling",
                  "Marketing and sales prompts for posts, scripts, and follow-up"
                ]}
                ctaHref={getCheckoutHref("pro")}
              />
            </div>
          )}

          {activeTab === "systems" && canAccessSystems && (
            <div className="mt-6 grid gap-6">
              <p className="section-copy break-words">
                Use these workflow examples to organize lead handling, quote follow-up, scheduling and reminders.
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                {[
                  {
                    title: "From first message to booked job",
                    body: "New Lead → Contacted → Quote Sent → Won/Lost. Keep every opportunity visible."
                  },
                  {
                    title: "Missed Call Text-Back",
                    body: 'If you miss a call, send an instant "Sorry I missed you" message with booking link.'
                  },
                  {
                    title: "Follow-Up Automation",
                    body: "Trigger Day 2 / Day 7 reminders for open quotes so leads do not go cold."
                  },
                  {
                    title: "Scheduling + Invoices",
                    body: "Book jobs, send confirmation reminders, and issue invoices after completion."
                  }
                ].map((item) => (
                  <article key={item.title} className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-5">
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-3 break-words text-sm leading-6 text-slate-200">{item.body}</p>
                  </article>
                ))}
              </div>

              <div className="grid gap-3">
                {[
                  {
                    title: "Automation 1: New Lead Nurture",
                    body: "Immediately sends a thank-you text, requests service details, and creates a task to call within 15 minutes during business hours."
                  },
                  {
                    title: "Automation 2: Missed Call Recovery",
                    body: "Triggers a polite text with service menu and call-back button whenever an inbound call is missed."
                  },
                  {
                    title: "Automation 3: Quote Follow-Up",
                    body: "If quote remains open after 48 hours, sends a check-in text. If still open after 7 days, sends final reminder and limited-slot note."
                  },
                  {
                    title: "Automation 4: Review Request",
                    body: "One day after paid invoice, sends review request with direct review link and a short thank-you message."
                  }
                ].map((automation) => (
                  <details key={automation.title} className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-white/5 px-5 py-4">
                    <summary className="cursor-pointer break-words text-sm font-semibold text-white">{automation.title}</summary>
                    <p className="mt-3 break-words text-sm leading-6 text-slate-200">{automation.body}</p>
                  </details>
                ))}
              </div>
            </div>
          )}

        </section>
      </div>
      )}
    </div>
  );
}

export default function BlueprintPage() {
  const { profile } = useAccessProfile();
  const business = getBusinessById(profile.selectedBusinessId);

  if (!business) {
    return (
      <WorkspaceSelectionEmptyState
        eyebrow="Blueprint"
        title="Choose a business before opening the blueprint"
        description="Pick a service on Home to see what to do first."
      />
    );
  }

  return <Suspense fallback={<p role="status">Loading Blueprint…</p>}><BlueprintWorkspace key={business.id} businessId={business.id} profile={profile} /></Suspense>;
}
