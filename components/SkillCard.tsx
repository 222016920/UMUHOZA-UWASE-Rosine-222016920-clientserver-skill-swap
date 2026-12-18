"use client";

import { ArrowLeftRight, Globe2, MapPin } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { categoryName, cn, skillPlace } from "@/lib/utils";
import type { Skill } from "@/types";
import { categoryIcons, categoryTones } from "./categoryIcons";
import { useRequestExchange } from "./ExchangeModal";
import { Avatar } from "./ui/Avatar";
import { LevelBadge } from "./ui/Badge";
import { Button, ButtonLink } from "./ui/Button";

export function SkillCard({ skill }: { skill: Skill }) {
  const { usersById, currentUser } = useApp();
  const requestExchange = useRequestExchange();
  const provider = usersById.get(skill.providerId);
  const Icon = categoryIcons[skill.category];
  const isOwn = currentUser?.id === skill.providerId;

  return (
    <article className="group relative flex flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lift">
      <div className="flex items-center justify-between gap-2">
        <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap", categoryTones[skill.category])}>
          <Icon className="size-3.5" />
          {categoryName(skill.category)}
        </span>
        <LevelBadge level={skill.level} />
      </div>

      <h3 className="mt-4 text-[17px] leading-snug font-semibold">
        <Link href={`/skills/${skill.id}`} className="transition-colors hover:text-primary-600">
          {skill.title}
        </Link>
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{skill.summary}</p>

      <div className="mt-4 flex items-center gap-2 rounded-lg bg-accent-50/70 px-3 py-2 text-sm">
        <ArrowLeftRight className="size-4 shrink-0 text-accent-500" />
        <span className="shrink-0 text-muted">Wants to learn</span>
        <span className="truncate font-medium text-ink">{skill.wantsInExchange}</span>
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
        {provider && <Avatar user={provider} size="sm" />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{provider?.name ?? "Unknown"}{isOwn && <span className="font-normal text-muted"> (you)</span>}</p>
          <p className="flex items-center gap-1 text-xs text-muted">
            {skill.method === "Online" ? <Globe2 className="size-3.5" /> : <MapPin className="size-3.5" />}
            <span className="truncate">{skillPlace(skill)}</span>
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <ButtonLink href={`/skills/${skill.id}`} variant="outline" size="sm">
          View Details
        </ButtonLink>
        {isOwn ? (
          <ButtonLink href={`/dashboard/skills/${skill.id}/edit`} variant="secondary" size="sm">
            Edit skill
          </ButtonLink>
        ) : (
          <Button size="sm" onClick={() => requestExchange(skill.id)}>
            Request Exchange
          </Button>
        )}
      </div>
    </article>
  );
}
