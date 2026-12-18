import { ArrowLeftRight, Quote } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-16">
      <div className="mx-auto w-full max-w-md animate-fade-up lg:mx-0 lg:justify-self-end">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-muted">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>

      <div className="relative hidden overflow-hidden rounded-3xl bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-primary-600/40 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-accent-500/25 blur-3xl" aria-hidden />
        <div className="relative">
          <div className="flex size-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <ArrowLeftRight className="size-5" />
          </div>
          <h2 className="mt-6 max-w-sm text-2xl leading-snug font-semibold">
            Everyone has something to teach, and everyone has something to learn.
          </h2>
        </div>
        <figure className="relative mt-16 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
          <Quote className="size-6 text-primary-200" />
          <blockquote className="mt-3 leading-relaxed text-slate-200">
            I taught a designer how to shoot product photos and she redesigned my portfolio. We still meet every month.
          </blockquote>
          <figcaption className="mt-4 text-sm text-slate-400">Sofia, photographer · Barcelona</figcaption>
        </figure>
      </div>
    </div>
  );
}
