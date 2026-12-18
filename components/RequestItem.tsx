"use client";

import { ArrowLeftRight, Check, CheckCheck, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { errorMessage } from "@/lib/errors";
import { useApp } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import type { ExchangeRequest, RequestStatus } from "@/types";
import { Avatar } from "./ui/Avatar";
import { StatusBadge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { useToast } from "./ui/Toast";

export function RequestItem({ request, compact = false }: { request: ExchangeRequest; compact?: boolean }) {
  const { currentUser, usersById, skills, setRequestStatus, cancelRequest } = useApp();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const incoming = request.providerId === currentUser?.id;
  const other = usersById.get(incoming ? request.requesterId : request.providerId);
  const skill = skills.find((s) => s.id === request.skillId);
  if (!other) return null;

  const run = async (action: () => Promise<void>, message: string, tone: "success" | "info" = "success") => {
    setBusy(true);
    try {
      await action();
      toast(message, tone);
    } catch (error) {
      toast(errorMessage(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const change = (status: RequestStatus, message: string) => run(() => setRequestStatus(request.id, status), message);

  const cancel = () => {
    if (window.confirm("Withdraw this exchange request?")) {
      void run(() => cancelRequest(request.id), "Request withdrawn.", "info");
    }
  };

  return (
    <li className="rounded-xl border border-line bg-white p-4 shadow-card sm:p-5">
      <div className="flex items-start gap-3.5">
        <Avatar user={other} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="text-sm">
              {incoming ? (
                <><span className="font-semibold">{other.name}</span> <span className="text-muted">wants to learn</span></>
              ) : (
                <><span className="text-muted">You asked</span> <span className="font-semibold">{other.name}</span> <span className="text-muted">for</span></>
              )}{" "}
              {skill ? (
                <Link href={`/skills/${skill.id}`} className="font-semibold text-primary-700 hover:underline">{skill.title}</Link>
              ) : (
                <span className="font-semibold">a removed skill</span>
              )}
            </p>
            <StatusBadge status={request.status} />
          </div>

          {!compact && <p className="mt-2 text-sm leading-relaxed text-slate-600">&ldquo;{request.introduction}&rdquo;</p>}

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ArrowLeftRight className="size-3.5 text-accent-500" />
              {incoming ? "Offers" : "You offer"} <span className="font-medium text-ink">{request.offer}</span>
            </span>
            <span>{request.status === "Pending" ? "Sent" : "Updated"} {formatDate(request.status === "Pending" ? request.createdAt : request.updatedAt)}</span>
          </div>

          {!compact && (
            <fieldset disabled={busy} className="mt-4 flex flex-wrap gap-2 empty:hidden">
              {incoming && request.status === "Pending" && (
                <>
                  <Button size="sm" onClick={() => change("Accepted", `You accepted ${other.name.split(" ")[0]}'s request.`)}>
                    <Check className="size-4" /> Accept
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => change("Rejected", "Request declined.")}>
                    <X className="size-4" /> Decline
                  </Button>
                </>
              )}
              {request.status === "Accepted" && (
                <Button size="sm" variant="secondary" onClick={() => change("Completed", "Exchange marked as completed. Nice work!")}>
                  <CheckCheck className="size-4" /> Mark as completed
                </Button>
              )}
              {!incoming && request.status === "Pending" && (
                <Button size="sm" variant="ghost" onClick={cancel}>Withdraw request</Button>
              )}
            </fieldset>
          )}
        </div>
      </div>
    </li>
  );
}
