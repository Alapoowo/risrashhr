"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { applicationSchema, CONSENT_VERSION, detectCv, MAX_CV_BYTES } from "@/lib/validation/application";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hit } from "@/lib/security/ratelimit";
import { htmlFromLines, sendMail } from "@/lib/email/send";

export type ApplyState = { ok: boolean; message: string; errors?: Record<string, string> };

// Unambiguous, unguessable reference, e.g. RR-7K4M-9QXD-2HTB (no personal data in it).
function newReference() {
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const b = randomBytes(12);
  const p = (o: number) => Array.from({ length: 4 }, (_, i) => A[b[o + i] % A.length]).join("");
  return `RR-${p(0)}-${p(4)}-${p(8)}`;
}

export async function submitApplication(_prev: ApplyState, form: FormData): Promise<ApplyState> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (!hit(`apply:${createHash("sha256").update(ip).digest("hex").slice(0, 16)}`, 4, 15 * 60_000)) return { ok: false, message: "Too many attempts. Please wait a few minutes and try again." };

  const raw = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string"));
  if (typeof raw.website === "string" && raw.website) return { ok: false, message: "We could not process this application." };

  const parsed = applicationSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
    return { ok: false, message: "Please check the highlighted fields.", errors };
  }
  const d = parsed.data;

  const file = form.get("cv");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Please attach your CV.", errors: { cv: "Attach your CV (PDF, DOC or DOCX)" } };
  if (file.size > MAX_CV_BYTES) return { ok: false, message: "That file is too large.", errors: { cv: "Maximum size is 4 MB" } };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectCv(bytes);
  if (!kind) return { ok: false, message: "That file type is not accepted.", errors: { cv: "Upload a PDF, DOC or DOCX file" } };

  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Applications are not available right now. Please email us your CV instead." };

  // The job must be published, open and unexpired. Never trust the client.
  const { data: job } = await db.from("jobs").select("id,title,status,application_deadline").eq("slug", d.job).maybeSingle();
  const open = job && job.status === "published" && (!job.application_deadline || new Date(job.application_deadline) > new Date());
  if (!job || !open) return { ok: false, message: "This vacancy is closed and no longer accepting applications." };

  // Retry of an already-saved submission (e.g. after a network timeout): treat as success.
  const prior = await db.from("applications").select("reference_code").eq("idempotency_key", d.idempotency_key).maybeSingle();
  if (prior.data) redirect(`/application/confirmation?ref=${prior.data.reference_code}`);

  const id = randomUUID();
  const reference = newReference();
  const path = `applications/${id}/${randomBytes(16).toString("hex")}.${kind.ext}`;

  const up = await db.storage.from("application-cvs").upload(path, bytes, { contentType: kind.mime, upsert: false });
  if (up.error) { console.error("cv upload failed"); return { ok: false, message: "We could not upload your CV. Please try again." }; }

  const ins = await db.from("applications").insert({
    id, job_id: job.id, reference_code: reference, full_name: d.full_name, email: d.email, phone: d.phone,
    location: d.location, highest_qualification: d.highest_qualification,
    experience_summary: d.experience_summary ?? null, cover_note: d.cover_note ?? null,
    cv_storage_path: path, cv_original_filename: file.name.slice(0, 200), cv_mime_type: kind.mime, cv_size_bytes: file.size,
    consent_version: CONSENT_VERSION, consented_at: new Date().toISOString(), idempotency_key: d.idempotency_key,
  });
  if (ins.error) {
    await db.storage.from("application-cvs").remove([path]); // never leave an orphaned CV
    if (ins.error.code === "23505") {
      const again = await db.from("applications").select("reference_code").eq("idempotency_key", d.idempotency_key).maybeSingle();
      if (again.data) redirect(`/application/confirmation?ref=${again.data.reference_code}`);
      return { ok: false, message: "You have already applied for this job with this email address." };
    }
    console.error("application insert failed", ins.error.code);
    return { ok: false, message: "We could not save your application. Please try again." };
  }
  await db.from("application_status_history").insert({ application_id: id, old_status: null, new_status: "received" });

  // Best-effort email; the saved application is what counts. CVs are never attached.
  const inbox = process.env.RECRUITMENT_NOTIFICATION_EMAIL;
  if (inbox) {
    const lines = [`A new application was received for "${job.title}".`, `Reference: ${reference}`, "Open the admin dashboard to review it."];
    await sendMail({ to: inbox, subject: `New application: ${job.title}`, text: lines.join("\n\n"), html: htmlFromLines("New application", lines), template: "application_internal", entityType: "application", entityId: id });
  }
  const lines = [`Hello ${d.full_name},`, `We have received your application for "${job.title}".`, `Your reference is ${reference}. Keep it safe; you will need it, with this email address, to check your status.`, "Thank you for your interest in Risrash HR Investment Ltd."];
  await sendMail({ to: d.email, subject: "We received your application", text: lines.join("\n\n"), html: htmlFromLines("We received your application", lines), template: "application_ack", entityType: "application", entityId: id });

  redirect(`/application/confirmation?ref=${reference}`);
}
