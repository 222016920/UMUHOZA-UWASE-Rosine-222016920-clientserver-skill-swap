import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { categories } from "@/data/categories";
import { Logo } from "./Logo";

const platformLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore Skills" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/add-skill", label: "Share a Skill" },
];

const accountLinks = [
  { href: "/register", label: "Create Account" },
  { href: "/login", label: "Login" },
  { href: "/dashboard", label: "Dashboard" },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.3fr] lg:px-8">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            A community where people trade what they know for what they want to learn. No fees, just knowledge.
          </p>
        </div>

        <FooterColumn title="Platform" links={platformLinks} />
        <FooterColumn
          title="Categories"
          links={categories.slice(0, 4).map((c) => ({ href: `/explore?category=${c.id}`, label: c.name }))}
        />
        <FooterColumn title="Account" links={accountLinks} />

        <div>
          <h3 className="text-sm font-semibold">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li className="flex items-center gap-2.5"><Mail className="size-4 shrink-0" /> hello@skillsswap.dev</li>
            <li className="flex items-center gap-2.5"><Phone className="size-4 shrink-0" /> +000 000 000 000</li>
            <li className="flex items-center gap-2.5"><MapPin className="size-4 shrink-0" /> Your campus, Your city</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Skills Swap. All rights reserved.</p>
          <p>Everyone has something to teach.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-muted transition hover:text-primary-600">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
