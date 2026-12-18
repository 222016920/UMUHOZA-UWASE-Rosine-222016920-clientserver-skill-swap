"use client";

import { ArrowUpRight } from "lucide-react";
import { categories } from "@/data/categories";
import { cn } from "@/lib/utils";
import type { CategoryId, Skill } from "@/types";
import { categoryIcons, categoryTones } from "./categoryIcons";

export function CategoryList({
  skills,
  active,
  onSelect,
}: {
  skills: Skill[];
  active: CategoryId | "all";
  onSelect: (id: CategoryId) => void;
}) {
  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary-600">Categories</p>
          <h2 className="mt-2 text-3xl font-bold sm:text-[2.1rem]">Browse by what you want to learn</h2>
          <p className="mt-3 text-muted">Pick a category to filter the skills above.</p>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = categoryIcons[category.id];
            const count = skills.filter((s) => s.category === category.id).length;
            const selected = active === category.id;
            return (
              <button
                key={category.id}
                onClick={() => onSelect(category.id)}
                aria-pressed={selected}
                className={cn(
                  "group flex items-start gap-4 rounded-xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift",
                  selected ? "border-primary-500 bg-primary-50/40 ring-1 ring-primary-500" : "border-line bg-white hover:border-slate-300",
                )}
              >
                <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg", categoryTones[category.id])}>
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{category.name}</span>
                    <ArrowUpRight className="size-4 text-slate-300 transition group-hover:text-primary-600" />
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">{category.description}</span>
                  <span className="mt-2 block text-xs font-medium text-slate-500">
                    {count} {count === 1 ? "skill" : "skills"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
