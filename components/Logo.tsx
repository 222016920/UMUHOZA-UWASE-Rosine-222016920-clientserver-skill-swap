import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#4F46E5" />
      <path d="M9 12.5h11.5l-3-3" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M23 19.5H11.5l3 3" fill="none" stroke="#C4B5FD" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Skills Swap home">
      <LogoMark />
      <span className={cn("font-display text-[17px] font-bold tracking-tight", light ? "text-white" : "text-ink")}>
        Skills<span className="text-primary-600">Swap</span>
      </span>
    </Link>
  );
}
