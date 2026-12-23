"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

const input = z.object({ id: z.string().uuid(), status: z.enum(["new", "in_progress", "responded", "closed"]), internal_notes: z.string().trim().max(4000) });

export async function updateEnquiry(id: string, status: string, internal_notes: string): Promise<{ ok: boolean; message: string }> {
  const admin = await requireAdmin("enquiries:manage");
  const p = input.safeParse({ id, status, internal_notes });
  if (!p.success) return { ok: false, message: "Invalid request." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { error } = await db.from("enquiries").update({ status: p.data.status, internal_notes: p.data.internal_notes || null, assigned_to: admin.id }).eq("id", p.data.id);
  if (error) return { ok: false, message: "Could not save." };
  await audit(admin.id, "enquiry.update", "enquiry", p.data.id, { status: p.data.status });
  revalidatePath(`/admin/enquiries/${p.data.id}`);
  return { ok: true, message: "Saved." };
}
