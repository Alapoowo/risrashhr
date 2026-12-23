import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/ui/bits";
import { StatusForm } from "@/components/forms/status-form";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { readStatusToken } from "@/lib/security/token";

export const metadata: Metadata = { title: "Check application status", robots: { index: false } };

// What an applicant may see. Internal notes, reviewers and change notes are never exposed.
const PUBLIC: Record<string, string> = {
  received: "Received", under_review: "Under review", shortlisted: "Shortlisted", interview: "Interview stage",
  assessment: "Assessment stage", offer: "Offer stage", hired: "Hired", not_selected: "Not selected this time", withdrawn: "Withdrawn",
};

async function View({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const id = token ? readStatusToken(token) : null;
  if (token && !id) return <><p role="alert" className="mb-6 rounded border border-danger/40 bg-danger-tint px-4 py-3 text-sm font-medium text-danger">This link is invalid or has expired. Request a new one below.</p><StatusForm /></>;
  if (!id) return <StatusForm />;

  const db = supabaseAdmin();
  const { data } = db ? await db.from("applications").select("reference_code,status,updated_at,jobs(title)").eq("id", id).maybeSingle() : { data: null };
  if (!data) return <StatusForm />;
  const job = (data.jobs as unknown as { title: string } | null)?.title;
  return (
    <div className="space-y-3 rounded-md border border-line bg-surface p-8 text-center">
      <p className="font-mono text-sm text-ink-muted">{data.reference_code}</p>
      {job && <p className="text-sm text-ink-muted">{job}</p>}
      <p className="font-display text-3xl font-bold">{PUBLIC[data.status] ?? "In progress"}</p>
      <p className="text-sm text-ink-muted">Last updated {new Intl.DateTimeFormat("en-NG", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date(data.updated_at))}</p>
    </div>
  );
}

export default function StatusPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return (
    <Section>
      <div className="mx-auto max-w-xl space-y-6">
        <div className="space-y-2"><h1 className="font-display text-3xl font-bold tracking-tight">Check application status</h1><p className="text-ink-muted">Enter your reference and email. We will send a secure link that shows your current status.</p></div>
        <Suspense fallback={<div className="h-64 rounded-md border border-line bg-surface" aria-hidden />}><View searchParams={searchParams} /></Suspense>
      </div>
    </Section>
  );
}
