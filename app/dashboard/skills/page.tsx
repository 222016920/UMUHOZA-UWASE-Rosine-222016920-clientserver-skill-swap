"use client";

import { ArrowLeftRight, Eye, Globe2, Layers, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { categoryIcons, categoryTones } from "@/components/categoryIcons";
import { PageHeader } from "@/components/PageHeader";
import { LevelBadge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState, Spinner } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { errorMessage } from "@/lib/errors";
import { useApp } from "@/lib/store";
import { categoryName, cn, formatDate, skillPlace } from "@/lib/utils";
import type { Skill } from "@/types";

export default function MySkillsPage() {
  const { currentUser, skills, requests, deleteSkill } = useApp();
  const toast = useToast();
  const [toDelete, setToDelete] = useState<Skill | null>(null);
  const [deleting, setDeleting] = useState(false);
  if (!currentUser) return null;

  const mySkills = skills.filter((s) => s.providerId === currentUser.id);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteSkill(toDelete.id);
      toast(`"${toDelete.title}" was deleted.`, "info");
      setToDelete(null);
    } catch (error) {
      toast(errorMessage(error), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="My Skills"
        description="The skills you've published for others to learn."
        action={<ButtonLink href="/add-skill"><Plus className="size-4" /> Add new skill</ButtonLink>}
      />

      {mySkills.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="You haven't shared any skills yet"
          description="Everyone has something to teach. Publish your first skill and start receiving exchange requests."
          action={<ButtonLink href="/add-skill"><Plus className="size-4" /> Share your first skill</ButtonLink>}
        />
      ) : (
        <ul className="space-y-4">
          {mySkills.map((skill) => {
            const Icon = categoryIcons[skill.category];
            const skillRequests = requests.filter((r) => r.skillId === skill.id);
            const pending = skillRequests.filter((r) => r.status === "Pending").length;
            return (
              <li key={skill.id} className="rounded-xl border border-line bg-white p-5 shadow-card">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg", categoryTones[skill.category])}>
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/skills/${skill.id}`} className="text-lg font-semibold hover:text-primary-600">{skill.title}</Link>
                      <LevelBadge level={skill.level} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{skill.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
                      <span>{categoryName(skill.category)}</span>
                      <span className="inline-flex items-center gap-1">
                        {skill.method === "Online" ? <Globe2 className="size-3.5" /> : <MapPin className="size-3.5" />}
                        {skillPlace(skill)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ArrowLeftRight className="size-3.5" /> Wants {skill.wantsInExchange}
                      </span>
                      <span>Published {formatDate(skill.createdAt)}</span>
                    </div>
                    <p className="mt-3 text-sm">
                      <span className="font-medium">{skillRequests.length}</span>{" "}
                      <span className="text-muted">{skillRequests.length === 1 ? "request" : "requests"}</span>
                      {pending > 0 && (
                        <Link href="/dashboard/requests?status=Pending" className="ml-2 font-medium text-amber-700 hover:underline">
                          {pending} awaiting your reply
                        </Link>
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2 sm:flex-col lg:flex-row">
                    <ButtonLink href={`/skills/${skill.id}`} variant="ghost" size="sm" className="flex-1"><Eye className="size-4" /> View</ButtonLink>
                    <ButtonLink href={`/dashboard/skills/${skill.id}/edit`} variant="outline" size="sm" className="flex-1"><Pencil className="size-4" /> Edit</ButtonLink>
                    <Button
                      variant="dangerGhost"
                      size="sm"
                      className="flex-1"
                      onClick={() => setToDelete(skill)}
                    >
                      <Trash2 className="size-4" /> Delete
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete this skill?">
        <p className="text-sm text-muted">
          <span className="font-medium text-ink">{toDelete?.title}</span> will be removed from Skills Swap, along with any exchange
          requests for it. This can&apos;t be undone.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => setToDelete(null)}>Cancel</Button>
          <Button variant="danger" onClick={confirmDelete} disabled={deleting}>
            {deleting ? <Spinner className="size-4" /> : <Trash2 className="size-4" />} {deleting ? "Deleting…" : "Delete skill"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
