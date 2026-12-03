"use client";

import type { Business, SubscriptionTier } from "@/types/business";
import { hasTierAccess } from "@/utils/access";
import { Icon } from "./Ui";

export function BusinessCard({ business, tagLabels, onSelect, tier, isActiveBlueprint = false }: {
  business: Business; tagLabels: Record<string, string>; onSelect: (id: string) => void; tier: SubscriptionTier; isActiveBlueprint?: boolean;
}) {
  return <article className="sla-card sla-business-card">
    <div className="sla-business-card-head"><span className="sla-section-icon"><Icon name={business.tags.includes("outdoor") ? "layers" : business.tags.includes("mobile") ? "arrow" : "briefcase"} /></span>{isActiveBlueprint && <span className="sla-badge">Active Blueprint</span>}</div>
    <h3>{business.name}</h3><p className="sla-muted">{business.summary}</p>
    <div className="sla-tags">{business.tags.slice(0, 6).map((tag) => <span key={tag}>{tagLabels[tag] ?? tag}</span>)}</div>
    <dl className="sla-business-stats"><div><dt>Startup cost</dt><dd>{business.startup_cost_range}</dd></div><div><dt>Demand</dt><dd>{business.demandLevel.split(/ because | where | if | when /i)[0]}</dd></div></dl>
    <details className="sla-business-details"><summary>Business details</summary><dl>{[
      ["Overview", business.summary], ["Demand context", business.demandLevel], ["Best fit", business.goodFor[0]], ["90-day revenue range", business.revenue_90_range], ["Margin range", business.margin_range], ["Difficulty", business.difficulty], ["Recurring potential", business.recurringRevenuePotential]
    ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="sla-muted">Typical ranges vary by operator and market.</p></details>
    <button className="sla-button sla-button--secondary" type="button" onClick={() => onSelect(business.id)}>{hasTierAccess(tier, "core") ? "View Blueprint" : "Preview Blueprint"}<Icon name="arrow" size={16} /></button>
  </article>;
}
