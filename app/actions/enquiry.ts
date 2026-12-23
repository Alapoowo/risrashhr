"use server";

import { headers } from "next/headers";
import { createHash } from "node:crypto";
import { enquirySchema } from "@/lib/validation/enquiry";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hit } from "@/lib/security/ratelimit";
import { htmlFromLines, sendMail } from "@/lib/email/send";

export type EnquiryState = { ok: boolean; message: string; errors?: Record<string, string> };

const LABEL: Record<string, string> = { general: "Contact enquiry", service: "Service enquiry", employer_request: "Employer staffing request", training: "Training enquiry" };

export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const ipKey = createHash("sha256").update(ip).digest("hex").slice(0, 16);
  if (!hit(`enq:${ipKey}`, 5, 10 * 60_000)) return { ok: false, message: "Too many submissions. Please wait a few minutes and try again." };

  const raw = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string"));
  // Bots fill the hidden field: pretend success so they learn nothing.
  if (typeof raw.website === "string" && raw.website.length > 0) return { ok: true, message: "Thank you. We have received your message." };

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
    return { ok: false, message: "Please check the highlighted fields.", errors };
  }
  const { website: _hp, ...d } = parsed.data as typeof parsed.data & { website?: string };

  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "This form is not available right now. Please call or email us instead." };

  const { data, error } = await db.from("enquiries").insert({
    enquiry_type: d.enquiry_type,
    name: d.name,
    organisation_name: "organisation_name" in d ? d.organisation_name ?? null : null,
    email: d.email ?? null,
    phone: d.phone || null,
    organisation_type: "organisation_type" in d ? d.organisation_type ?? null : null,
    service_requested: "service_requested" in d ? d.service_requested ?? null : null,
    staff_count: "staff_count" in d ? d.staff_count ?? null : null,
    roles_required: "roles_required" in d ? d.roles_required ?? null : null,
    location: "location" in d ? d.location ?? null : null,
    message: d.message,
  }).select("id").single();

  if (error || !data) {
    console.error("enquiry insert failed", error?.code); // no personal data in logs
    return { ok: false, message: "We could not save your message. Please try again or call us." };
  }

  // Notifications are best effort; the saved record is what matters.
  const inbox = process.env.RECRUITMENT_NOTIFICATION_EMAIL;
  const title = LABEL[d.enquiry_type] ?? "Enquiry";
  if (inbox) {
    const lines = [`From: ${d.name}${d.email ? ` <${d.email}>` : ""}${d.phone ? ` ${d.phone}` : ""}`, d.message, "Open the admin dashboard to respond."];
    await sendMail({ to: inbox, subject: `New ${title.toLowerCase()}`, text: lines.join("\n\n"), html: htmlFromLines(`New ${title.toLowerCase()}`, lines), template: "enquiry_internal", entityType: "enquiry", entityId: data.id });
  }
  if (d.email) {
    const lines = [`Hello ${d.name},`, "Thank you for contacting Risrash HR Investment Ltd. We have received your message and will respond soon.", "If it is urgent, call +234 901 916 4441."];
    await sendMail({ to: d.email, subject: "We received your message", text: lines.join("\n\n"), html: htmlFromLines("We received your message", lines), template: "enquiry_ack", entityType: "enquiry", entityId: data.id });
  }
  return { ok: true, message: "Thank you. We have received your message and will reply soon." };
}
