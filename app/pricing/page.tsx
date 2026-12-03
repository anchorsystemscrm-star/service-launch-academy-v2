import { cookies } from "next/headers";
import { PricingPageContent } from "@/components/PricingPageContent";
import { PublicHeader } from "@/components/PublicHeader";
import { normalizeSubscriptionTier } from "@/utils/access";

export default function PricingPage({ searchParams }: { searchParams?: { plan?: string | string[] } }) {
  const rawPlan = Array.isArray(searchParams?.plan) ? searchParams?.plan[0] : searchParams?.plan;
  const cookieStore = cookies();
  return <><PublicHeader /><div className="sla-public-wrap"><PricingPageContent
    focusedPlan={rawPlan ? normalizeSubscriptionTier(rawPlan) : "pro"}
    currentTier={normalizeSubscriptionTier(cookieStore.get("sla-tier")?.value)}
    signedIn={Boolean(cookieStore.get("sla-access-token")?.value)}
  /></div></>;
}
