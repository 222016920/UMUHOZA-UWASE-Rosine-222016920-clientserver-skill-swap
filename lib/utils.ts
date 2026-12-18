import { categories } from "@/data/categories";
import type { CategoryId, PublicUser, Skill, SkillFilters } from "@/types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

export function firstName(name: string) {
  return name.split(/\s+/)[0] ?? name;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function categoryName(id: CategoryId) {
  return categories.find((c) => c.id === id)?.name ?? id;
}

export function skillPlace(skill: Pick<Skill, "method" | "location">) {
  return skill.method === "Online" ? "Online" : skill.location;
}

export const emptyFilters: SkillFilters = {
  query: "",
  category: "all",
  level: "all",
  method: "all",
};

/** Text search across title, category, what is taught, description and provider. */
export function filterSkills(
  skills: Skill[],
  filters: SkillFilters,
  providers: Map<string, PublicUser>,
) {
  const terms = filters.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return skills.filter((skill) => {
    if (filters.category !== "all" && skill.category !== filters.category) return false;
    if (filters.level !== "all" && skill.level !== filters.level) return false;
    if (filters.method !== "all" && skill.method !== filters.method) return false;
    if (terms.length === 0) return true;
    const haystack = [
      skill.title,
      categoryName(skill.category),
      skill.summary,
      skill.teaches.join(" "),
      skill.wantsInExchange,
      skill.location,
      providers.get(skill.providerId)?.name ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

/** Only allow internal paths as redirect targets. */
export function safeRedirect(target: string | null, fallback = "/dashboard") {
  if (!target || !target.startsWith("/") || target.startsWith("//")) return fallback;
  return target;
}
