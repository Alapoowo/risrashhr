"use server";

import { headers } from "next/headers";
import { createHash } from "node:crypto";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hit } from "@/lib/security/ratelimit";
import { makeStatusToken } from "@/lib/security/token";
import { htmlFromLines, sendMail } from "@/lib/email/send";
import { SITE } from "@/lib/site";

export type LookupState = { sent: boolean; message: string };

const schema = z.object({
  reference: z.string().trim().toUpperCase().regex(/^RR-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/),
  email: z.string().trim().toLowerCase().email().max(254),
});

// Always answers the same way, so nobody can learn which references or emails exist.
const GENERIC: LookupState = { sent: true, message: "If those details match an application, we have emailed a secure link to the address on file. It expires in 30 minutes." };

export async function requestStatusLink(_prev: LookupState, form: FormData): Promise<LookupState> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (!hit(`status:${createHash("sha256").update(ip).digest("hex").slice(0, 16)}`, 5, 15 * 60_000)) return { sent: false, message: "Too many attempts. Please wait a few minutes and try again." };

  const p = schema.safeParse({ reference: form.get("reference"), email: form.get("email") });
  if (!p.success) return { sent: false, message: "Enter your reference (like RR-ABCD-EFGH-JKLM) and the email you applied with." };
  if (!hit(`status-ref:${p.data.reference}`, 3, 60 * 60_000)) return GENERIC;

  const db = supabaseAdmin();
  if (!db) return { sent: false, message: "Status checks are not available right now. Please contact us." };

  const { data } = await db.from("applications").select("id,full_name,email").eq("reference_code", p.data.reference).maybeSingle();
  if (data && data.email.toLowerCase() === p.data.email) {
    const link = `${SITE.url}/application/status?token=${makeStatusToken(data.id)}`;
    const lines = [`Hello ${data.full_name},`, "Use this secure link to see the status of your application. It expires in 30 minutes and works from this email only.", link, "If you did not ask for this, you can ignore this email."];
    await sendMail({ to: data.email, subject: "Your application status link", text: lines.join("\n\n"), html: htmlFromLines("Your application status link", lines), template: "status_link", entityType: "application", entityId: data.id });
  }
  return GENERIC;
}
