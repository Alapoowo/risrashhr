import Link from "next/link";

/*
  Files in public/:
    logo.png  full logo. Its "RISRASH HR" lettering is white, so it is used on dark backgrounds only
              (dark mode and the footer).
    icon.png  the round R mark, used on its own with a text wordmark on light backgrounds.
  When a dark-lettered version of the full logo is added (e.g. public/logo-light.png), set
  FULL_ON_LIGHT to its path and the text wordmark is replaced by the full logo in light mode.
*/
const FULL_ON_DARK = "/logo.png";
const ICON = "/icon.png";
const FULL_ON_LIGHT: string | null = null;

/* eslint-disable @next/next/no-img-element */
// `light` = the logo sits on a dark band (footer), so it always uses the on-dark logo.
export function Logo({ light = false }: { light?: boolean }) {
  const label = "Risrash HR Investment Ltd home";
  const cls = "flex shrink-0 items-center rounded";

  if (light) {
    return <Link href="/" className={cls} aria-label={label}><img src={FULL_ON_DARK} alt="" className="h-12 w-auto" /></Link>;
  }

  return (
    <Link href="/" className={cls} aria-label={label}>
      {/* Light mode */}
      <span className="flex items-center gap-2 dark:hidden">
        {FULL_ON_LIGHT ? (
          <img src={FULL_ON_LIGHT} alt="" className="h-11 w-auto" />
        ) : (
          <>
            <img src={ICON} alt="" className="size-10" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-sm font-bold tracking-tight text-ink">RISRASH HR</span>
              <span className="mt-0.5 text-xs font-bold tracking-wide text-primary">INVESTMENT LTD</span>
            </span>
          </>
        )}
      </span>
      {/* Dark mode */}
      <img src={FULL_ON_DARK} alt="" className="hidden h-11 w-auto dark:block" />
    </Link>
  );
}
