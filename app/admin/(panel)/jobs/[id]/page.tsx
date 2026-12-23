import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can } from "@/lib/permissions";
import { JOB_TRANSITIONS } from "@/lib/validation/job";
import { JobForm } from "@/components/admin/job-form";
import { JobStatusActions } from "@/components/admin/job-status";
import { Chip, Notice, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Edit job" };

export default async function EditJobPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const admin = await requireAdmin("jobs:view");
  const { id } = await params;
  const { created } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = supabaseAdmin();
  const [{ data: job }, { data: cats }] = await Promise.all([
    db!.from("jobs").select("*").eq("id", id).maybeSingle(),
    db!.from("job_categories").select("id,name").eq("is_active", true).order("sort_order"),
  ]);
  if (!job) notFound();
  const manage = can(admin.role, "jobs:manage");
  const deadline = job.application_deadline ? new Date(job.application_deadline).toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" }) : "";
  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/jobs" className="inline-block text-sm font-semibold text-primary hover:underline">← All jobs</Link>
      <PageHeader title={job.title} text={`/careers/${job.slug}`} action={<Chip tone={job.status === "published" ? "good" : "neutral"}>{job.status}</Chip>} />
      {created && <Notice>Draft created. Review it, then publish.</Notice>}
      {manage && (
        <section aria-label="Status" className="rounded-md border border-line bg-surface p-5">
          <h2 className="mb-3 text-sm font-semibold">Status</h2>
          <JobStatusActions id={job.id} allowed={[...(JOB_TRANSITIONS[job.status] ?? [])]} />
          {job.status === "published" && <p className="mt-3 text-sm"><Link href={`/careers/${job.slug}`} className="font-semibold text-primary hover:underline" target="_blank">View on the public site</Link></p>}
        </section>
      )}
      {manage ? <JobForm id={job.id} categories={cats ?? []} defaults={{ ...job, deadline }} /> : <p className="text-sm text-ink-muted">You have read-only access to jobs.</p>}
    </div>
  );
}
