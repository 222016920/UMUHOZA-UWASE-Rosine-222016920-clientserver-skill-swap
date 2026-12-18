import { BookOpen, Briefcase, Camera, Code2, Languages, Palette, Wrench, type LucideIcon } from "lucide-react";
import type { CategoryId } from "@/types";

export const categoryIcons: Record<CategoryId, LucideIcon> = {
  technology: Code2,
  design: Palette,
  business: Briefcase,
  languages: Languages,
  media: Camera,
  education: BookOpen,
  practical: Wrench,
};

/** Soft background/foreground pairs to tell categories apart on cards. */
export const categoryTones: Record<CategoryId, string> = {
  technology: "bg-sky-50 text-sky-700",
  design: "bg-pink-50 text-pink-700",
  business: "bg-emerald-50 text-emerald-700",
  languages: "bg-amber-50 text-amber-700",
  media: "bg-violet-50 text-violet-700",
  education: "bg-primary-50 text-primary-700",
  practical: "bg-orange-50 text-orange-700",
};
