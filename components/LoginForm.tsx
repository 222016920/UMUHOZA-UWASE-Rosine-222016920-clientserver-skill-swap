"use client";

import { Info, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/data/constants";
import { ActionError, errorMessage } from "@/lib/errors";
import { EMAIL_PATTERN } from "@/lib/validation";
import { useApp } from "@/lib/store";
import { safeRedirect } from "@/lib/utils";
import { Button } from "./ui/Button";
import { TextField } from "./ui/Field";
import { Spinner } from "./ui/States";
import { useToast } from "./ui/Toast";

export function LoginForm() {
  const { ready, currentUser, login } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const redirect = safeRedirect(params.get("redirect"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    if (ready && currentUser && !submitting) router.replace(redirect);
  }, [ready, currentUser, submitting, redirect, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL_PATTERN.test(email.trim())) next.email = "Please enter a valid email address.";
    if (!password) next.password = "Please enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await login(email, password);
      toast("Welcome back!");
      router.replace(redirect);
    } catch (error) {
      const fields = error instanceof ActionError ? error.fields : {};
      setErrors({ email: fields.email, password: fields.password, form: errorMessage(error) });
      setSubmitting(false);
    }
  };

  const useDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setErrors({});
  };

  return (
    <>
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary-100 bg-primary-50/60 p-4 text-sm">
        <Info className="mt-0.5 size-4.5 shrink-0 text-primary-600" />
        <div className="flex-1">
          <p className="text-ink">
            Demo account: <span className="font-medium">{DEMO_EMAIL}</span> / <span className="font-medium">{DEMO_PASSWORD}</span>
          </p>
          <button type="button" onClick={useDemo} className="mt-1 font-medium text-primary-600 hover:text-primary-700">
            Fill in demo details →
          </button>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-5" noValidate>
        {errors.form && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{errors.form}</p>
        )}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          action={
            <button type="button" onClick={() => setShowReset((s) => !s)} className="text-sm font-medium text-primary-600 hover:text-primary-700">
              Forgot password?
            </button>
          }
        />
        {showReset && (
          <p className="animate-fade-in rounded-lg bg-slate-100 px-4 py-3 text-sm text-muted">
            Resetting a password needs an email service, which isn't set up yet. For now, use the demo account above or create a new account.
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? <Spinner className="size-4" /> : <LogIn className="size-4" />}
          {submitting ? "Logging in…" : "Login"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New to Skills Swap?{" "}
        <Link href={`/register${params.get("redirect") ? `?redirect=${encodeURIComponent(redirect)}` : ""}`} className="font-medium text-primary-600 hover:text-primary-700">
          Create a free account
        </Link>
      </p>
    </>
  );
}
