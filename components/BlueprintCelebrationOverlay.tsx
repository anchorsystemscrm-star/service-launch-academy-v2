"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { Icon } from "./Ui";

interface CelebrationAction {
  label: string;
  onClick?: () => void;
  href?: string;
  primary?: boolean;
}

export function BlueprintCelebrationOverlay({ open, eyebrow, title, message, stats, actions, onDismiss }: {
  open: boolean;
  eyebrow: string;
  title: string;
  message: string;
  stats: { label: string; value: string }[];
  actions: CelebrationAction[];
  onDismiss: () => void;
}) {
  const headingId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    function sync() {
      if (!dialog) return;
      if (desktop.matches && dialog.open) dialog.close();
      if (!desktop.matches && !dialog.open) dialog.showModal();
    }
    sync();
    desktop.addEventListener("change", sync);
    return () => {
      desktop.removeEventListener("change", sync);
      if (dialog.open) dialog.close();
    };
  }, [open]);

  return <dialog ref={dialogRef} className="sla-celebration" aria-labelledby={headingId} onCancel={(event) => { event.preventDefault(); onDismiss(); }}>
    {open && <>
      <span className="sla-section-icon"><Icon name="check" size={24} /></span>
      <p className="sla-eyebrow">{eyebrow}</p><h2 id={headingId}>{title}</h2><p className="sla-muted">{message}</p>
      <dl>{stats.map((stat) => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl>
      <div className="sla-shortcuts">{actions.map((action) => {
        const className = `sla-button sla-button--${action.primary ? "primary" : "secondary"}`;
        return action.href
          ? <Link key={action.label} href={action.href} className={className}>{action.label}</Link>
          : <button type="button" autoFocus={action.primary} key={action.label} className={className} onClick={action.onClick}>{action.label}</button>;
      })}</div>
    </>}
  </dialog>;
}
