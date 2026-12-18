"use client";

import { ArrowLeft, ArrowLeftRight, CalendarDays, Check, ChevronRight, Globe2, GraduationCap, MapPin, Pencil, SearchX } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useApp } from "@/lib/store";
import { categoryName, cn, firstName, formatDate, skillPlace } from "@/lib/utils";
import { categoryIcons, categoryTones } from "./categoryIcons";
import { useRequestExchange } from "./ExchangeModal";
import { SkillCard } from "./SkillCard";
import { Avatar } from "./ui/Avatar";
import { Badge, LevelBadge, StatusBadge } from "./ui/Badge";
import { Button, ButtonLink } from "./ui/Button";
import { EmptyState, PageLoader } from "./ui/States";

export function SkillDetails() {
  const { id } = useParams<{ id: string }>();
  const { ready, skills, usersById, currentUser, requests } = useApp();
  const requestExchange = useRequestExchange();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const autoOpened = useRef(false);

  const skill = skills.find((s) => s.id === id);
  const provider = skill ? usersById.get(skill.providerId) : undefined;
  const isOwn = !!currentUser && currentUser.id === skill?.providerId;
  const myRequest = currentUser
    ? requests.find((r) => r.skillId === id && r.requesterId === currentUser.id)
    : undefined;

  // Coming back from register/login with ?request=1 opens the request form straight away.
  useEffect(() => {
    if (!ready || !skill || autoOpened.current || searchParams.get("request") !== "1") return;
    autoOpened.current = true;
    router.replace(pathname, { scroll: false });
    if (currentUser && !isOwn) requestExchange(skill.id);
  }, [ready, skill, searchParams, currentUser, isOwn, requestExchange, router, pathname]);

  if (!ready) return <PageLoader />;

  if (!skill || !provider) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon={SearchX}
          title="Skill not found"
          description="This skill may have been removed by its owner, or the link is incorrect."
          action={<ButtonLink href="/explore">Browse all skills</ButtonLink>}
        />
      </div>
    );
  }

  const Icon = categoryIcons[skill.category];
  const related = skills.filter((s) => s.category === skill.category && s.id !== skill.id).slice(0, 3);
  const otherFromProvider = skills.filter((s) => s.providerId === provider.id && s.id !== skill.id);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6 lg:px-8">
      <nav className="flex items-center gap-1.5 text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/explore" className="inline-flex items-center gap-1 hover:text-ink">
          <ArrowLeft className="size-4" /> Explore
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href={`/explore?category=${skill.category}`} className="hover:text-ink">{categoryName(skill.category)}</Link>
        <ChevronRight className="size-3.5" />
        <span className="truncate text-ink">{skill.title}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
        <div className="animate-fade-up">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium", categoryTones[skill.category])}>
                <Icon className="size-3.5" /> {categoryName(skill.category)}
              </span>
              <LevelBadge level={skill.level} />
              <Badge>
                {skill.method === "Online" ? <Globe2 className="size-3.5" /> : <MapPin className="size-3.5" />}
                {skill.method}
              </Badge>
            </div>
            <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{skill.title}</h1>
            <p className="mt-3 text-lg text-muted">{skill.summary}</p>

            <dl className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
              <Fact icon={GraduationCap} label="Experience level" value={skill.level} />
              <Fact icon={skill.method === "Online" ? Globe2 : MapPin} label="Availability" value={skillPlace(skill)} />
              <Fact icon={CalendarDays} label="Published" value={formatDate(skill.createdAt)} />
            </dl>
          </div>

          <Section title="About this skill">
            <p className="leading-relaxed whitespace-pre-line text-slate-600">{skill.description}</p>
          </Section>

          <Section title={`What ${firstName(provider.name)} can teach`}>
            <ul className="grid gap-3 sm:grid-cols-2">
              {skill.teaches.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-xl border border-line bg-white p-3.5 text-sm">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                    <Check className="size-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Wants to learn in exchange">
            <div className="flex items-center gap-4 rounded-xl border border-accent-100 bg-accent-50/60 p-5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-accent-600 shadow-card">
                <ArrowLeftRight className="size-5" />
              </div>
              <div>
                <p className="font-semibold">{skill.wantsInExchange}</p>
                <p className="text-sm text-muted">
                  Can you teach this? You are a great match for {firstName(provider.name)}.
                </p>
              </div>
            </div>
          </Section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <div className="flex items-center gap-4">
              <Avatar user={provider} size="lg" />
              <div className="min-w-0">
                <p className="text-xs font-medium tracking-wide text-muted uppercase">Taught by</p>
                <p className="truncate text-lg font-semibold">{provider.name}</p>
                <p className="flex items-center gap-1 text-sm text-muted">
                  <MapPin className="size-3.5" /> {provider.location || "Location not set"}
                </p>
              </div>
            </div>
            {provider.bio && <p className="mt-4 text-sm leading-relaxed text-slate-600">{provider.bio}</p>}
            <p className="mt-4 text-xs text-muted">Member since {formatDate(provider.joinedAt)}</p>

            <div className="mt-5 border-t border-line pt-5">
              {isOwn ? (
                <ButtonLink href={`/dashboard/skills/${skill.id}/edit`} variant="secondary" size="lg" className="w-full">
                  <Pencil className="size-4" /> Edit this skill
                </ButtonLink>
              ) : (
                <>
                  <Button size="lg" className="w-full" onClick={() => requestExchange(skill.id)}>
                    <ArrowLeftRight className="size-4" /> Request Exchange
                  </Button>
                  {myRequest ? (
                    <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted">
                      Your request: <StatusBadge status={myRequest.status} />
                    </p>
                  ) : (
                    <p className="mt-3 text-center text-xs text-muted">
                      {currentUser ? "Free. You only exchange your time and knowledge." : "You'll need a free account to send a request."}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {otherFromProvider.length > 0 && (
            <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
              <h2 className="text-sm font-semibold">Also taught by {firstName(provider.name)}</h2>
              <ul className="mt-3 space-y-1">
                {otherFromProvider.map((s) => (
                  <li key={s.id}>
                    <Link href={`/skills/${s.id}`} className="flex items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-slate-50">
                      {s.title} <ChevronRight className="size-4 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold">More in {categoryName(skill.category)}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s) => <SkillCard key={s.id} skill={s} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Fact({ icon: Icon, label, value }: { icon: typeof Globe2; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-lg bg-canvas text-muted">
        <Icon className="size-4.5" />
      </div>
      <div>
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}
