"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV } from "@/lib/site";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const link = (href: string) =>
    `text-sm font-semibold transition-colors duration-150 hover:text-primary ${active(href) ? "text-primary" : "text-ink-muted"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-6">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={link(n.href)} aria-current={active(n.href) ? "page" : undefined}>{n.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <Link href="/careers" className="rounded bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover">Submit Your CV</Link>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
        <ThemeToggle />
        <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}
          className="inline-flex size-10 items-center justify-center rounded border border-line text-ink hover:bg-tint lg:hidden">
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
        </div>
      </div>
      {open && (
        <div id="mobile-nav" className="border-t border-line bg-surface px-6 py-5 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-4">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={`py-1 ${link(n.href)}`}>{n.label}</Link>
            ))}
            <Link href="/careers" onClick={() => setOpen(false)} className="mt-2 rounded bg-primary px-5 py-3 text-center text-sm font-semibold text-on-primary">Submit Your CV</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
