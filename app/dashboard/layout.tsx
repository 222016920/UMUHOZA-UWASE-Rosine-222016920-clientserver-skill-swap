"use client";

import { DashboardSidebar } from "@/components/DashboardSidebar";
import { PageLoader } from "@/components/ui/States";
import { useRequireAuth } from "@/lib/hooks";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { ready } = useRequireAuth();
  if (!ready) return <PageLoader />;

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-8 pb-20 sm:px-6 lg:grid-cols-[240px_1fr] lg:gap-10 lg:px-8 lg:pt-10">
      <DashboardSidebar />
      <div className="min-w-0 animate-fade-up">{children}</div>
    </div>
  );
}
