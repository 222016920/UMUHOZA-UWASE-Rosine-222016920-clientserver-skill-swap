import { Handshake, Search, Upload } from "lucide-react";

const steps = [
  {
    icon: Upload,
    title: "Share Your Skills",
    text: "Publish what you know and what you can teach, and say what you would like to learn in return.",
  },
  {
    icon: Search,
    title: "Find What You Need",
    text: "Discover people offering skills you want to learn. Search, filter by level and choose online or in-person.",
  },
  {
    icon: Handshake,
    title: "Exchange Knowledge",
    text: "Send a request, agree on a plan and learn from each other. Your time is the only currency.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-primary-600">How it works</p>
          <h2 className="mt-2 text-3xl font-bold sm:text-[2.1rem]">Three steps to your first swap</h2>
          <p className="mt-3 text-muted">No fees and no complicated setup. Just people helping people grow.</p>
        </div>

        <ol className="relative mt-14 grid gap-6 md:grid-cols-3 md:gap-8">
          <div className="absolute top-7 right-[16%] left-[16%] hidden border-t-2 border-dashed border-primary-200 md:block" aria-hidden />
          {steps.map((step, i) => (
            <li key={step.title} className="relative flex flex-col items-center text-center">
              <div className="relative">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-white text-primary-600 shadow-lift ring-1 ring-line">
                  <step.icon className="size-6" />
                </div>
                <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white ring-4 ring-canvas">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
