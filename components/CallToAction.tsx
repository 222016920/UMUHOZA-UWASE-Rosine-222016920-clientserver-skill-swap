"use client";

import { ArrowRight } from "lucide-react";
import { useApp } from "@/lib/store";
import { ButtonLink } from "./ui/Button";

export function CallToAction() {
  const { currentUser } = useApp();
  return (
    <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-ink px-6 py-14 text-center sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary-600/40 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full bg-accent-500/25 blur-3xl" aria-hidden />
        <div className="relative">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Your Knowledge Has Value.</h2>
          <p className="mx-auto mt-4 max-w-lg text-lg text-slate-300">
            Join a community where people learn from each other and grow together.
          </p>
          <div className="mt-8 flex justify-center">
            {currentUser ? (
              <ButtonLink href="/add-skill" size="lg" variant="outline">
                Share a skill <ArrowRight className="size-4" />
              </ButtonLink>
            ) : (
              <ButtonLink href="/register" size="lg" variant="outline">
                Create Free Account <ArrowRight className="size-4" />
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
