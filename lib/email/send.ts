import "server-only";
import { createHash } from "node:crypto";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabase/admin";

type Mail = { to: string; subject: string; text: string; html: string; template: string; entityType: string; entityId: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const htmlFromLines = (title: string, lines: string[]) =>
  `<div style="font-family:Arial,sans-serif;color:#172b45;max-width:560px"><h2 style="color:#1455a0;margin:0 0 12px">${esc(title)}</h2>${lines.map((l) => `<p style="margin:0 0 10px;line-height:1.5">${esc(l)}</p>`).join("")}<hr style="border:none;border-top:1px solid #d5dfeb;margin:20px 0"><p style="color:#68788d;font-size:12px">Risrash HR Investment Ltd</p></div>`;

/** Sends one email and records the outcome. Never throws: a mail failure must not lose a saved submission. */
export async function sendMail(m: Mail): Promise<boolean> {
  const db = supabaseAdmin();
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  let status: "sent" | "failed" = "failed";
  let reason: string | null = null;
  let messageId: string | null = null;
  try {
    if (!key || !from) throw new Error("Email not configured");
    const { data, error } = await new Resend(key).emails.send({ from, to: m.to, subject: m.subject, text: m.text, html: m.html });
    if (error) throw new Error(error.message);
    status = "sent";
    messageId = data?.id ?? null;
  } catch (e) {
    reason = e instanceof Error ? e.message.slice(0, 200) : "unknown";
  }
  await db?.from("email_events").insert({
    related_entity_type: m.entityType,
    related_entity_id: m.entityId,
    recipient_hash: createHash("sha256").update(m.to.toLowerCase()).digest("hex").slice(0, 16),
    template_key: m.template,
    provider_message_id: messageId,
    status,
    failure_reason: reason,
  });
  return status === "sent";
}
