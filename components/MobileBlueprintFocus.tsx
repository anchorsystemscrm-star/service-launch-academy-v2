import { useEffect, useMemo, useRef, useState } from "react";

import { Action, Icon, ProgressBar } from "@/components/Ui";
import { taskHref } from "@/components/BlueprintTaskDetail";
import { BlueprintCelebrationOverlay } from "@/components/BlueprintCelebrationOverlay";
import { BlueprintTaskSupportPanel } from "@/components/BlueprintTaskSupportPanel";
import { ExecutionStageCard } from "@/components/ExecutionStageCard";
import { PhaseCard } from "@/components/PhaseCard";
import { ExecutionStage, Phase } from "@/types/business";
import { getCheckoutHref } from "@/utils/access";
import {
  ExecutionStageStatus,
  blueprintMilestones,
  executionStageWeekMap,
  getBlueprintGuidedAction,
  getBlueprintTaskCoachHref,
  getChecklistCompletion,
  getExecutionStageStatus,
  getMilestoneState,
  milestoneTemplate
} from "@/utils/benchmarks";
import { useBlueprintMilestones } from "@/utils/storage";

type MobileView = "focus" | "checklist" | "full";

type TaskPosition = {
  stageIndex: number;
  taskIndex: number;
};

type CelebrationState = {
  variant: "week" | "blueprint";
  eyebrow: string;
  title: string;
  message: string;
  stats: Array<{ label: string; value: string }>;
  advanceTarget: TaskPosition;
};

interface MobileBlueprintFocusProps {
  selectedTaskId?: string;
  businessId: string;
  executionPlan: ExecutionStage[];
  phases: Phase[];
  progress: boolean[];
  taskProgress: boolean[][];
  taskOutputMap: Record<string, boolean>;
  onToggleTask: (stageIndex: number, taskIndex: number, checked: boolean) => void;
  onToggleWeek: (weekIndex: number, checked: boolean) => void;
  onTaskOutputGenerated: (taskId: string) => void;
  hasProAccess: boolean;
}

const stepRewardCopy = [
  "Task complete",
  "Progress saved",
  "Momentum building",
  "Nice — keep moving",
  "Locked in"
] as const;

function getFallbackPosition(executionPlan: ExecutionStage[]): TaskPosition {
  const lastStageIndex = Math.max(executionPlan.length - 1, 0);
  const lastTaskIndex = Math.max((executionPlan[lastStageIndex]?.checklist.length ?? 1) - 1, 0);

  return { stageIndex: lastStageIndex, taskIndex: lastTaskIndex };
}

function getFirstIncompletePosition(executionPlan: ExecutionStage[], taskProgress: boolean[][]): TaskPosition {
  for (let stageIndex = 0; stageIndex < executionPlan.length; stageIndex += 1) {
    const stageTasks = taskProgress[stageIndex] ?? [];

    for (let taskIndex = 0; taskIndex < executionPlan[stageIndex].checklist.length; taskIndex += 1) {
      if (!stageTasks[taskIndex]) {
        return { stageIndex, taskIndex };
      }
    }
  }

  return getFallbackPosition(executionPlan);
}

