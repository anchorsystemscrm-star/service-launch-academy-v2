"use client";

import type { Business } from "@/types/business";
import { Icon } from "./Ui";
import { getServiceVisual, ServiceArtwork, serviceTheme } from "./ServiceArtwork";

export function BusinessCard({ business, tagLabels, onSelect, isActiveBlueprint = false }: {
  business: Business; tagLabels: Record<string, string>; onSelect: (id: string) => void; isActiveBlueprint?: boolean;
}) {
  const visual = getServiceVisual(business.id);
  return <article className="sla-card sla-business-card sla-service-theme" style={serviceTheme(business.id)}>
    <div className="sla-business-card-head">
      <div><h3>{business.name}</h3><p>{visual.description}</p>{isActiveBlueprint && <span className="sla-badge">Current Blueprint</span>}</div>
      <ServiceArtwork id={business.id} />
    </div>
    <details className="sla-business-details"><summary>Business details</summary><dl>{[
      ["Overview", business.summary], ["Startup cost", business.startup_cost_range], ["Demand context", business.demandLevel], ["Best fit", business.goodFor[0]], ["90-day revenue range", business.revenue_90_range], ["Margin range", business.margin_range], ["Difficulty", business.difficulty], ["Recurring potential", business.recurringRevenuePotential]
    ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><div className="sla-tags">{business.tags.slice(0, 6).map((tag) => <span key={tag}>{tagLabels[tag] ?? tag}</span>)}</div><p className="sla-muted">Typical ranges vary by operator and market.</p></details>
    {!isActiveBlueprint && <button className="sla-button sla-button--secondary" type="button" onClick={() => onSelect(business.id)}>Choose this Blueprint<Icon name="arrow" size={16} /></button>}
  </article>;
}
