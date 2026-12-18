import { Suspense } from "react";
import { ProfileForm } from "@/components/ProfileForm";
import { PageLoader } from "@/components/ui/States";

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ProfileForm />
    </Suspense>
  );
}
