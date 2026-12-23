import Link from "next/link";
import { ArrowRight, Briefcase, GraduationCap, Handshake, ClipboardList, Compass, Laptop, Lightbulb, TrendingUp, UserSearch } from "lucide-react";
import type { Service } from "@/lib/services";

export const ICONS = { UserSearch, TrendingUp, GraduationCap, ClipboardList, Laptop, Handshake, Lightbulb, Compass, Briefcase };

export function Section({ children, tone = "canvas", id }: { children: React.ReactNode; tone?: "canvas" | "white" | "navy"; id?: string }) {
  const bg = tone === "white" ? "bg-surface" : tone === "navy" ? "bg-navy text-white" : "bg-canvas";
  return (
    <section id={id} className={`${bg} border-b border-line py-16 lg:py-20`}>
      <div className="mx-auto max-w-7xl px-6">{children}</div>
    </section>
  );
}

export function Heading({ eyebrow, title, text, dark = false }: { eyebrow?: string; title: string; text?: string; dark?: boolean }) {
  return (
    <div className="mb-10 max-w-2xl space-y-3">
      {eyebrow && <p className={`text-xs font-semibold uppercase tracking-wider ${dark ? "text-secondary-container" : "text-primary"}`}>{eyebrow}</p>}
      <h2 className="font-display text-3xl font-bold tracking-tight text-balance lg:text-4xl">{title}</h2>
      {text && <p className={`text-pretty ${dark ? "text-secondary-container" : "text-ink-muted"}`}>{text}</p>}
    </div>
  );
}

export function ButtonLink({ href, children, variant = "primary", arrow = false }: { href: string; children: React.ReactNode; variant?: "primary" | "secondary" | "light"; arrow?: boolean }) {
  const styles = {
    primary: "bg-primary text-on-primary hover:bg-primary-hover",
    secondary: "border border-primary bg-surface text-primary hover:bg-tint",
    light: "bg-inverse text-on-inverse hover:opacity-90",
  }[variant];
  return (
    <Link href={href} className={`inline-flex items-center justify-center gap-2 rounded px-6 py-3 text-sm font-semibold transition-colors duration-150 ${styles}`}>
      {children}{arrow && <ArrowRight className="size-4" aria-hidden />}
    </Link>
  );
}

export function ServiceCard({ s }: { s: Service }) {
  const Icon = ICONS[s.icon];
  return (
    <Link href={`/services/${s.slug}`} className="group flex h-full flex-col gap-4 rounded-md border border-line bg-surface p-6 transition-colors duration-150 hover:border-primary">
      <span className="flex size-10 items-center justify-center rounded bg-tint text-primary"><Icon className="size-5" aria-hidden /></span>
      <div className="space-y-1.5">
        <h3 className="text-base font-semibold">{s.title}</h3>
        <p className="text-sm text-ink-muted text-pretty">{s.summary}</p>
      </div>
      <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">Learn more <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
    </Link>
  );
}
