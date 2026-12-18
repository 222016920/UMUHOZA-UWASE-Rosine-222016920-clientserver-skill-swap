"use client";

import { UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, errorMessage } from "@/lib/api";
import { fieldErrors, registerSchema, type FieldErrors, type RegisterInput } from "@/lib/validation";
import { useApp } from "@/lib/store";
import { firstName, safeRedirect } from "@/lib/utils";
import { Button } from "./ui/Button";
import { TextField } from "./ui/Field";
import { Spinner } from "./ui/States";
import { useToast } from "./ui/Toast";

export function RegisterForm() {
  const { ready, currentUser, register } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const rawRedirect = params.get("redirect");
  const redirect = safeRedirect(rawRedirect);
  const justRegistered = useRef(false);

  const [form, setForm] = useState<RegisterInput>({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ready && currentUser && !justRegistered.current) router.replace(redirect);
  }, [ready, currentUser, redirect, router]);

  const set = (key: keyof RegisterInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    // Check on the client first for instant feedback; the server checks again.
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSubmitting(true);
    justRegistered.current = true; // we redirect ourselves below
    try {
      const user = await register(form);
      toast(`Welcome to Skills Swap, ${firstName(user.name)}!`);
      router.replace(rawRedirect ? redirect : "/dashboard/profile?welcome=1");
    } catch (error) {
      justRegistered.current = false;
      setErrors({ ...(error instanceof ApiError ? error.fields : {}), form: errorMessage(error) });
      setSubmitting(false);
    }
  };

  return (
    <>
      {rawRedirect?.includes("request=1") && (
        <p className="mb-6 rounded-xl border border-accent-100 bg-accent-50/70 px-4 py-3 text-sm text-ink">
          Create a free account to send your exchange request. We&apos;ll take you straight back to the skill.
        </p>
      )}
      <form onSubmit={submit} className="space-y-5" noValidate>
        {errors.form && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{errors.form}</p>
        )}
        <TextField label="Full name" autoComplete="name" placeholder="e.g. Amara Okafor" value={form.name} onChange={set("name")} error={errors.name} />
        <TextField label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} error={errors.email} />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
        />
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={form.confirmPassword}
          onChange={set("confirmPassword")}
          error={errors.confirmPassword}
        />
        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? <Spinner className="size-4" /> : <UserPlus className="size-4" />}
          {submitting ? "Creating account…" : "Create Account"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href={`/login${rawRedirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`} className="font-medium text-primary-600 hover:text-primary-700">
          Login
        </Link>
      </p>
    </>
  );
}
