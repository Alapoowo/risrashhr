"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { APPLICATION_STATUSES } from "@/lib/permissions";

export type ActionResult = { ok: boolean; message: string };
const uuid = z.string().uuid();

export async function updateApplicationStatus(id: string, status: string, note: string): Promise<ActionResult> {
  const admin = await requireAdmin("applications:status");
  if (!uuid.safeParse(id).success || !(APPLICATION_STATUSES as readonly string[]).includes(status)) return { ok: false, message: "Invalid request." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { data: app } = await db.from("applications").select("status").eq("id", id).maybeSingle();
  if (!app) return { ok: false, message: "Application not found." };
  if (app.status === status) return { ok: false, message: "That is already the current status." };
  const { error } = await db.from("applications").update({ status, withdrawn_at: status === "withdrawn" ? new Date().toISOString() : null }).eq("id", id);
  if (error) return { ok: false, message: "Could not update the status." };
  await db.from("application_status_history").insert({ application_id: id, old_status: app.status, new_status: status, changed_by: admin.id, change_note: note.trim().slice(0, 1000) || null });
  await audit(admin.id, "application.status", "application", id, { from: app.status, to: status });
  revalidatePath(`/admin/applications/${id}`);
  return { ok: true, message: "Status updated." };
}

export async function addApplicationNote(id: string, note: string): Promise<ActionResult> {
  const admin = await requireAdmin("applications:notes");
  const text = note.trim();
  if (!uuid.safeParse(id).success || text.length < 1 || text.length > 4000) return { ok: false, message: "Enter a note (up to 4000 characters)." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { error } = await db.from("application_notes").insert({ application_id: id, author_id: admin.id, note: text });
  if (error) return { ok: false, message: "Could not save the note." };
  await audit(admin.id, "application.note", "application", id);
  revalidatePath(`/admin/applications/${id}`);
  return { ok: true, message: "Note added." };
}
