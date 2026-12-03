"use client";

import { Icon, PageHeading } from "@/components/Ui";
import { KPIInputs } from "@/components/KPIInputs";
import { LockedFeatureCard } from "@/components/LockedFeatureCard";
import { WorkspaceSelectionEmptyState } from "@/components/WorkspaceSelectionEmptyState";
import { getCheckoutHref, hasTierAccess } from "@/utils/access";
import { defaultKpiData, getBusinessById, getTrackStatus, milestoneTemplate, buildBlueprint } from "@/utils/benchmarks";
import { getCompletedWeeks } from "@/utils/benchmarks";
import { useAccessProfile, useBlueprintProgress, useKpiState } from "@/utils/storage";

function BenchmarksWorkspace({ businessId }: { businessId: string }) {
  const business = getBusinessById(businessId);

  if (!business) {
    return null;
  }

  const { progress } = useBlueprintProgress(business.id, business.executionPlan);
  const { kpis, setKpis } = useKpiState(business.id, defaultKpiData);
  const completedWeeks = getCompletedWeeks(progress);
  const trackStatus = getTrackStatus(business, progress, kpis);
  const currentPhase = buildBlueprint(business).find((phase) => phase.title === trackStatus.phaseTitle);

  return <div className="sla-page-stack">
    <PageHeading eyebrow="Operate" title="Benchmarks" description={`${business.name} · ${trackStatus.phaseTitle}`} />
    <section className="sla-card sla-kpi-board">
      <div className="sla-section-heading"><div><h2>Weekly KPI snapshot</h2><p className="sla-muted">Update the latest figures for your business.</p></div><span className={trackStatus.onTrack ? "sla-badge" : "sla-badge sla-badge--warning"}>{trackStatus.onTrack ? "On track" : "Below target"}</span></div>
      <KPIInputs value={kpis} onChange={setKpis} />
      <div className="sla-kpi-guidance"><Icon name="chart" size={19} /><div><strong>Phase targets</strong><p className="sla-muted">{trackStatus.summary}</p>{currentPhase && <details><summary>See suggested actions</summary><ul>{currentPhase.tasks.slice(0, 3).map((task) => <li key={task}>{task}</li>)}</ul></details>}</div></div>
    </section>
    <section className="sla-card sla-week-timeline">
      <div className="sla-section-heading"><h2>Launch milestones</h2><span className="sla-badge">{completedWeeks}/13 complete</span></div>
      <ol>{milestoneTemplate.map((milestone, index) => <li key={milestone} data-done={Boolean(progress[index])}><span className="sla-phase-icon">{progress[index] ? <Icon name="check" size={15} /> : index + 1}</span><span>{milestone}</span></li>)}</ol>
    </section>
  </div>;
}

export default function BenchmarksPage() {
  const { profile } = useAccessProfile();
  const business = getBusinessById(profile.selectedBusinessId);
  const hasCoreAccess = hasTierAccess(profile.tier, "core");

  if (!hasCoreAccess) {
    return (
      <div className="mx-auto max-w-5xl animate-fade-up">
        <LockedFeatureCard
          title="Benchmarks unlock with Core"
          requiredTier="core"
          description="Preview is for exploring service opportunities. KPI tracking, on-track indicators, and weekly scorecards unlock in Core."
          bullets={[
            "Weekly lead, quote, jobs won, revenue, and review tracking",
            "Phase-aware benchmark targets and on-track status",
            "Timeline visibility to keep launch execution disciplined"
          ]}
          ctaHref={getCheckoutHref("core")}
        />
      </div>
    );
  }

  if (!business) {
    return (
      <WorkspaceSelectionEmptyState
        eyebrow="Benchmarks"
        title="Choose a business before tracking KPI progress"
        description="Benchmark data is now isolated per account and per selected business. Pick a service from Dashboard first so this page tracks your own leads, quotes, jobs, revenue, and reviews."
      />
    );
  }

  return <BenchmarksWorkspace key={business.id} businessId={business.id} />;
}
