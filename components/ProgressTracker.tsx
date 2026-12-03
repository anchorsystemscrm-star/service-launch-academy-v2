"use client";

import type { Phase } from "@/types/business";
import { getCompletedWeeks, weekGroups } from "@/utils/benchmarks";
import { Icon, ProgressBar } from "./Ui";

export function ProgressTracker({ progress, phases, onToggleWeek }: {
  progress: boolean[]; phases: Phase[]; onToggleWeek: (week: number, checked: boolean) => void;
}) {
  const completed = getCompletedWeeks(progress);
  const current = weekGroups.findIndex((group) => group.weeks.some((week) => !progress[week - 1]));
  return <aside className="sla-card sla-week-tracker">
    <div className="sla-section-heading"><h2>Weekly milestones</h2><span>{completed}/13</span></div>
    <ProgressBar value={Math.round(completed / 13 * 100)} label="Weekly milestone progress" />
    {weekGroups.map((group, index) => {
      const done = group.weeks.filter((week) => progress[week - 1]).length;
      return <details key={group.title} open={current === index || undefined}>
        <summary><span className="sla-phase-icon">{done === group.weeks.length ? <Icon name="check" size={15} /> : index + 1}</span><span><strong>{phases[index]?.title ?? group.title}</strong><small>{group.title.split(":")[0]} · {done === group.weeks.length ? "Complete" : index === current ? "Current" : "Upcoming"}</small></span><Icon name="chevron" size={14} /></summary>
        <p className="sla-muted">{phases[index]?.goal}</p>
        <ProgressBar value={Math.round(done / group.weeks.length * 100)} label={`${phases[index]?.title ?? group.title} progress`} />
        {group.weeks.map((week) => <label key={week}><input type="checkbox" checked={Boolean(progress[week - 1])} onChange={(event) => onToggleWeek(week - 1, event.target.checked)} />Week {week}</label>)}
      </details>;
    })}
  </aside>;
}
