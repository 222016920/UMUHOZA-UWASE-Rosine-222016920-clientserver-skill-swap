"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { emptyFilters, filterSkills } from "@/lib/utils";
import type { CategoryId } from "@/types";
import { CategoryList } from "./CategoryList";
import { SkillGrid } from "./SkillGrid";
import { CategoryChips } from "./SkillFilters";
import { ButtonLink } from "./ui/Button";

const HOME_LIMIT = 6;

/** "Discover Skills" grid plus the category section that filters it. */
export function HomeSkills() {
  const { ready, skills, usersById } = useApp();
  const [category, setCategory] = useState<CategoryId | "all">("all");

  const results = useMemo(
    () => filterSkills(skills, { ...emptyFilters, category }, usersById),
    [skills, category, usersById],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: skills.length };
    for (const s of skills) c[s.category] = (c[s.category] ?? 0) + 1;
    return c;
  }, [skills]);

  const selectFromSection = (id: CategoryId) => {
    setCategory(id);
    document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
  };

  const exploreHref = category === "all" ? "/explore" : `/explore?category=${category}`;

  return (
    <>
      <section id="discover" className="scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold sm:text-[2.1rem]">Discover Skills to Learn</h2>
              <p className="mt-2 text-muted">Explore what people in our community are ready to teach.</p>
            </div>
            <Link href={exploreHref} className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-primary-600 hover:text-primary-700 sm:self-auto">
              View all skills <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-8">
            <CategoryChips value={category} onChange={setCategory} counts={counts} />
          </div>

          <div className="mt-8">
            <SkillGrid
              loading={!ready}
              skills={results.slice(0, HOME_LIMIT)}
              onReset={() => setCategory("all")}
            />
          </div>

          {ready && results.length > HOME_LIMIT && (
            <div className="mt-10 flex justify-center">
              <ButtonLink href={exploreHref} variant="outline" size="lg">
                See all {results.length} skills <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
          )}
        </div>
      </section>

      <CategoryList skills={skills} active={category} onSelect={selectFromSection} />
    </>
  );
}
