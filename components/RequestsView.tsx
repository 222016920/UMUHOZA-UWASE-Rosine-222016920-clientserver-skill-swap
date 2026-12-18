"use client";

import { Inbox, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/types";
import { PageHeader } from "./PageHeader";
import { RequestItem } from "./RequestItem";
import { ButtonLink } from "./ui/Button";
import { EmptyState } from "./ui/States";

const statuses: RequestStatus[] = ["Pending", "Accepted", "Rejected", "Completed"];
type Direction = "incoming" | "outgoing";

export function RequestsView() {
  const { currentUser, requests } = useApp();
  const params = useSearchParams();
  const initialStatus = statuses.find((s) => s === params.get("status")) ?? "all";
  const [direction, setDirection] = useState<Direction>("incoming");
  const [status, setStatus] = useState<RequestStatus | "all">(initialStatus);
  if (!currentUser) return null;

  const incoming = requests.filter((r) => r.providerId === currentUser.id);
  const outgoing = requests.filter((r) => r.requesterId === currentUser.id);
  const list = direction === "incoming" ? incoming : outgoing;
  const shown = list
    .filter((r) => status === "all" || r.status === status)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const tabs: { id: Direction; label: string; icon: typeof Inbox; count: number }[] = [
    { id: "incoming", label: "Incoming", icon: Inbox, count: incoming.filter((r) => r.status === "Pending").length },
    { id: "outgoing", label: "Outgoing", icon: Send, count: outgoing.filter((r) => r.status === "Pending").length },
  ];

  return (
    <>
      <PageHeader title="Exchange Requests" description="Respond to people who want to learn from you and track the requests you've sent." />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-line bg-white p-1 shadow-card" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={direction === tab.id}
              onClick={() => setDirection(tab.id)}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition sm:flex-none",
                direction === tab.id ? "bg-ink text-white" : "text-muted hover:text-ink",
              )}
            >
              <tab.icon className="size-4" />
              {tab.label}
              {tab.count > 0 && (
                <span className={cn("rounded-full px-1.5 text-[11px] font-semibold", direction === tab.id ? "bg-white/20" : "bg-amber-100 text-amber-800")}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" style={{ scrollbarWidth: "none" }}>
          <div className="flex w-max gap-1.5">
            {(["all", ...statuses] as const).map((s) => {
              const count = s === "all" ? list.length : list.filter((r) => r.status === s).length;
              return (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  aria-pressed={status === s}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                    status === s ? "border-primary-200 bg-primary-50 text-primary-700" : "border-line bg-white text-muted hover:text-ink",
                  )}
                >
                  {s === "all" ? "All" : s} <span className="opacity-60">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6">
        {shown.length ? (
          <ul className="space-y-3">{shown.map((r) => <RequestItem key={r.id} request={r} />)}</ul>
        ) : direction === "incoming" ? (
          <EmptyState
            icon={Inbox}
            title={status === "all" ? "No incoming requests yet" : `No ${status.toLowerCase()} requests`}
            description="When someone wants to learn one of your skills, their request will appear here."
            action={<ButtonLink href="/add-skill" variant="outline">Share another skill</ButtonLink>}
          />
        ) : (
          <EmptyState
            icon={Send}
            title={status === "all" ? "You haven't sent any requests" : `No ${status.toLowerCase()} requests`}
            description="Find someone teaching what you want to learn and offer a skill in return."
            action={<ButtonLink href="/explore">Explore skills</ButtonLink>}
          />
        )}
      </div>
    </>
  );
}
