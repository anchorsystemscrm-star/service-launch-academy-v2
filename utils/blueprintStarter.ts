export const STARTER_BUSINESS_ID = "window-cleaning";
export const STARTER_HREF = "/blueprint/starter";

export type StarterOffer = { service: string; included: string; extra: string };
export type StarterPriceFields = { minutes: string; rate: string; supplies: string; travel: string; charge: string };
export type StarterPrice = { fields: StarterPriceFields; timeCost: number; jobCost: number; charge: number; left: number };
export type StarterWork = { offer?: StarterOffer; price?: StarterPrice; quote?: string };

export const EMPTY_STARTER_WORK: StarterWork = {};
export const STARTER_STEPS = [
  { id: "offer", title: "Write your offer", saved: "Your offer" },
  { id: "price", title: "Price a practice job", saved: "Your practice price" },
  { id: "quote", title: "Build a sample quote", saved: "Your sample quote" }
] as const;
export type StarterStep = typeof STARTER_STEPS[number]["id"];

export function nextStarterStep(work: StarterWork): StarterStep {
  return !work.offer ? "offer" : !work.price ? "price" : "quote";
}

export function starterCount(work: StarterWork): number {
  return STARTER_STEPS.filter(({ id }) => Boolean(work[id])).length;
}

function phrase(value: string): string {
  return value.trim().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
}

function sentence(value: string): string {
  return value ? value[0].toUpperCase() + value.slice(1) + "." : "";
}

export function cleanStarterOffer(draft: StarterOffer): StarterOffer | null {
  const service = phrase(draft.service), included = phrase(draft.included), extra = phrase(draft.extra);
  return service && included ? { service, included, extra } : null;
}

export function starterOfferText(offer: StarterOffer): string {
  return [sentence(phrase(offer.service)), "Includes: " + phrase(offer.included) + ".", offer.extra ? "Extra: " + phrase(offer.extra) + "." : ""].filter(Boolean).join(" ");
}

// All arithmetic is in cents; round the cost of time once to the nearest cent.
function moneyCents(raw: string, optional = false): number | null {
  if (optional && !raw.trim()) return 0;
  const match = /^(\d{1,5})(?:\.(\d{1,2}))?$/.exec(raw.trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

export function calculateStarterPrice(fields: StarterPriceFields) {
  const minutes = /^\d{1,4}$/.test(fields.minutes.trim()) ? Number(fields.minutes) : 0;
  const rate = moneyCents(fields.rate);
  const supplies = moneyCents(fields.supplies, true);
  const travel = moneyCents(fields.travel, true);
  const charge = moneyCents(fields.charge);
  const timeCost = minutes > 0 && rate != null && rate > 0 ? Math.round(minutes * rate / 60) : null;
  const jobCost = timeCost != null && supplies != null && travel != null ? timeCost + supplies + travel : null;
  return { timeCost, jobCost, charge, left: jobCost != null && charge != null && charge > 0 ? charge - jobCost : null };
}

export function getStarterPrice(fields: StarterPriceFields): StarterPrice | null {
  const { timeCost, jobCost, charge, left } = calculateStarterPrice(fields);
  return timeCost === null || jobCost === null || charge === null || left === null
    ? null
    : { fields, timeCost, jobCost, charge, left };
}

const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function starterMoney(cents: number): string {
  return formatter.format(cents / 100);
}

export function starterQuote(offer: StarterOffer, price: StarterPrice, businessName: string): string {
  return [
    businessName ? `From: ${businessName}` : "",
    "Job: Single-story home, 12 exterior windows",
    `Service: ${sentence(offer.service)}`,
    `Included: ${sentence(offer.included)}`,
    offer.extra ? `Not included in this price: ${sentence(offer.extra)}` : "",
    `Practice total: ${starterMoney(price.charge)}`,
    "Assumptions: All windows are safely reachable from the ground. Confirm the scope before giving a real quote."
  ].filter(Boolean).join("\n");
}
