"use client";

import { useRouter } from "next/navigation";
import { BlueprintCatalog } from "@/components/BlueprintCatalog";
import { Action, PageHeading } from "@/components/Ui";
import { getBusinessById } from "@/utils/benchmarks";
import { useAccessProfile } from "@/utils/storage";

export default function ChangeBlueprintPage() {
  const router = useRouter();
  const { profile, setSelectedBusinessId } = useAccessProfile();
  const selected = getBusinessById(profile.selectedBusinessId);

  function changeBlueprint(id: string) {
    if (id !== selected?.id) setSelectedBusinessId(id);
    router.replace("/dashboard");
  }

  return <div className="sla-page-stack">
    <PageHeading eyebrow="Account" title="Change Blueprint"
      description={selected ? `Current plan: ${selected.name}. You can switch back without losing your saved progress in this browser.` : "Choose a plan to get started."}
      action={<Action href="/account#blueprint-settings" variant="secondary" icon={false}>Back to Account</Action>} />
    <BlueprintCatalog currentId={selected?.id} onSelect={changeBlueprint} />
  </div>;
}
