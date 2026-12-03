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
    <PageHeading title="Weekly progress" description={business.name} />
    <section className="sla-card sla-kpi-board">
      <div className="sla-section-heading"><div><h2>What happened this week?</h2><p className="sla-muted">Start with these three numbers. Zero is fine when you’re starting out.</p></div></div>
      <KPIInputs value={kpis} onChange={setKpis} />
      <details className="sla-week-terms">
        <summary>Compare with weekly goals</summary>
        <div className="sla-kpi-guidance"><Icon name="chart" size={19} /><div>
          <strong>{trackStatus.score} of 4 suggested goals reached</strong>
          <p className="sla-muted">These are guideposts for your current stage, not a grade.</p>
          {currentPhase && <details><summary>What to try next</summary><ul>{currentPhase.tasks.slice(0, 3).map((task) => <li key={task}>{task}</li>)}</ul></details>}
        </div></div>
      </details>
      <details className="sla-week-terms">
        <summary>Business words you’ll hear</summary>
        <dl>
          <div><dt>Lead</dt><dd>Someone who might hire you.</dd></div>
          <div><dt>Quote or estimate</dt><dd>The price you give someone before they book.</dd></div>
          <div><dt>KPI, or key performance indicator</dt><dd>A number you track to see how your business is doing, like jobs booked.</dd></div>
          <div><dt>Benchmark</dt><dd>A goal or reference point you compare your numbers with.</dd></div>
        </dl>
      </details>
    </section>
    <section className="sla-card sla-week-timeline">
      <div className="sla-section-heading"><h2>Weeks you’ve finished</h2><span className="sla-badge">{completedWeeks}/13 complete</span></div>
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
          title="Track your week with Core"
          requiredTier="core"
          description="Preview lets you explore plans. Core lets you keep track of estimates, jobs, and money earned."
          bullets={[
            "See how many people asked about your work",
            "Record estimates and jobs booked",
            "Compare your progress with suggested weekly goals"
          ]}
          ctaHref={getCheckoutHref("core")}
        />
      </div>
    );
  }

  if (!business) {
    return (
      <WorkspaceSelectionEmptyState
        eyebrow="Weekly progress"
        title="Pick a service before tracking your week"
        description="Choose a service on Home first. Then you can record estimates and jobs for that business."
      />
    );
  }

  return <BenchmarksWorkspace key={business.id} businessId={business.id} />;
}
