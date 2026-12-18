"use client";

import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { SkillForm } from "@/components/SkillForm";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useApp } from "@/lib/store";

export default function EditSkillPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser, skills, updateSkill } = useApp();
  const router = useRouter();
  const toast = useToast();
  const skill = skills.find((s) => s.id === id);

  if (!skill || skill.providerId !== currentUser?.id) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="You can't edit this skill"
        description="It may have been deleted, or it belongs to someone else."
        action={<ButtonLink href="/dashboard/skills">Back to my skills</ButtonLink>}
      />
    );
  }

  return (
    <>
      <Link href="/dashboard/skills" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> My Skills
      </Link>
      <PageHeader title={`Edit "${skill.title}"`} description="Changes are visible to everyone straight away." />
      <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
        <SkillForm
          initial={skill}
          submitLabel="Save changes"
          onCancel={() => router.push("/dashboard/skills")}
          onSubmit={async (input) => {
            await updateSkill(skill.id, input);
            toast("Your skill has been updated.");
            router.push("/dashboard/skills");
          }}
        />
      </div>
    </>
  );
}
