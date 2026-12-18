import { Suspense } from "react";
import { SkillDetails } from "@/components/SkillDetails";
import { PageLoader } from "@/components/ui/States";

export default function SkillPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <SkillDetails />
    </Suspense>
  );
}
