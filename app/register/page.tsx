import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "@/components/RegisterForm";
import { PageLoader } from "@/components/ui/States";

export const metadata: Metadata = { title: "Create your account" };

export default function RegisterPage() {
  return (
    <AuthShell title="Create your free account" subtitle="Share what you know and start learning from others in minutes.">
      <Suspense fallback={<PageLoader />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
