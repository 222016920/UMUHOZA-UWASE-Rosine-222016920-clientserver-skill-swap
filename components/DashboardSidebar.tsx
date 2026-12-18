"use client";

import { ArrowLeftRight, Layers, LayoutDashboard, Plus, RotateCcw, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Avatar } from "./ui/Avatar";
import { ButtonLink } from "./ui/Button";
import { useToast } from "./ui/Toast";

const items = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/skills", label: "My Skills", icon: Layers },
  { href: "/dashboard/requests", label: "Exchange Requests", icon: ArrowLeftRight },
  { href: "/dashboard/profile", label: "My Profile", icon: User },
];

export function DashboardSidebar() {
  const { currentUser, requests } = useApp();
  const pathname = usePathname();
  if (!currentUser) return null;

  const pending = requests.filter((r) => r.providerId === currentUser.id && r.status === "Pending").length;
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="hidden items-center gap-3 px-3 lg:flex">
        <Avatar user={currentUser} size="md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{currentUser.name}</p>
          <p className="truncate text-xs text-muted">{currentUser.location || currentUser.email}</p>
        </div>
      </div>

      <nav className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:mt-6" aria-label="Dashboard" style={{ scrollbarWidth: "none" }}>
        <ul className="flex w-max gap-1 rounded-xl border border-line bg-white p-1 lg:w-auto lg:flex-col lg:border-0 lg:bg-transparent lg:p-0">
          {items.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition",
                  isActive(href) ? "bg-primary-50 text-primary-700 lg:bg-white lg:shadow-card lg:ring-1 lg:ring-line" : "text-muted hover:bg-slate-50 hover:text-ink lg:hover:bg-white",
                )}
              >
                <Icon className="size-4" />
                <span className="flex-1">{label}</span>
                {href === "/dashboard/requests" && pending > 0 && (
                  <span className="rounded-full bg-accent-500 px-1.5 text-[11px] font-semibold text-white">{pending}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 hidden space-y-3 px-3 lg:block">
        <ButtonLink href="/add-skill" className="w-full"><Plus className="size-4" /> Share a new skill</ButtonLink>
        <ResetDemoButton />
      </div>
    </aside>
  );
}

/** Restores the original sample data (handy before a presentation). */
export function ResetDemoButton() {
  const { resetDemo } = useApp();
  const toast = useToast();
  const reset = () => {
    if (window.confirm("Reset all demo data? Skills, requests and accounts you created will be removed and you'll be logged out.")) {
      resetDemo();
      toast("Demo data has been reset.", "info");
    }
  };
  return (
    <button onClick={reset} className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-muted transition hover:text-ink">
      <RotateCcw className="size-3.5" /> Reset demo data
    </button>
  );
}
