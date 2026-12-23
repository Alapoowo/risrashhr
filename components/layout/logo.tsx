import Link from "next/link";

// Placeholder wordmark until the official logo files are supplied (see TODO Phase 0).
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 rounded" aria-label="Risrash HR Investment Ltd home">
      <span aria-hidden className={`flex size-9 items-center justify-center rounded font-display text-base font-bold ${light ? "bg-inverse text-on-inverse" : "bg-primary text-on-primary"}`}>R</span>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-sm font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>RISRASH HR</span>
        <span className={`mt-0.5 text-xs font-medium tracking-wide ${light ? "text-secondary-container" : "text-ink-muted"}`}>INVESTMENT LTD</span>
      </span>
    </Link>
  );
}
