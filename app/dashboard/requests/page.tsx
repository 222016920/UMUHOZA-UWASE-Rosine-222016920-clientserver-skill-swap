import { Suspense } from "react";
import { RequestsView } from "@/components/RequestsView";
import { PageLoader } from "@/components/ui/States";

export default function RequestsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <RequestsView />
    </Suspense>
  );
}
