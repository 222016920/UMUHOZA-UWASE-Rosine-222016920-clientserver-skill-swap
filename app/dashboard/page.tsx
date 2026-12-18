"use client";

import { ArrowRight, CheckCircle2, Clock, Handshake, Inbox, Layers, Plus } from "lucide-react";
import Link from "next/link";
import { RequestItem } from "@/components/RequestItem";
import { ResetDemoButton } from "@/components/DashboardSidebar";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { useApp } from "@/lib/store";
import { firstName } from "@/lib/utils";

export default function DashboardOverview() {
  const { currentUser, skills, requests } = useApp();
  if (!currentUser) return null;

  const mySkills = skills.filter((s) => s.providerId === currentUser.id);
  const mine = requests.filter((r) => r.providerId === currentUser.id || r.requesterId === currentUser.id);
  const count = (status: string) => mine.filter((r) => r.status === status).length;
  const recent = mine.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3);
  const profileIncomplete = !currentUser.bio || !currentUser.location || currentUser.offers.length === 0;

  const stats = [
    { label: "Skills posted", value: mySkills.length, icon: Layers, tone: "bg-primary-50 text-primary-600", href: "/dashboard/skills" },
    { label: "Pending requests", value: count("Pending"), icon: Clock, tone: "bg-amber-50 text-amber-600", href: "/dashboard/requests?status=Pending" },
    { label: "Accepted exchanges", value: count("Accepted"), icon: Handshake, tone: "bg-accent-50 text-accent-600", href: "/dashboard/requests?status=Accepted" },
    { label: "Completed exchanges", value: count("Completed"), icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600", href: "/dashboard/requests?status=Completed" },
  ];

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-bold sm:text-3xl">Welcome back, {firstName(currentUser.name)} 👋</h1>
        <p className="mt-1.5 text-muted">Here&apos;s what&apos;s happening with your skill exchanges.</p>
      </div>

      {profileIncomplete && (
        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-primary-100 bg-primary-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Complete your profile</p>
            <p className="text-sm text-muted">Add a bio, location and your skills so people know who they&apos;re swapping with.</p>
          </div>
          <ButtonLink href="/dashboard/profile" variant="outline" size="sm">Edit profile</ButtonLink>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group rounded-xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
            <div className={`flex size-10 items-center justify-center rounded-lg ${s.tone}`}>
              <s.icon className="size-5" />
            </div>
            <p className="mt-4 font-display text-3xl font-bold">{s.value}</p>
            <p className="mt-0.5 text-sm text-muted">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-[1.4fr_1fr]">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent activity</h2>
            <Link href="/dashboard/requests" className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700">
              All requests <ArrowRight className="size-4" />
            </Link>
          </div>
          {recent.length ? (
            <ul className="space-y-3">{recent.map((r) => <RequestItem key={r.id} request={r} compact />)}</ul>
          ) : (
            <EmptyState
              icon={Inbox}
              title="No exchange requests yet"
              description="Find a skill you want to learn and send your first request."
              action={<ButtonLink href="/explore">Explore skills</ButtonLink>}
            />
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">My skills</h2>
            <Link href="/dashboard/skills" className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700">
              Manage <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="rounded-xl border border-line bg-white shadow-card">
            {mySkills.length ? (
              <ul className="divide-y divide-line">
                {mySkills.slice(0, 4).map((s) => (
                  <li key={s.id}>
                    <Link href={`/skills/${s.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm hover:bg-slate-50">
                      <span className="truncate font-medium">{s.title}</span>
                      <span className="shrink-0 text-xs text-muted">
                        {requests.filter((r) => r.skillId === s.id).length} requests
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm text-muted">You haven&apos;t shared any skills yet.</p>
            )}
            <div className="border-t border-line p-3">
              <ButtonLink href="/add-skill" variant="ghost" size="sm" className="w-full"><Plus className="size-4" /> Share a new skill</ButtonLink>
            </div>
          </div>
        </section>
      </div>


      <div className="mt-8 lg:hidden">
        <ResetDemoButton />
      </div>
    </>
  );
}
