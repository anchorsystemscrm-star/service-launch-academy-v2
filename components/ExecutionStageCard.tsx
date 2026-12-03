import Link from "next/link";
import type { ExecutionStage } from "@/types/business";
import { type ExecutionStageStatus, formatWeekLabel } from "@/utils/benchmarks";
import { taskHref } from "./BlueprintTaskDetail";
import { Icon, ProgressBar } from "./Ui";

const statusLabels: Record<ExecutionStageStatus, string> = {
  not_started: "Upcoming",
  in_progress: "In progress",
  completed: "Completed"
};

export function ExecutionStageCard({ stage, stageIndex, taskProgress, status, milestoneText, onToggleTask, currentTaskId }: {
  stage: ExecutionStage; stageIndex: number; taskProgress: boolean[]; status: ExecutionStageStatus;
  milestoneText: string; onToggleTask: (stage: number, task: number, checked: boolean) => void; currentTaskId?: string;
}) {
  const done = taskProgress.filter(Boolean).length;
  const total = stage.checklist.length;
  const isCurrent = stage.checklist.some((task) => task.id === currentTaskId);
  return <details className="sla-stage" open={isCurrent || undefined}>
    <summary>
      <span className="sla-phase-icon">{status === "completed" ? <Icon name="check" size={17} /> : stageIndex + 1}</span>
      <span className="sla-stage-label">{formatWeekLabel(stageIndex) !== stage.title && <small>{formatWeekLabel(stageIndex)}</small>}<strong>{stage.title}</strong></span>
      <span className="sla-stage-count">{done}/{total} · {isCurrent ? "Current" : statusLabels[status]}</span>
      <Icon name="chevron" size={16} />
    </summary>
    <div className="sla-stage-body">
      <p className="sla-muted">{stage.summary}</p>
      <ProgressBar value={total ? Math.round(done / total * 100) : 0} label={`${stage.title} progress`} />
      <ul>{stage.checklist.map((item, index) => <li key={item.id} data-current={item.id === currentTaskId} data-done={Boolean(taskProgress[index])}>
        <label className="sla-task-check"><input type="checkbox" checked={Boolean(taskProgress[index])} aria-label={`Complete ${item.title}`} onChange={(event) => onToggleTask(stageIndex, index, event.target.checked)} /></label>
        <Link href={taskHref(item.id)}><div><strong>{item.title}</strong><small>{taskProgress[index] ? "Complete" : item.id === currentTaskId ? "Up next" : "To do"}</small></div><Icon name="chevron" size={16} /></Link>
      </li>)}</ul>
      <details className="sla-stage-notes"><summary>Stage guidance</summary><div><p><strong>Milestone:</strong> {milestoneText}</p><p><strong>Rule:</strong> {stage.rule}</p><p><strong>Done means:</strong> {stage.successLooksLike}</p><p><strong>Next action:</strong> {stage.nextAction}</p><p>{stage.momentumMessages[status === "completed" ? "complete" : status === "in_progress" ? "inProgress" : "notStarted"]}</p>{stage.actions.map((action) => <p key={action}>{action}</p>)}</div></details>
    </div>
  </details>;
}
