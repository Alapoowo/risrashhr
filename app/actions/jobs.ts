"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { deadlineToIso, JOB_TRANSITIONS, jobSchema, slugify } from "@/lib/validation/job";

export type JobFormState = { message: string; errors?: Record<string, string> };

function refresh(slug?: string) {
  revalidatePath("/"); revalidatePath("/careers"); if (slug) revalidatePath(`/careers/${slug}`);
}

export async function saveJob(id: string | null, _prev: JobFormState, form: FormData): Promise<JobFormState> {
  const admin = await requireAdmin("jobs:manage");
  const db = supabaseAdmin();
  if (!db) return { message: "Database not connected." };

  const p = jobSchema.safeParse(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")));
  if (!p.success) {
    const errors: Record<string, string> = {};
    for (const i of p.error.issues) errors[String(i.path[0])] ??= i.message;
    return { message: "Please fix the highlighted fields.", errors };
  }
  const d = p.data;
  const slug = slugify(d.slug ?? d.title);
  if (!slug) return { message: "Please fix the highlighted fields.", errors: { slug: "Slug needs letters or numbers" } };

  const row = {
    title: d.title, slug, category_id: d.category_id ?? null, location: d.location,
    employment_type: d.employment_type ?? null, work_mode: d.work_mode ?? null,
    summary: d.summary, description: d.description,
    responsibilities: d.responsibilities, requirements: d.requirements, qualifications: d.qualifications,
    application_instructions: d.application_instructions ?? null, application_deadline: deadlineToIso(d.application_deadline),
    updated_by: admin.id,
  };

  if (id) {
    const { data: old } = await db.from("jobs").select("slug").eq("id", id).maybeSingle();
    const { error } = await db.from("jobs").update(row).eq("id", id);
    if (error) return { message: error.code === "23505" ? "Another job already uses that slug." : "Could not save the job.", errors: error.code === "23505" ? { slug: "Already in use" } : undefined };
    await audit(admin.id, "job.update", "job", id);
    refresh(old?.slug); refresh(slug);
    return { message: "Saved." };
  }
  const { data, error } = await db.from("jobs").insert({ ...row, created_by: admin.id, status: "draft" }).select("id").single();
  if (error || !data) return { message: error?.code === "23505" ? "Another job already uses that slug." : "Could not create the job.", errors: error?.code === "23505" ? { slug: "Already in use" } : undefined };
  await audit(admin.id, "job.create", "job", data.id);
  redirect(`/admin/jobs/${data.id}?created=1`);
}

export async function setJobStatus(id: string, next: string): Promise<{ ok: boolean; message: string }> {
  const admin = await requireAdmin("jobs:manage");
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { data: job } = await db.from("jobs").select("slug,status,published_at,application_deadline").eq("id", id).maybeSingle();
  if (!job) return { ok: false, message: "Job not found." };
  if (!JOB_TRANSITIONS[job.status]?.includes(next)) return { ok: false, message: `A ${job.status} job cannot become ${next}.` };
  if (next === "published" && job.application_deadline && new Date(job.application_deadline) < new Date()) return { ok: false, message: "The deadline has passed. Set a later deadline before publishing." };
  const { error } = await db.from("jobs").update({ status: next, updated_by: admin.id, ...(next === "published" && !job.published_at ? { published_at: new Date().toISOString() } : {}) }).eq("id", id);
  if (error) return { ok: false, message: "Could not change the status." };
  await audit(admin.id, `job.${next}`, "job", id, { from: job.status });
  refresh(job.slug);
  return { ok: true, message: `Job is now ${next}.` };
}
