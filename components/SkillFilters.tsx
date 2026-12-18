"use client";

import { Search, X } from "lucide-react";
import { categories, learningMethods, skillLevels } from "@/data/categories";
import { cn } from "@/lib/utils";
import type { SkillFilters } from "@/types";
import { categoryIcons } from "./categoryIcons";

export function CategoryChips({
  value,
  onChange,
  counts,
}: {
  value: SkillFilters["category"];
  onChange: (value: SkillFilters["category"]) => void;
  counts?: Record<string, number>;
}) {
  const options = [{ id: "all" as const, name: "All skills" }, ...categories];
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: "none" }}>
      <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap" role="tablist" aria-label="Filter by category">
        {options.map((option) => {
          const active = value === option.id;
          const Icon = option.id === "all" ? null : categoryIcons[option.id];
          return (
            <button
              key={option.id}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(option.id)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-all",
                active
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-muted hover:border-slate-300 hover:text-ink",
              )}
            >
              {Icon && <Icon className="size-3.5" />}
              {option.name}
              {counts && (
                <span className={cn("text-xs", active ? "text-white/60" : "text-slate-400")}>{counts[option.id] ?? 0}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Search box plus level and availability filters. */
export function FilterBar({
  filters,
  onChange,
  resultCount,
}: {
  filters: SkillFilters;
  onChange: (patch: Partial<SkillFilters>) => void;
  resultCount: number;
}) {
  const selectClass =
    "h-11 rounded-lg border border-line bg-white px-3 pr-8 text-sm text-ink shadow-card focus:border-primary-500 focus:ring-4 focus:ring-primary-100 focus:outline-none";
  const active = filters.query || filters.level !== "all" || filters.method !== "all" || filters.category !== "all";

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 md:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search skills</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Search by skill, category, tool or person…"
            className="h-11 w-full rounded-lg border border-line bg-white pr-10 pl-10 text-[15px] shadow-card placeholder:text-slate-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-100 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.query && (
            <button
              onClick={() => onChange({ query: "" })}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted hover:bg-slate-100 hover:text-ink"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
        <div className="grid grid-cols-2 gap-3 md:flex">
          <select
            aria-label="Skill level"
            value={filters.level}
            onChange={(e) => onChange({ level: e.target.value as SkillFilters["level"] })}
            className={selectClass}
          >
            <option value="all">All levels</option>
            {skillLevels.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <select
            aria-label="Availability"
            value={filters.method}
            onChange={(e) => onChange({ method: e.target.value as SkillFilters["method"] })}
            className={selectClass}
          >
            <option value="all">Online & in-person</option>
            {learningMethods.map((m) => <option key={m} value={m}>{m} only</option>)}
          </select>
        </div>
      </div>
      <div className="flex items-center justify-between text-sm text-muted">
        <p aria-live="polite">
          <span className="font-semibold text-ink">{resultCount}</span> {resultCount === 1 ? "skill" : "skills"} found
        </p>
        {active && (
          <button
            onClick={() => onChange({ query: "", level: "all", method: "all", category: "all" })}
            className="font-medium text-primary-600 hover:text-primary-700"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
