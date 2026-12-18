"use client";

import { ArrowLeftRight, CheckCircle2, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ActionError, errorMessage } from "@/lib/errors";
import { useApp } from "@/lib/store";
import { firstName } from "@/lib/utils";
import type { Skill } from "@/types";
import { Avatar } from "./ui/Avatar";
import { Button, ButtonLink } from "./ui/Button";
import { TextArea, TextField } from "./ui/Field";
import { Modal } from "./ui/Modal";
import { Spinner } from "./ui/States";
import { useToast } from "./ui/Toast";

const ExchangeContext = createContext<(skillId: string) => void>(() => {});

/** Returns a function that starts the exchange flow for a skill (or sends visitors to register). */
export function useRequestExchange() {
  return useContext(ExchangeContext);
}

export function ExchangeProvider({ children }: { children: ReactNode }) {
  const { currentUser, skills } = useApp();
  const router = useRouter();
  const toast = useToast();
  const [skillId, setSkillId] = useState<string | null>(null);

  const start = useCallback(
    (id: string) => {
      if (!currentUser) {
        const back = `/skills/${id}?request=1`;
        router.push(`/register?redirect=${encodeURIComponent(back)}`);
        return;
      }
      const skill = skills.find((s) => s.id === id);
      if (skill?.providerId === currentUser.id) {
        toast("This is one of your own skills.", "info");
        return;
      }
      setSkillId(id);
    },
    [currentUser, skills, router, toast],
  );

  const skill = skills.find((s) => s.id === skillId) ?? null;
  const close = useCallback(() => setSkillId(null), []);

  return (
    <ExchangeContext.Provider value={start}>
      {children}
      {skill && <ExchangeModal key={skill.id} skill={skill} onClose={close} />}
    </ExchangeContext.Provider>
  );
}

function ExchangeModal({ skill, onClose }: { skill: Skill; onClose: () => void }) {
  const { currentUser, usersById, requests, createRequest } = useApp();
  const provider = usersById.get(skill.providerId)!;
  const existing = useMemo(
    () =>
      requests.find(
        (r) => r.skillId === skill.id && r.requesterId === currentUser?.id && (r.status === "Pending" || r.status === "Accepted"),
      ),
    [requests, skill.id, currentUser?.id],
  );

  const [introduction, setIntroduction] = useState("");
  const [offer, setOffer] = useState(currentUser?.offers[0] ?? "");
  const [errors, setErrors] = useState<{ introduction?: string; offer?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (introduction.trim().length < 20) next.introduction = "Tell them a little about yourself (at least 20 characters).";
    if (offer.trim().length < 2) next.offer = "Let them know what you can teach in return.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSubmitting(true);
    setFormError(null);
    try {
      await createRequest(skill.id, introduction, offer);
      setDone(true);
    } catch (error) {
      if (error instanceof ActionError) setErrors(error.fields);
      setFormError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const summary = (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-3.5">
      <Avatar user={provider} size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{skill.title}</p>
        <p className="truncate text-sm text-muted">with {provider.name}</p>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-[11px] font-medium tracking-wide text-muted uppercase">Wants to learn</p>
        <p className="text-sm font-medium text-accent-600">{skill.wantsInExchange}</p>
      </div>
    </div>
  );

  if (done) {
    return (
      <Modal open onClose={onClose} title="Request sent">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="size-7" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">Your request is on its way!</h3>
          <p className="mt-2 max-w-sm text-sm text-muted">
            {firstName(provider.name)} will review your request. You can follow its status in your dashboard.
          </p>
          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
            <Button variant="outline" onClick={onClose}>Keep exploring</Button>
            <ButtonLink href="/dashboard/requests" onClick={onClose}>View my requests</ButtonLink>
          </div>
        </div>
      </Modal>
    );
  }

  if (existing) {
    return (
      <Modal open onClose={onClose} title="Request exchange">
        {summary}
        <div className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          <Clock className="mt-0.5 size-5 shrink-0" />
          <p>
            You already have a {existing.status.toLowerCase()} request for this skill. You can follow it from your dashboard.
          </p>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <ButtonLink href="/dashboard/requests" onClick={onClose}>View requests</ButtonLink>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Request an exchange"
      description={`Introduce yourself and suggest what you can teach ${firstName(provider.name)} in return.`}
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        {summary}
        {formError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{formError}</p>
        )}
        <TextArea
          label="Introduce yourself"
          placeholder={`Hi ${firstName(provider.name)}! I'm… and I'd love to learn ${skill.title.toLowerCase()} because…`}
          value={introduction}
          onChange={(e) => setIntroduction(e.target.value)}
          error={errors.introduction}
          hint={`${introduction.trim().length} / 20 characters minimum`}
          rows={4}
        />
        <TextField
          label="What can you offer in return?"
          placeholder={`e.g. ${skill.wantsInExchange}`}
          value={offer}
          onChange={(e) => setOffer(e.target.value)}
          error={errors.offer}
          hint={`${firstName(provider.name)} is hoping to learn ${skill.wantsInExchange}.`}
          list="offer-suggestions"
        />
        <datalist id="offer-suggestions">
          {[skill.wantsInExchange, ...(currentUser?.offers ?? [])].map((o) => <option key={o} value={o} />)}
        </datalist>
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? <Spinner className="size-4" /> : <ArrowLeftRight className="size-4" />}
            {submitting ? "Sending…" : "Send request"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