export function MobileBlueprintFocus({
  selectedTaskId,
  businessId,
  executionPlan,
  phases,
  progress,
  taskProgress,
  taskOutputMap,
  onToggleTask,
  onToggleWeek,
  onTaskOutputGenerated,
  hasProAccess
}: MobileBlueprintFocusProps) {
  const [view, setView] = useState<MobileView>(selectedTaskId ? "focus" : "checklist");
  const [activeTask, setActiveTask] = useState<TaskPosition>(() => {
    const stageIndex = executionPlan.findIndex((stage) => stage.checklist.some((item) => item.id === selectedTaskId));
    return stageIndex < 0 ? getFirstIncompletePosition(executionPlan, taskProgress) : {
      stageIndex, taskIndex: executionPlan[stageIndex].checklist.findIndex((item) => item.id === selectedTaskId)
    };
  });
  const [expandedStageIndex, setExpandedStageIndex] = useState(activeTask.stageIndex);
  const [rewardCopy, setRewardCopy] = useState<string | null>(null);
  const [isAnimatingComplete, setIsAnimatingComplete] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);
  const [completedOpen, setCompletedOpen] = useState(false);
  const [milestoneToast, setMilestoneToast] = useState<{ title: string; description: string } | null>(null);
  const timeoutRefs = useRef<number[]>([]);
  const { milestones, setMilestoneAchieved } = useBlueprintMilestones(businessId);

  if (!executionPlan.length) {
    return null;
  }

  const checklistStats = getChecklistCompletion(taskProgress);
  const stageStatuses = useMemo(
    () =>
      executionPlan.map((stage, stageIndex) => ({
        stage,
        stageIndex,
        status: getExecutionStageStatus(progress, taskProgress, stageIndex)
      })),
    [executionPlan, progress, taskProgress]
  );
  const currentStageData = stageStatuses[activeTask.stageIndex] ?? stageStatuses[0];

  if (!currentStageData) {
    return null;
  }

  const activeStage = currentStageData.stage;
  const activeStageTasks = taskProgress[activeTask.stageIndex] ?? [];
  const activeTaskItem = activeStage.checklist[activeTask.taskIndex];

  if (!activeTaskItem) {
    return null;
  }

  const previousTask = activeStage.checklist[activeTask.taskIndex - 1] ?? executionPlan[activeTask.stageIndex - 1]?.checklist.slice(-1)[0];
  const followingTask = activeStage.checklist[activeTask.taskIndex + 1] ?? executionPlan[activeTask.stageIndex + 1]?.checklist[0];
  const starterOffer = /lock the starter offer|define your starter offer/i.test(activeTaskItem.title);
  const activeTaskComplete = activeStageTasks[activeTask.taskIndex] ?? false;
  const activeTaskHasOutput = Boolean(taskOutputMap[activeTaskItem.id]);
  const guidedAction = getBlueprintGuidedAction(activeTaskHasOutput, activeTaskComplete);
  const stageCompletedCount = activeStageTasks.filter(Boolean).length;
  const stageTaskTotal = activeStage.checklist.length;
  const stageProgressPercent = stageTaskTotal === 0 ? 0 : Math.round((stageCompletedCount / stageTaskTotal) * 100);
  const remainingTasks = Math.max(stageTaskTotal - stageCompletedCount, 0);
  const completedTasks = executionPlan.flatMap((stage, stageIndex) =>
    stage.checklist.flatMap((item, taskIndex) =>
      taskProgress[stageIndex]?.[taskIndex]
        ? [
            {
              stageIndex,
              taskIndex,
              stageTitle: stage.title,
              item
            }
          ]
        : []
    )
  );

  useEffect(() => {
    if (selectedTaskId || isAnimatingComplete || celebration) {
      return;
    }

    const currentTaskDone = taskProgress[activeTask.stageIndex]?.[activeTask.taskIndex] ?? false;

    if (!currentTaskDone) {
      return;
    }

    const nextPosition = getFirstIncompletePosition(executionPlan, taskProgress);
    setActiveTask(nextPosition);
    setExpandedStageIndex(nextPosition.stageIndex);
  }, [activeTask, celebration, executionPlan, isAnimatingComplete, taskProgress]);

  useEffect(() => {
    return () => {
      timeoutRefs.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    };
  }, []);

  function queueTimeout(callback: () => void, delay: number) {
    const timeoutId = window.setTimeout(callback, delay);
    timeoutRefs.current.push(timeoutId);
  }

  function setFocusedTask(position: TaskPosition) {
    setActiveTask(position);
    setExpandedStageIndex(position.stageIndex);
    setView("focus");
  }

  function dismissCelebration(nextView: MobileView = "focus") {
    if (!celebration) {
      return;
    }

    setActiveTask(celebration.advanceTarget);
    setExpandedStageIndex(celebration.advanceTarget.stageIndex);
    setView(nextView);
    setCelebration(null);
  }

  function handleReopenTask(stageIndex: number, taskIndex: number) {
    onToggleTask(stageIndex, taskIndex, false);
    (executionStageWeekMap[stageIndex] ?? []).forEach((week) => onToggleWeek(week - 1, false));
    setCelebration(null);
    setRewardCopy("Task reopened");
    setFocusedTask({ stageIndex, taskIndex });
    queueTimeout(() => setRewardCopy(null), 1400);
  }

  function handleCompleteTask() {
    if (activeTaskComplete || isAnimatingComplete) {
      return;
    }

    const nextTaskProgress = taskProgress.map((stageTasks, stageIndex) => {
      const targetLength = executionPlan[stageIndex]?.checklist.length ?? stageTasks.length;
      const copy = Array.isArray(stageTasks) ? [...stageTasks] : new Array(targetLength).fill(false);

      while (copy.length < targetLength) {
        copy.push(false);
      }

      return copy;
    });

    if (!nextTaskProgress[activeTask.stageIndex]) {
      nextTaskProgress[activeTask.stageIndex] = new Array(activeStage.checklist.length).fill(false);
    }

    nextTaskProgress[activeTask.stageIndex][activeTask.taskIndex] = true;

    const nextChecklistStats = getChecklistCompletion(nextTaskProgress);
    const weekComplete = nextTaskProgress[activeTask.stageIndex].every(Boolean);
    const nextWeeks = [...progress];
    const fullBlueprintComplete = nextChecklistStats.total > 0 && nextChecklistStats.completed === nextChecklistStats.total;
    const nextPosition = fullBlueprintComplete
      ? getFallbackPosition(executionPlan)
      : getFirstIncompletePosition(executionPlan, nextTaskProgress);
    const rewardIndex = (nextChecklistStats.completed - 1) % stepRewardCopy.length;
    const orderedMilestones = [
      "full_blueprint_completed",
      "first_phase_completed",
      "first_five_tasks_completed",
      "first_week_completed",
      "first_task_completed"
    ] as const;

    setRewardCopy(stepRewardCopy[Math.max(rewardIndex, 0)]);
    setIsAnimatingComplete(true);
    onToggleTask(activeTask.stageIndex, activeTask.taskIndex, true);

    if (weekComplete) {
      (executionStageWeekMap[activeTask.stageIndex] ?? []).forEach((week) => {
        nextWeeks[week - 1] = true;
        onToggleWeek(week - 1, true);
      });
    }

    const nextMilestoneState = getMilestoneState(nextWeeks, nextTaskProgress);
    const unlockedMilestones = orderedMilestones.filter((key) => nextMilestoneState[key] && !milestones[key]);
    unlockedMilestones.forEach((key) => setMilestoneAchieved(key, true));
    const subtleMilestone = unlockedMilestones.find(
      (key) => key !== "first_week_completed" && key !== "full_blueprint_completed"
    );

    if (subtleMilestone) {
      setMilestoneToast({
        title: blueprintMilestones[subtleMilestone].title,
        description: blueprintMilestones[subtleMilestone].description
      });
      queueTimeout(() => setMilestoneToast(null), 2600);
    }

    if (fullBlueprintComplete) {
      queueTimeout(() => {
        setIsAnimatingComplete(false);
        setCelebration({
          variant: "blueprint",
          eyebrow: "Blueprint Complete",
          title: "Execution Locked In",
          message: "You completed every tracked step in the blueprint. Review the full operating system or move straight into execution support.",
          stats: [
            { label: "Tasks complete", value: `${nextChecklistStats.completed}/${nextChecklistStats.total}` },
            { label: "Stages cleared", value: `${executionPlan.length}` }
          ],
          advanceTarget: nextPosition
        });
      }, 700);

      queueTimeout(() => setRewardCopy(null), 2200);
      return;
    }

    if (weekComplete) {
      queueTimeout(() => {
        setIsAnimatingComplete(false);
        setCelebration({
          variant: "week",
          eyebrow: "Week Complete",
          title: "Momentum Unlocked",
          message: `You finished ${activeStage.title}. Lock the result in, then move into the next stage with clean momentum.`,
          stats: [
            { label: "Stage progress", value: `${activeStage.checklist.length}/${activeStage.checklist.length}` },
            { label: "Overall progress", value: `${nextChecklistStats.percentage}%` }
          ],
          advanceTarget: nextPosition
        });
      }, 700);

      queueTimeout(() => setRewardCopy(null), 2200);
      return;
    }

    queueTimeout(() => {
      setActiveTask(nextPosition);
      setExpandedStageIndex(nextPosition.stageIndex);
      setIsAnimatingComplete(false);
    }, 700);

    queueTimeout(() => setRewardCopy(null), 1800);
  }

  return (
    <>
      <div className="grid w-full max-w-full gap-4 overflow-x-hidden lg:hidden">
        <div className="sla-mobile-roadmap-toolbar">
          {!selectedTaskId && <div className="sla-tabs" aria-label="Roadmap views">{(["checklist", "focus", "full"] as const).map((mode) =>
            <button type="button" key={mode} aria-pressed={view === mode} onClick={() => setView(mode)}>{mode === "focus" ? "Current task" : mode === "checklist" ? "Task list" : "All weeks"}</button>
          )}</div>}
          {rewardCopy && <p className="sla-notice" role="status">{rewardCopy}</p>}
          {milestoneToast && <div className="sla-notice" role="status"><strong>{milestoneToast.title}</strong><p>{milestoneToast.description}</p></div>}
        </div>

        {view === "focus" && (
          <div className="grid gap-3">
          <Action href="/blueprint#roadmap" variant="quiet" icon={false}>← Back to roadmap</Action>
          <div
            key={`${activeTask.stageIndex}-${activeTask.taskIndex}`}
            className={`relative w-full max-w-full overflow-hidden rounded-[30px] border border-white/10 bg-panel-gradient p-5 shadow-card ${
              isAnimatingComplete ? "" : "animate-fade-up"
            }`}
          >
            <div>
              <div className="flex w-full max-w-full flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 max-w-full">
                  <p className="sla-eyebrow">{activeStage.title} · Task {activeTask.taskIndex + 1} of {stageTaskTotal}</p>
                  <h3 className="mt-2 break-words text-xl font-semibold text-white">{starterOffer ? "Write your first offer" : activeTaskItem.title}</h3>
                </div>

              </div>

              <p className="mt-4 break-words text-sm leading-6 text-slate-100">{starterOffer ? "Tell a customer what you do in one sentence." : activeTaskItem.instruction}</p>

              <button type="button" className="sla-button sla-button--primary sla-mobile-complete" onClick={handleCompleteTask} disabled={activeTaskComplete || isAnimatingComplete}>
                <Icon name="check" size={17} />{activeTaskComplete ? "Completed" : "Mark complete"}
              </button>
              <details className="sla-task-more">
                <summary>Steps and examples <Icon name="chevron" size={16} /></summary>
                <div className="sla-task-education">
                  {starterOffer && !activeTaskItem.instructions.includes(activeTaskItem.instruction) && <p>{activeTaskItem.instruction}</p>}
                  {activeTaskItem.instructions.length > 0 && <section><h3>What to do</h3><ol>{activeTaskItem.instructions.map((step, index) => <li key={index}>{step}</li>)}</ol></section>}
                  <section><h3>What to have when you’re done</h3><p>{activeTaskItem.doneDefinition}</p></section>
                </div>
                <div className="sla-shortcuts">
                  {previousTask && <Action href={taskHref(previousTask.id)} variant="quiet" icon={false}>Previous task</Action>}
                  {followingTask && <Action href={taskHref(followingTask.id)} variant="quiet">Next task</Action>}
                </div>
              <div className="mt-4">
                <BlueprintTaskSupportPanel
                  item={activeTaskItem}
                  aiHref={getBlueprintTaskCoachHref(activeTaskItem.aiPrompt)}
                  hasAiAccess={hasProAccess}
                  aiUpgradeHref={getCheckoutHref("pro")}
                  highlightPrimary={guidedAction === "generate_ai"}
                  onPrimaryAction={() => onTaskOutputGenerated(activeTaskItem.id)}
                  compact
                />
              </div>
              </details>

              <div className="mt-5 grid gap-3">
                <div className="grid w-full max-w-full grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setView("checklist")}
                    className="w-full max-w-full rounded-[20px] border border-white/10 bg-black/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 transition hover:border-white/20 hover:bg-white/10"
                  >
                    View Week Checklist
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("full")}
                    className="w-full max-w-full rounded-[20px] border border-white/10 bg-black/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 transition hover:border-white/20 hover:bg-white/10"
                  >
                    See Full Blueprint
                  </button>
                </div>
              </div>

              <div className="mt-5 rounded-[22px] border border-accent/20 bg-accent/5 p-4">
                <div className="flex w-full max-w-full flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accentSecondary">Momentum</p>
                  <p className="text-xs font-semibold text-slate-100">{stageProgressPercent}%</p>
                </div>
                <p className="mt-2 break-words text-sm leading-6 text-slate-100">
                  {remainingTasks <= 1
                    ? activeStage.momentumMessages.nearComplete
                    : currentStageData.status === "not_started"
                      ? activeStage.momentumMessages.notStarted
                      : activeStage.momentumMessages.inProgress}
                </p>
              </div>

              {completedTasks.length > 0 ? (
                <div className="mt-5 w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-black/20">
                  <button
                    type="button"
                    onClick={() => setCompletedOpen((previous) => !previous)}
                    className="flex w-full max-w-full flex-wrap items-center justify-between gap-3 px-4 py-4 text-left"
                  >
                    <div className="min-w-0 max-w-full">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accentSecondary">Completed tasks</p>
                      <p className="mt-1 break-words text-sm text-slate-200">
                        Review completed work or reopen anything that was marked done by mistake.
                      </p>
                    </div>
                    <div className="w-full max-w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white sm:w-auto">
                      {completedTasks.length}
                    </div>
                  </button>

                  {completedOpen ? (
                    <div className="border-t border-white/10 px-4 py-4 animate-blueprint-task-in">
                      <div className="grid gap-3">
                        {completedTasks.map(({ stageIndex, taskIndex, stageTitle, item }) => (
                          <details key={`${item.id}-${taskIndex}`} className="w-full max-w-full overflow-hidden rounded-[20px] border border-white/10 bg-white/5 px-4 py-3">
                            <summary className="cursor-pointer list-none">
                              <div className="flex w-full max-w-full items-start gap-3">
                                <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-emerald-300/40 bg-emerald-500/20 text-[11px] font-semibold text-emerald-100">
                                  ✓
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accentSecondary">{stageTitle}</p>
                                  <p className="mt-1 break-words text-sm font-semibold text-white">{item.title}</p>
                                </div>
                              </div>
                            </summary>

                            <div className="mt-4 grid gap-3">
                              <ul className="grid gap-2 pl-5 text-sm leading-6 text-slate-200">
                                {item.instructions.map((instruction) => (
                                  <li key={instruction} className="break-words">{instruction}</li>
                                ))}
                              </ul>
                              <div className="rounded-[18px] border border-white/10 bg-black/20 p-3">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Done means</p>
                                <p className="mt-2 break-words text-sm leading-6 text-slate-100">{item.doneDefinition}</p>
                              </div>
                              {item.documentation ? (
                                <div className="rounded-[18px] border border-white/10 bg-black/20 p-3">
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">What to document</p>
                                  <p className="mt-2 break-words text-sm leading-6 text-slate-100">{item.documentation}</p>
                                </div>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => handleReopenTask(stageIndex, taskIndex)}
                                className="inline-flex w-full max-w-full items-center justify-center rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
                              >
                                Reopen Task
                              </button>
                            </div>
                          </details>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
          </div>
        )}

        {view === "checklist" && (
          <div className="sla-mobile-stages">
            {stageStatuses.map(({ stage, stageIndex, status }) => {
              const stageTasks = taskProgress[stageIndex] ?? [];
              const completedCount = stageTasks.filter(Boolean).length;
              const isExpanded = expandedStageIndex === stageIndex;
              return <section key={stage.title} className="sla-stage">
                <button className="sla-mobile-stage-heading" type="button" aria-expanded={isExpanded} onClick={() => setExpandedStageIndex(isExpanded ? -1 : stageIndex)}>
                  <span className="sla-phase-icon">{status === "completed" ? <Icon name="check" size={15} /> : stageIndex + 1}</span>
                  <span className="sla-stage-label"><strong>{stage.title}</strong><small>{completedCount}/{stage.checklist.length} tasks complete</small></span>
                  <Icon name="chevron" size={15} />
                </button>
                {isExpanded && <div className="sla-stage-body">
                  <p className="sla-muted">{stage.rule}</p>
                  <ProgressBar value={stage.checklist.length ? Math.round(completedCount / stage.checklist.length * 100) : 0} />
                  <ul>{stage.checklist.map((item, taskIndex) => {
                    const checked = Boolean(stageTasks[taskIndex]);
                    const current = activeTask.stageIndex === stageIndex && activeTask.taskIndex === taskIndex;
                    return <li key={item.id} data-current={current} data-done={checked}>
                      <button type="button" className="sla-mobile-task-row" onClick={() => setFocusedTask({ stageIndex, taskIndex })}>
                        <span className="sla-phase-icon">{checked ? <Icon name="check" size={15} /> : taskIndex + 1}</span>
                        <span><strong>{item.title}</strong><small>{checked ? "Complete" : current ? "Up next" : "To do"}</small></span><Icon name="chevron" size={15} />
                      </button>
                      {checked && <button type="button" className="sla-mobile-reopen" onClick={() => handleReopenTask(stageIndex, taskIndex)}>Reopen</button>}
                    </li>;
                  })}</ul>
                </div>}
              </section>;
            })}
          </div>
        )}

        {view === "full" && (
          <div className="grid gap-4">
            <div className="w-full max-w-full overflow-hidden rounded-[24px] border border-white/10 bg-panel-gradient p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accentSecondary">Full blueprint</p>
              <p className="mt-2 break-words text-sm leading-6 text-slate-200">
                Review the full roadmap when you need broader context, then jump back into Focus mode to execute the next step.
              </p>
              <button
                type="button"
                onClick={() => setView("focus")}
                className="mt-4 inline-flex w-full max-w-full items-center justify-center rounded-[20px] border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white sm:w-auto"
              >
                Return to focus
              </button>
            </div>

            {stageStatuses.map(({ stage, stageIndex, status }) => (
              <ExecutionStageCard
                key={stage.title}
                stage={stage}
                stageIndex={stageIndex}
                taskProgress={taskProgress[stageIndex] ?? []}
                status={status}
                milestoneText={milestoneTemplate[Math.min(stageIndex, milestoneTemplate.length - 1)]}
                onToggleTask={onToggleTask}
              />
            ))}

            {phases.map((phase) => (
              <PhaseCard key={phase.title} phase={phase} />
            ))}
          </div>
        )}
      </div>

      <BlueprintCelebrationOverlay
        open={Boolean(celebration)}
        onDismiss={() => dismissCelebration("checklist")}
        eyebrow={celebration?.eyebrow ?? ""}
        title={celebration?.title ?? ""}
        message={celebration?.message ?? ""}
        stats={celebration?.stats ?? []}
        actions={
          celebration?.variant === "blueprint"
            ? [
                {
                  label: "Review Full Blueprint",
                  primary: true,
                  onClick: () => dismissCelebration("full")
                },
                {
                  label: "See weekly progress",
                  href: "/benchmarks"
                },
                ...(hasProAccess
                  ? [
                      {
                        label: "Go to AI Coach",
                        href: "/ai-coach"
                      }
                    ]
                  : [])
              ]
            : [
                {
                  label: "Next stage",
                  primary: true,
                  onClick: () => dismissCelebration("focus")
                },
                {
                  label: "Review Full Blueprint",
                  onClick: () => dismissCelebration("full")
                }
              ]
        }
      />
    </>
  );
}
