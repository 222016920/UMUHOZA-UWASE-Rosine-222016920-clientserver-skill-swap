import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/LoginForm";
import { PageLoader } from "@/components/ui/States";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your skills and exchange requests.">
      <Suspense fallback={<PageLoader />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
