import { businesses } from "@/data/businesses";
import type { SubscriptionTier } from "@/types/business";
import { getCheckoutHref, tierLabels } from "@/utils/access";
import { Action, Icon } from "./Ui";

const plans = [
  { tier: "preview", price: "Free", intro: "Find the right service business.", items: [`Explore ${businesses.length} service businesses`, "Compare startup costs and demand", "Preview Blueprint guidance"] },
  { tier: "core", price: "$97", intro: "Build with a clear launch plan.", items: ["Everything in Preview", "Full Blueprint and weekly tasks", "Setup, pricing and operating guidance", "Business notes and weekly progress"] },
  { tier: "pro", price: "$197", intro: "Work through decisions with AI.", items: ["Everything in Core", "AI Business Coach", "Pricing, scripts and checklists", "Follow-up plans and saved outputs"] },
  { tier: "elite", price: "$497", intro: "Develop repeatable operations.", items: ["Everything in Pro", "Advanced workflow guidance", "AI marketing and step-by-step work guides", "AI image generation"] }
] as const;

export function PricingPageContent({ focusedPlan = "pro", currentTier = "preview", signedIn = false, compact = false }: {
  focusedPlan?: SubscriptionTier; currentTier?: SubscriptionTier; signedIn?: boolean; compact?: boolean;
}) {
  return <section className={`sla-pricing ${compact ? "sla-pricing--compact" : ""}`}>
    <div className="sla-pricing-heading"><p className="sla-eyebrow">Membership</p>{compact ? <h2>Choose how you build.</h2> : <h1>Choose how you build.</h1>}<p className="sla-muted">Explore for free, then choose the guidance your business needs.</p></div>
    <div className="sla-pricing-grid">{plans.map((plan) => {
      const current = signedIn && currentTier === plan.tier;
      return <article key={plan.tier} className="sla-card sla-price-card" data-featured={plan.tier === "pro" || plan.tier === focusedPlan && focusedPlan !== "preview"}>
        <div className="sla-price-name"><h3>{tierLabels[plan.tier]}</h3>{current ? <span className="sla-badge">Current plan</span> : plan.tier === "pro" ? <span className="sla-badge">Recommended</span> : null}</div>
        <p className="sla-muted">{plan.intro}</p>
        <div className="sla-price"><strong>{plan.price}</strong>{plan.tier !== "preview" && <span>/ year</span>}</div>
        <ul>{plan.items.map((item) => <li key={item}><Icon name="check" size={16} />{item}</li>)}</ul>
        {current ? <Action href="/dashboard" variant="secondary">Open dashboard</Action> : plan.tier === "preview" ?
          <Action href={signedIn ? getCheckoutHref("preview") : "/login?mode=signup"} variant="secondary">Get started</Action> :
          <button type="button" className="sla-button sla-button--secondary" disabled>Purchases unavailable</button>}
      </article>;
    })}</div>
    {!compact && <p className="sla-pricing-note">Paid memberships are listed at annual prices. New purchases are currently unavailable.</p>}
  </section>;
}
