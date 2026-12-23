import Link from "next/link";
import type { ReactNode } from "react";

export const fieldCls = "w-full rounded border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-outline focus:border-primary";
export const btnCls = "inline-flex items-center justify-center gap-2 rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-tint";

export function PageHeader({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>{text && <p className="mt-1 text-sm text-ink-muted">{text}</p>}</div>
      {action}
    </div>
  );
}

const TONES: Record<string, string> = {
  neutral: "bg-tint text-ink", good: "bg-success-tint text-success", warn: "bg-warning-tint text-warning", bad: "bg-danger-tint text-danger",
};
export const Chip = ({ children, tone = "neutral" }: { children: ReactNode; tone?: keyof typeof TONES }) => <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${TONES[tone]}`}>{children}</span>;

export const Notice = ({ children, tone = "good" }: { children: ReactNode; tone?: "good" | "bad" }) => (
  <p role={tone === "bad" ? "alert" : "status"} className={`mb-4 rounded border px-4 py-3 text-sm font-medium ${tone === "bad" ? "border-danger/40 bg-danger-tint text-danger" : "border-success/40 bg-success-tint text-success"}`}>{children}</p>
);

export const Empty = ({ children }: { children: ReactNode }) => <div className="rounded-md border border-dashed border-line bg-surface p-10 text-center text-sm text-ink-muted">{children}</div>;

export function Stat({ label, value, href }: { label: string; value: number | string; href?: string }) {
  const body = <><p className="font-display text-3xl font-bold tabular-nums">{value}</p><p className="mt-1 text-sm text-ink-muted">{label}</p></>;
  const cls = "block rounded-md border border-line bg-surface p-5";
  return href ? <Link href={href} className={`${cls} transition-colors hover:border-primary`}>{body}</Link> : <div className={cls}>{body}</div>;
}

export const fmtDateTime = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-NG", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }).format(new Date(iso)) : "");
