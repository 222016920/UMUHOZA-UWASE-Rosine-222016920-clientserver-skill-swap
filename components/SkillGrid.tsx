"use client";

import { SearchX } from "lucide-react";
import type { Skill } from "@/types";
import { SkillCard } from "./SkillCard";
import { Button } from "./ui/Button";
import { EmptyState, SkillCardSkeleton } from "./ui/States";

export function SkillGrid({
  skills,
  loading = false,
  onReset,
  skeletons = 6,
}: {
  skills: Skill[];
  loading?: boolean;
  onReset?: () => void;
  skeletons?: number;
}) {
  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: skeletons }, (_, i) => <SkillCardSkeleton key={i} />)}
      </div>
    );
  }

  if (skills.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="No skills match your search"
        description="Try a different keyword, pick another category or clear the filters to see everything on offer."
        action={onReset && <Button variant="outline" onClick={onReset}>Clear all filters</Button>}
      />
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {skills.map((skill, i) => (
        <div key={skill.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
          <SkillCard skill={skill} />
        </div>
      ))}
    </div>
  );
}
