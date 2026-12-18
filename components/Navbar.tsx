"use client";

import { ArrowLeftRight, ChevronDown, LayoutDashboard, LogOut, Menu, Plus, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { errorMessage } from "@/lib/errors";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { Avatar } from "./ui/Avatar";
import { ButtonLink } from "./ui/Button";
import { useToast } from "./ui/Toast";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore Skills" },
  { href: "/#how-it-works", label: "How It Works" },
];

export function Navbar() {
  const { ready, currentUser, logout, requests } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const pending = currentUser
    ? requests.filter((r) => r.providerId === currentUser.id && r.status === "Pending").length
    : 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      toast("You have been logged out.", "info");
      router.push("/");
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-200",
        scrolled || mobileOpen ? "border-line bg-white/90 backdrop-blur-md" : "border-transparent bg-canvas/80 backdrop-blur-sm",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive(link.href) ? "text-ink" : "text-muted hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          {!ready ? (
            <div className="h-10 w-44" aria-hidden />
          ) : currentUser ? (
            <>
              <ButtonLink href="/add-skill" variant="ghost" size="md">
                <Plus className="size-4" /> Share a skill
              </ButtonLink>
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pr-2.5 pl-1 shadow-card transition hover:border-slate-300"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <span className="relative">
                    <Avatar user={currentUser} size="sm" />
                    {pending > 0 && <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-accent-500 ring-2 ring-white" />}
                  </span>
                  <ChevronDown className="size-4 text-muted" />
                </button>
                {menuOpen && (
                  <div role="menu" className="absolute right-0 mt-2 w-60 animate-pop rounded-xl border border-line bg-white p-1.5 shadow-lift">
                    <div className="px-3 py-2.5">
                      <p className="truncate text-sm font-semibold">{currentUser.name}</p>
                      <p className="truncate text-xs text-muted">{currentUser.email}</p>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <MenuLink href="/dashboard" icon={LayoutDashboard}>Dashboard</MenuLink>
                    <MenuLink href="/dashboard/requests" icon={ArrowLeftRight} count={pending}>Exchange requests</MenuLink>
                    <MenuLink href="/dashboard/profile" icon={User}>My profile</MenuLink>
                    <div className="my-1 h-px bg-line" />
                    <button
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-slate-50 hover:text-ink"
                    >
                      <LogOut className="size-4" /> Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:text-ink">
                Login
              </Link>
              <ButtonLink href="/register">Join Now</ButtonLink>
            </>
          )}
        </div>

        <button
          className="-mr-2 rounded-lg p-2 text-ink md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="animate-fade-in border-t border-line bg-white px-4 pt-3 pb-5 md:hidden">
          {currentUser && (
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-canvas p-3">
              <Avatar user={currentUser} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{currentUser.name}</p>
                <p className="truncate text-xs text-muted">{currentUser.email}</p>
              </div>
            </div>
          )}
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-ink hover:bg-slate-50">
                  {link.label}
                </Link>
              </li>
            ))}
            {currentUser && (
              <>
                <li><Link href="/dashboard" className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-ink hover:bg-slate-50">Dashboard</Link></li>
                <li><Link href="/dashboard/requests" className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] font-medium text-ink hover:bg-slate-50">Exchange requests {pending > 0 && <span className="rounded-full bg-accent-500 px-2 text-xs text-white">{pending}</span>}</Link></li>
                <li><Link href="/dashboard/profile" className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-ink hover:bg-slate-50">My profile</Link></li>
              </>
            )}
          </ul>
          <div className="mt-4 grid gap-2">
            {currentUser ? (
              <>
                <ButtonLink href="/add-skill" size="lg"><Plus className="size-4" /> Share a skill</ButtonLink>
                <button onClick={handleLogout} className="h-12 rounded-lg border border-line text-[15px] font-medium text-muted">Log out</button>
              </>
            ) : (
              <>
                <ButtonLink href="/register" size="lg">Join Now</ButtonLink>
                <ButtonLink href="/login" variant="outline" size="lg">Login</ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function MenuLink({
  href,
  icon: Icon,
  count,
  children,
}: {
  href: string;
  icon: typeof User;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <Link role="menuitem" href={href} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink transition hover:bg-slate-50">
      <Icon className="size-4 text-muted" />
      <span className="flex-1">{children}</span>
      {!!count && <span className="rounded-full bg-accent-500 px-1.5 text-[11px] font-semibold text-white">{count}</span>}
    </Link>
  );
}
