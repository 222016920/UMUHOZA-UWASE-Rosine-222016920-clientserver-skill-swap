import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreSkills } from "@/components/ExploreSkills";
import { PageLoader } from "@/components/ui/States";

export const metadata: Metadata = { title: "Explore Skills" };

export default function ExplorePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-20 sm:px-6 lg:px-8 lg:pt-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-primary-600">Explore</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Find your next skill to learn</h1>
        <p className="mt-3 text-muted">
          Search by skill, category or person, and narrow down by level and how you prefer to learn.
        </p>
      </div>
      <Suspense fallback={<PageLoader />}>
        <ExploreSkills />
      </Suspense>
    </div>
  );
}
