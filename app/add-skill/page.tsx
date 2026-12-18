"use client";

import { Lightbulb } from "lucide-react";
import { useRouter } from "next/navigation";
import { SkillForm } from "@/components/SkillForm";
import { PageLoader } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useRequireAuth } from "@/lib/hooks";
import { useApp } from "@/lib/store";

const tips = [
  "Use a specific title: \"Portrait Photography\" beats \"Photos\".",
  "Describe how a session works and what people will be able to do afterwards.",
  "Be honest about your level. Beginners can teach beginners too!",
];

export default function AddSkillPage() {
  const { ready, user } = useRequireAuth();
  const { addSkill } = useApp();
  const router = useRouter();
  const toast = useToast();

  if (!ready || !user) return <PageLoader />;

  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 pb-20 sm:px-6 lg:px-8 lg:pt-14">
      <div className="animate-fade-up">
        <p className="text-sm font-semibold text-primary-600">Share a skill</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">What can you teach?</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Publish a skill and it will appear on the Skills Swap homepage right away, so people can send you exchange requests.
        </p>

        <div className="mt-6 flex gap-3 rounded-xl border border-amber-100 bg-amber-50/60 p-4 text-sm">
          <Lightbulb className="mt-0.5 size-5 shrink-0 text-amber-600" />
          <ul className="space-y-1 text-slate-700">
            {tips.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <SkillForm
            defaultLocation={user.location}
            submitLabel="Publish Skill"
            onCancel={() => router.back()}
            onSubmit={async (input) => {
              const skill = await addSkill(input);
              toast(`"${skill.title}" is now live on the homepage!`);
              router.push("/#discover");
            }}
          />
        </div>
      </div>
    </div>
  );
}
