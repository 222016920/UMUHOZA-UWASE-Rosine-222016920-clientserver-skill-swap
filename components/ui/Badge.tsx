import type { ReactNode } from "react";
import type { RequestStatus, SkillLevel } from "@/types";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-slate-100 text-slate-700",
  primary: "bg-primary-50 text-primary-700",
  accent: "bg-accent-50 text-accent-600",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
  sky: "bg-sky-50 text-sky-700",
};

export type BadgeTone = keyof typeof tones;

export function Badge({ tone = "neutral", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}

const levelTone: Record<SkillLevel, BadgeTone> = {
  Beginner: "green",
  Intermediate: "sky",
  Advanced: "accent",
};

export function LevelBadge({ level }: { level: SkillLevel }) {
  return <Badge tone={levelTone[level]}>{level}</Badge>;
}

const statusTone: Record<RequestStatus, BadgeTone> = {
  Pending: "amber",
  Accepted: "primary",
  Rejected: "red",
  Completed: "green",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge tone={statusTone[status]}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </Badge>
  );
}
