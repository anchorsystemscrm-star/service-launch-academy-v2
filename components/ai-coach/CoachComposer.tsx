"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import type { CoachMode } from "@/lib/ai/coachTypes";
import { Icon } from "@/components/Ui";

export function CoachComposer({ loading, loadingMode, onSendMessage, quickActions, initialDraft = "" }: {
  loading: boolean;
  loadingMode?: CoachMode | null;
  onSendMessage: (message: string, requestedMode?: CoachMode) => Promise<boolean>;
  quickActions: { label: string; mode: CoachMode; prompt: string; locked?: boolean }[];
  initialDraft?: string;
}) {
  const [message, setMessage] = useState(initialDraft.slice(0, 2000));
  const [composing, setComposing] = useState(false);
  const composer = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = composer.current;
    const viewport = window.visualViewport;
    if (!composing || !viewport || !element) return;
    function alignToKeyboard() {
      if (!element || !viewport) return;
      const keyboardSpace = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      element.style.setProperty("--keyboard-bottom", `${keyboardSpace}px`);
    }
    alignToKeyboard();
    viewport.addEventListener("resize", alignToKeyboard);
    viewport.addEventListener("scroll", alignToKeyboard);
    return () => {
      viewport.removeEventListener("resize", alignToKeyboard);
      viewport.removeEventListener("scroll", alignToKeyboard);
      element.style.removeProperty("--keyboard-bottom");
    };
  }, [composing]);
  useEffect(() => {
    if (initialDraft) setMessage(initialDraft.slice(0, 2000));
  }, [initialDraft]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || loading) return;
    if (await onSendMessage(trimmed)) setMessage("");
  }

  return <section ref={composer} data-composing={composing} className="sla-composer" aria-label="Coach message composer">
    <details className="sla-coach-actions"><summary>Prompt starters</summary><div>{quickActions.map((action) =>
      <button className="sla-button sla-button--secondary" key={action.label} type="button" disabled={loading || action.locked} onClick={() => void onSendMessage(action.prompt, action.mode)}>
        {action.locked && <Icon name="lock" size={14} />}{action.label}{action.locked && <span className="sr-only"> (Elite required)</span>}
      </button>
    )}</div></details>
    <form onSubmit={handleSubmit}>
      <textarea aria-label="Message AI Business Coach" value={message} maxLength={2000} onFocus={() => setComposing(true)} onBlur={() => setComposing(false)} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about your business…" rows={1} />
      <button className="sla-button sla-button--primary" type="submit" aria-label="Send message" disabled={loading || !message.trim()}><Icon name="send" size={19} /></button>
    </form>
    {loading && <p role="status" className="sla-composer-status">{loadingMode === "image" ? "Generating an image…" : "Coach is thinking…"}</p>}
  </section>;
}
