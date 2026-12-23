import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { ButtonLink, Section } from "@/components/ui/bits";

export const metadata: Metadata = { title: "Application received", robots: { index: false } };

async function Ref({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const safe = /^RR-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(ref ?? "") ? ref : null;
  return safe ? (
    <p className="rounded border border-line bg-canvas px-4 py-3 font-mono text-lg tracking-wider" aria-label="Your application reference">{safe}</p>
  ) : null;
}

export default function ConfirmationPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  return (
    <Section>
      <div className="mx-auto max-w-xl space-y-5 rounded-md border border-line bg-surface p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-success" aria-hidden />
        <h1 className="font-display text-3xl font-bold">Application received</h1>
        <p className="text-ink-muted">Thank you. Keep your reference below. You will need it, with your email address, to check your status.</p>
        <Suspense fallback={null}><Ref searchParams={searchParams} /></Suspense>
        <p className="text-sm text-ink-muted">We have emailed you a confirmation if your email address is valid.</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2"><ButtonLink href="/application/status" variant="secondary">Check Status</ButtonLink><ButtonLink href="/careers">Browse More Jobs</ButtonLink></div>
      </div>
    </Section>
  );
}
