"use client";

import { Globe2, MapPin, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { categories, learningMethods, skillLevels } from "@/data/categories";
import { ActionError, errorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";
import type { CategoryId, LearningMethod, SkillInput, SkillLevel } from "@/types";
import { Button } from "./ui/Button";
import { SelectField, TextArea, TextField } from "./ui/Field";
import { Spinner } from "./ui/States";

interface FormState {
  title: string;
  category: CategoryId | "";
  summary: string;
  description: string;
  level: SkillLevel | "";
  teaches: string;
  wantsInExchange: string;
  method: LearningMethod;
  location: string;
}

type Errors = Partial<Record<keyof FormState, string>>;

function toFormState(initial?: SkillInput, defaultLocation = ""): FormState {
  return {
    title: initial?.title ?? "",
    category: initial?.category ?? "",
    summary: initial?.summary ?? "",
    description: initial?.description ?? "",
    level: initial?.level ?? "",
    teaches: initial?.teaches.join("\n") ?? "",
    wantsInExchange: initial?.wantsInExchange ?? "",
    method: initial?.method ?? "Online",
    location: initial?.location ?? defaultLocation,
  };
}

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (f.title.trim().length < 3) e.title = "Give your skill a clear title (at least 3 characters).";
  if (!f.category) e.category = "Choose a category.";
  if (f.description.trim().length < 30) e.description = "Describe what learners can expect (at least 30 characters).";
  if (!f.level) e.level = "Choose your experience level.";
  if (splitList(f.teaches).length === 0) e.teaches = "List at least one thing you can teach.";
  if (f.wantsInExchange.trim().length < 2) e.wantsInExchange = "Tell people what you'd like to learn in return.";
  if (f.method === "In-person" && f.location.trim().length < 2) e.location = "Add a location for in-person sessions.";
  return e;
}

function splitList(text: string) {
  return text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function deriveSummary(description: string) {
  const firstSentence = description.trim().split(/(?<=[.!?])\s/)[0] ?? "";
  return firstSentence.length <= 120 ? firstSentence : `${firstSentence.slice(0, 117).trimEnd()}…`;
}

export function SkillForm({
  initial,
  defaultLocation,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: SkillInput;
  defaultLocation?: string;
  submitLabel: string;
  /** Should throw (e.g. an ApiError) when saving fails; the form shows the error. */
  onSubmit: (input: SkillInput) => Promise<void>;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState<FormState>(() => toFormState(initial, defaultLocation));
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const focusFirstError = () =>
    requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError();
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        category: form.category as CategoryId,
        summary: form.summary.trim() || deriveSummary(form.description),
        description: form.description.trim(),
        level: form.level as SkillLevel,
        teaches: splitList(form.teaches),
        wantsInExchange: form.wantsInExchange.trim(),
        method: form.method,
        location: form.location.trim() || "Online",
      });
    } catch (error) {
      // The server re-validates: show its field errors and message.
      if (error instanceof ActionError) setErrors(error.fields as Errors);
      setFormError(errorMessage(error));
      setSubmitting(false);
      focusFirstError();
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      {formError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{formError}</p>
      )}
      <FormSection title="The skill" description="What are you offering to teach?">
        <TextField label="Skill title" placeholder="e.g. Guitar for Beginners" value={form.title} onChange={(e) => set("title", e.target.value)} error={errors.title} maxLength={60} />
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField label="Category" value={form.category} onChange={(e) => set("category", e.target.value as CategoryId)} error={errors.category}>
            <option value="" disabled>Select a category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </SelectField>
          <SelectField label="Experience level" value={form.level} onChange={(e) => set("level", e.target.value as SkillLevel)} error={errors.level}>
            <option value="" disabled>Select your level</option>
            {skillLevels.map((l) => <option key={l} value={l}>{l}</option>)}
          </SelectField>
        </div>
        <TextField
          label="Short summary"
          optional
          placeholder="One line shown on skill cards"
          value={form.summary}
          onChange={(e) => set("summary", e.target.value)}
          maxLength={120}
          hint="Leave empty to use the first sentence of your description."
        />
        <TextArea
          label="Description"
          placeholder="Who is this for, how do your sessions work and what will people be able to do afterwards?"
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          error={errors.description}
          rows={5}
        />
      </FormSection>

      <FormSection title="The exchange" description="What you teach and what you'd like back.">
        <TextArea
          label="What I can teach"
          placeholder={"One topic per line, e.g.\nChords and strumming\nReading tabs"}
          value={form.teaches}
          onChange={(e) => set("teaches", e.target.value)}
          error={errors.teaches}
          hint={errors.teaches ? undefined : "One per line or separated by commas."}
          rows={4}
        />
        <TextField
          label="What I want to learn in exchange"
          placeholder="e.g. Spanish"
          value={form.wantsInExchange}
          onChange={(e) => set("wantsInExchange", e.target.value)}
          error={errors.wantsInExchange}
        />
      </FormSection>

      <FormSection title="Availability" description="How and where you prefer to meet.">
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Preferred learning method</legend>
          <div className="grid grid-cols-2 gap-3">
            {learningMethods.map((m) => {
              const Icon = m === "Online" ? Globe2 : MapPin;
              const checked = form.method === m;
              return (
                <label
                  key={m}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition",
                    checked ? "border-primary-500 bg-primary-50/50 ring-1 ring-primary-500" : "border-line bg-white hover:border-slate-300",
                  )}
                >
                  <input type="radio" name="method" value={m} checked={checked} onChange={() => set("method", m)} className="sr-only" />
                  <Icon className={cn("size-5", checked ? "text-primary-600" : "text-muted")} />
                  <span className="text-sm font-medium">{m}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <TextField
          label="Location"
          optional={form.method === "Online"}
          placeholder="e.g. Kigali, Rwanda"
          value={form.location}
          onChange={(e) => set("location", e.target.value)}
          error={errors.location}
          hint={form.method === "Online" ? "Helps people find you across time zones." : undefined}
        />
      </FormSection>

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-end">
        {onCancel && <Button variant="outline" size="lg" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? <Spinner className="size-4" /> : <Send className="size-4" />}
          {submitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function FormSection({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5 md:grid-cols-[200px_1fr] md:gap-8">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}
