"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { categories, learningMethods, skillLevels } from "@/data/categories";
import { useApp } from "@/lib/store";
import { emptyFilters, filterSkills } from "@/lib/utils";
import type { SkillFilters } from "@/types";
import { SkillGrid } from "./SkillGrid";
import { CategoryChips, FilterBar } from "./SkillFilters";

function filtersFromParams(params: URLSearchParams): SkillFilters {
  const category = params.get("category");
  const level = params.get("level");
  const method = params.get("method");
  return {
    query: params.get("q") ?? "",
    category: categories.some((c) => c.id === category) ? (category as SkillFilters["category"]) : "all",
    level: skillLevels.includes(level as never) ? (level as SkillFilters["level"]) : "all",
    method: learningMethods.includes(method as never) ? (method as SkillFilters["method"]) : "all",
  };
}

function filtersToQuery(filters: SkillFilters) {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.category !== "all") params.set("category", filters.category);
  if (filters.level !== "all") params.set("level", filters.level);
  if (filters.method !== "all") params.set("method", filters.method);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function ExploreSkills() {
  const { ready, skills, usersById } = useApp();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = useState<SkillFilters>(() => filtersFromParams(searchParams));

  // Keep the URL shareable without adding a history entry for every keystroke.
  useEffect(() => {
    const next = filtersToQuery(filters);
    if (next !== (searchParams.size ? `?${searchParams.toString()}` : "")) {
      router.replace(`${pathname}${next}`, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  // Navigating here with new params (e.g. from the hero search) updates the filters.
  useEffect(() => {
    setFilters((current) => {
      const fromUrl = filtersFromParams(searchParams);
      return filtersToQuery(current) === filtersToQuery(fromUrl) ? current : fromUrl;
    });
  }, [searchParams]);

  const results = useMemo(() => filterSkills(skills, filters, usersById), [skills, filters, usersById]);

  const counts = useMemo(() => {
    const withoutCategory = filterSkills(skills, { ...filters, category: "all" }, usersById);
    const c: Record<string, number> = { all: withoutCategory.length };
    for (const s of withoutCategory) c[s.category] = (c[s.category] ?? 0) + 1;
    return c;
  }, [skills, filters, usersById]);

  const update = (patch: Partial<SkillFilters>) => setFilters((f) => ({ ...f, ...patch }));

  return (
    <div className="mt-8 space-y-6">
      <FilterBar filters={filters} onChange={update} resultCount={results.length} />
      <CategoryChips value={filters.category} onChange={(category) => update({ category })} counts={counts} />
      <SkillGrid loading={!ready} skills={results} onReset={() => setFilters(emptyFilters)} />
    </div>
  );
}
