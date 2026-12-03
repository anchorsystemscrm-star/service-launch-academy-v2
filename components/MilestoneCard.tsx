"use client";

import { useState } from "react";
import { Icon } from "./Ui";

const siteUrl = "https://servicelaunchacademy.com/";
const milestones = {
  first: { label: "First task complete", message: "I took the first step on my service business plan." },
  week: { label: "First week complete", message: "I finished my first week of business planning." },
  full: { label: "Blueprint complete", message: "I finished my service business Blueprint." }
} as const;

export function MilestoneCard({ tasks, total, firstWeekDone, weeks }: { tasks: number; total: number; firstWeekDone: boolean; weeks: number }) {
  const [status, setStatus] = useState("");
  if (tasks < 1) return null;
  const milestone = milestones[tasks === total && weeks === 13 ? "full" : firstWeekDone ? "week" : "first"];
  const shareText = `${milestone.message} See Service Launch Academy: ${siteUrl}`;

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: milestone.label, text: milestone.message, url: siteUrl });
        setStatus("");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setStatus("Share text copied.");
      } else setStatus("You can save the image instead.");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setStatus("Couldn’t share right now. You can save the image instead.");
    }
  }

  function saveImage() {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080; canvas.height = 720;
      const ctx = canvas.getContext("2d");
      if (!ctx) { setStatus("Image unavailable. Try sharing the text."); return; }
      ctx.fillStyle = "#101827"; ctx.fillRect(0, 0, 1080, 720);
      ctx.strokeStyle = "#4d416e"; ctx.lineWidth = 3; ctx.strokeRect(40, 40, 1000, 640);
      ctx.fillStyle = "#c5b3ff"; ctx.fillRect(84, 96, 70, 70);
      ctx.strokeStyle = "#201436"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(100, 131); ctx.lineTo(114, 145); ctx.lineTo(140, 117); ctx.stroke();
      ctx.font = "bold 26px system-ui, sans-serif";
      ctx.fillStyle = "#c5b3ff"; ctx.fillText("SERVICE LAUNCH ACADEMY  /  MILESTONE", 84, 247);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 70px system-ui, sans-serif"; ctx.fillText(milestone.label, 84, 358, 912);
      ctx.fillStyle = "#d8dfec"; ctx.font = "32px system-ui, sans-serif"; ctx.fillText(milestone.message, 84, 435, 912);
      ctx.font = "28px system-ui, sans-serif"; ctx.fillText("servicelaunchacademy.com", 84, 602);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png"); a.download = "service-launch-milestone.png"; a.click();
      setStatus("Milestone image ready to save.");
    } catch { setStatus("Image unavailable. Try sharing the text."); }
  }

  return <section className="sla-card sla-milestone" aria-label="Shareable Blueprint milestone">
    <div className="sla-milestone-icon"><Icon name="check" size={25} /></div>
    <div><p className="sla-eyebrow">A milestone worth keeping</p><h2>{milestone.label}</h2>
      <p className="sla-muted">{milestone.message}</p><p className="sla-milestone-privacy">Your name, business name, notes and numbers aren’t included.</p>
      <div className="sla-milestone-actions">
        <button type="button" className="sla-button sla-button--secondary" onClick={share}>Share milestone<Icon name="send" size={15} /></button>
        <button type="button" className="sla-button sla-button--secondary" onClick={saveImage}>Save image</button>
      </div>
      <p role="status" className="sla-milestone-status">{status}</p>
    </div>
  </section>;
}
