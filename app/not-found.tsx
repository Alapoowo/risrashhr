import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/header";
import { SiteFooter } from "@/components/layout/footer";
import { ButtonLink, Section } from "@/components/ui/bits";

export default function NotFound() {
  return (
    <>
      <Suspense fallback={<div className="h-20 border-b border-line bg-surface" aria-hidden />}><SiteHeader /></Suspense>
      <main id="main" className="flex-1">
        <Section>
          <div className="mx-auto max-w-lg space-y-4 text-center">
            <p className="font-mono text-sm text-ink-muted">404</p>
            <h1 className="font-display text-4xl font-bold tracking-tight">Page not found</h1>
            <p className="text-ink-muted">The page you are looking for does not exist or has moved. If you followed a job link, the vacancy may have closed.</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2"><ButtonLink href="/">Go Home</ButtonLink><ButtonLink href="/careers" variant="secondary">Find Jobs</ButtonLink></div>
          </div>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
