"use client";

import { ArrowLeftRight, ArrowRight, CalendarCheck, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useApp } from "@/lib/store";
import { Avatar } from "./ui/Avatar";
import { Button, ButtonLink } from "./ui/Button";

const popular = ["Web Development", "Photography", "English", "Excel", "Figma"];

export function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const search = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  };

  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #e5e9f0 1px, transparent 1px), linear-gradient(to bottom, #e5e9f0 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
        aria-hidden
      />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pt-14 pb-16 sm:px-6 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:px-8 lg:pt-24 lg:pb-24">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary-100 bg-white px-3 py-1 text-xs font-medium text-primary-700 shadow-card">
            <Sparkles className="size-3.5" /> Free skill exchange, no money involved
          </span>
          <h1 className="mt-6 text-4xl leading-[1.1] font-bold text-ink sm:text-5xl lg:text-[3.4rem]">
            Share What You Know.{" "}
            <span className="text-primary-600">Learn What You Don&apos;t.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Connect with people, exchange knowledge, and develop new skills. Everyone has something valuable to share.
          </p>

          <form onSubmit={search} className="mt-8 flex max-w-xl flex-col gap-2 rounded-xl border border-line bg-white p-2 shadow-lift sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">What skill do you want to learn?</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What skill do you want to learn?"
                className="h-12 w-full rounded-lg bg-transparent pr-3 pl-11 text-[15px] placeholder:text-slate-400 focus:outline-none"
              />
            </label>
            <Button type="submit" size="lg">Search</Button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Popular:</span>
            {popular.map((p) => (
              <Link
                key={p}
                href={`/explore?q=${encodeURIComponent(p)}`}
                className="rounded-full border border-line bg-white px-3 py-1 text-ink transition hover:border-primary-200 hover:text-primary-700"
              >
                {p}
              </Link>
            ))}
          </div>

          <div className="mt-8">
            <ButtonLink href="#discover" variant="outline" size="lg">
              Explore Skills <ArrowRight className="size-4" />
            </ButtonLink>
          </div>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}

function HeroVisual() {
  const { usersById, skills } = useApp();
  const sofia = usersById.get("u-sofia");
  const grace = usersById.get("u-grace");
  const people = [...usersById.values()].slice(1, 6);

  if (!sofia || !grace) return null;

  return (
    <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:120ms] lg:max-w-none">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-primary-100/70 via-accent-50 to-transparent blur-2xl" aria-hidden />

      <div className="rounded-2xl border border-line bg-white p-5 shadow-lift sm:p-6 sm:pb-12">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">New match</p>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">Both agreed</span>
        </div>

        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <PersonCard name={sofia.name} user={sofia} teaches="Photography" />
          <div className="flex size-10 items-center justify-center rounded-full bg-primary-600 text-white shadow-md ring-4 ring-primary-50">
            <ArrowLeftRight className="size-4.5" />
          </div>
          <PersonCard name={grace.name} user={grace} teaches="Video Editing" />
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl bg-canvas px-4 py-3">
          <CalendarCheck className="size-5 text-primary-600" />
          <div className="text-sm">
            <p className="font-medium">First session: Tuesday, 18:00</p>
            <p className="text-muted">Online · 1 hour each, alternating</p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-2 hidden items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-lift sm:flex lg:-left-8">
        <div className="flex -space-x-2">
          {people.map((p) => <Avatar key={p.id} user={p} size="sm" />)}
        </div>
        <div className="text-sm">
          <p className="font-semibold">{skills.length} skills shared</p>
          <p className="text-xs text-muted">by people like you</p>
        </div>
      </div>
    </div>
  );
}

function PersonCard({ name, user, teaches }: { name: string; user: Parameters<typeof Avatar>[0]["user"]; teaches: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-line p-3 text-center sm:p-4">
      <Avatar user={user} size="lg" />
      <p className="mt-2.5 text-sm font-semibold">{name.split(" ")[0]}</p>
      <p className="mt-0.5 text-xs text-muted">teaches</p>
      <p className="mt-1 text-xs font-medium text-primary-700 sm:text-sm">{teaches}</p>
    </div>
  );
}
