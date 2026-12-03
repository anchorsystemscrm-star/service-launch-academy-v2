import type { ExecutionStage } from "@/types/business";
import { getCheckoutHref } from "@/utils/access";
import { formatWeekLabel, getBlueprintTaskCoachHref } from "@/utils/benchmarks";
import { BlueprintTaskSupportPanel } from "./BlueprintTaskSupportPanel";
import { Action, Icon } from "./Ui";

export function taskHref(id: string) {
  return `/blueprint?task=${encodeURIComponent(id)}#roadmap`;
}

export function BlueprintTaskDetail({ stages, id, progress, hasCoach, onToggle, onOutput }: {
  stages: ExecutionStage[]; id: string; progress: boolean[][]; hasCoach: boolean;
  onToggle: (stage: number, task: number, checked: boolean) => void; onOutput: (id: string) => void;
}) {
  const ordered = stages.flatMap((stage, stageIndex) => stage.checklist.map((item, taskIndex) => ({ item, stage, stageIndex, taskIndex })));
  const index = ordered.findIndex(({ item }) => item.id === id);
  const current = ordered[index];
  if (!current) return null;
  const { item, stage, stageIndex, taskIndex } = current;
  const starterOffer = /lock the starter offer|define your starter offer/i.test(item.title);
  const done = Boolean(progress[stageIndex]?.[taskIndex]);

  return <article className="sla-task-detail">
    <Action href="/blueprint#roadmap" variant="quiet" icon={false}>← Back to roadmap</Action>
    <p className="sla-eyebrow">{formatWeekLabel(stageIndex) === stage.title ? stage.title : `${formatWeekLabel(stageIndex)} · ${stage.title}`}</p>
    <h2>{starterOffer ? "Write your first offer" : item.title}</h2><p className="sla-muted">{starterOffer ? "Tell a customer what you do in one sentence." : item.instruction}</p>
    <details className="sla-task-more"><summary>Steps and examples <Icon name="chevron" size={16} /></summary><div className="sla-task-education">
      {starterOffer && !item.instructions.includes(item.instruction) && <p>{item.instruction}</p>}
      {item.instructions.length > 0 && <section><h3>What to do</h3><ol>{item.instructions.map((step, index) => <li key={index}>{step}</li>)}</ol></section>}
      {item.doneDefinition && <section><h3>Done looks like</h3><p>{item.doneDefinition}</p></section>}
      <BlueprintTaskSupportPanel item={item} aiHref={getBlueprintTaskCoachHref(item.aiPrompt)} hasAiAccess={hasCoach} aiUpgradeHref={getCheckoutHref("pro")} onPrimaryAction={() => onOutput(item.id)} />
    </div></details>
    <div className="sla-task-footer"><button type="button" aria-pressed={done} className={`sla-button sla-button--${done ? "secondary" : "primary"}`} onClick={() => onToggle(stageIndex, taskIndex, !done)}><Icon name="check" size={17} />{done ? "Reopen task" : "Mark complete"}</button>
      <div>{ordered[index - 1] && <Action href={taskHref(ordered[index - 1].item.id)} variant="quiet" icon={false}>Previous task</Action>}{ordered[index + 1] && <Action href={taskHref(ordered[index + 1].item.id)} variant="quiet">Next task</Action>}</div>
    </div>
  </article>;
}
