import Link from "next/link";

/*
  LOGO FILES: drop your files into the `public/` folder and put their paths below.
    default: logo for light backgrounds (e.g. "/logo.png" or "/logo.svg")
    onDark:  optional version for dark backgrounds (dark mode, footer). If null, `default` is used.
  Leave both null to keep the text placeholder.
*/
const LOGO: { default: string | null; onDark: string | null } = { default: null, onDark: null };

// `light` = the logo sits on a dark band (footer), so it uses the on-dark version.
export function Logo({ light = false }: { light?: boolean }) {
  const label = "Risrash HR Investment Ltd home";
  const base = LOGO.default;
  const dark = LOGO.onDark ?? LOGO.default;

  if (base && dark) {
    /* eslint-disable @next/next/no-img-element */
    return (
      <Link href="/" className="flex shrink-0 items-center rounded" aria-label={label}>
        {light ? (
          <img src={dark} alt="" className="h-10 w-auto" />
        ) : (
          <>
            <img src={base} alt="" className="h-10 w-auto dark:hidden" />
            <img src={dark} alt="" className="hidden h-10 w-auto dark:block" />
          </>
        )}
      </Link>
    );
  }

  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 rounded" aria-label={label}>
      <span aria-hidden className={`flex size-9 items-center justify-center rounded font-display text-base font-bold ${light ? "bg-inverse text-on-inverse" : "bg-primary text-on-primary"}`}>R</span>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-sm font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>RISRASH HR</span>
        <span className={`mt-0.5 text-xs font-medium tracking-wide ${light ? "text-secondary-container" : "text-ink-muted"}`}>INVESTMENT LTD</span>
      </span>
    </Link>
  );
}
