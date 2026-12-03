"use client";

import { useState } from "react";
import { BusinessCard } from "./BusinessCard";
import { Icon } from "./Ui";
import { businessTagLabels, businesses } from "@/data/businesses";
import { filterBusinesses } from "@/utils/benchmarks";

const filterIds = ["low2k", "low5k", "low10k", "solo", "crew", "high", "indoor", "outdoor", "mobile", "beginner", "recurring", "seasonal"] as const;

export function BlueprintCatalog({ currentId, onSelect }: { currentId?: string; onSelect: (id: string) => void }) {
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<string[]>([]);
  const matches = filterBusinesses(businesses, query, filters);
  const shown = showAll || query.trim() || filters.length ? matches : matches.slice(0, 6);

  return (
    <section id="business-catalog" className="sla-catalog">
      <div className="sla-section-heading"><div><h2>{currentId ? "Browse available plans" : "Service ideas"}</h2><p className="sla-muted">Pick one to see a step-by-step plan.</p></div></div>
      <div className="sla-catalog-controls">
        <label className="sla-search"><Icon name="search" size={18} /><input aria-label="Search businesses" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search businesses…" /></label>
        <details className="sla-filters"><summary><Icon name="filter" size={17} /> Filters{filters.length ? ` (${filters.length})` : ""}</summary><div className="sla-filter-options">{filterIds.map((id) => <button type="button" key={id} aria-pressed={filters.includes(id)} onClick={() => setFilters((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])}>{businessTagLabels[id]}</button>)}{filters.length > 0 && <button type="button" onClick={() => setFilters([])}>Clear filters</button>}</div></details>
      </div>
      <p className="sla-results" aria-live="polite">{shown.length < matches.length ? `Showing ${shown.length} of ${matches.length} services` : `${matches.length} ${matches.length === 1 ? "service" : "services"}`}</p>
      {matches.length ? <div className="sla-catalog-grid">{shown.map((candidate) => <BusinessCard key={candidate.id} business={candidate} tagLabels={businessTagLabels} onSelect={onSelect} isActiveBlueprint={currentId === candidate.id} />)}</div> : <div className="sla-card sla-empty"><Icon name="search" /><h3>No businesses found</h3><p className="sla-muted">Try a different name or clear your filters.</p></div>}
      {shown.length < matches.length && <button type="button" className="sla-button sla-button--secondary mt-4" onClick={() => setShowAll(true)}>See all {matches.length} services</button>}
    </section>
  );
}
