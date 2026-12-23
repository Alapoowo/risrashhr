"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type SaveResult = { ok: boolean; message: string; errors?: Record<string, string> };
const lines = z.string().optional().transform((v) => (v ?? "").split(/\r?\n/).map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean).slice(0, 20));
const flat = (i: z.ZodIssue[]) => { const e: Record<string, string> = {}; for (const x of i) e[String(x.path[0])] ??= x.message; return e; };
const entries = (f: FormData) => Object.fromEntries([...f.entries()].filter(([, v]) => typeof v === "string"));

const serviceSchema = z.object({
  title: z.string().trim().min(3, "Enter a title").max(120),
  short_description: z.string().trim().min(10, "Add a short description").max(400),
  points: lines,
  icon_key: z.enum(["UserSearch", "TrendingUp", "GraduationCap", "ClipboardList", "Laptop", "Handshake", "Lightbulb", "Compass"]),
  sort_order: z.coerce.number().int().min(0).max(999),
  is_published: z.string().optional().transform((v) => v === "on"),
  seo_title: z.string().trim().max(70).optional().transform((v) => v || null),
  seo_description: z.string().trim().max(170).optional().transform((v) => v || null),
});

export async function saveService(id: string, _p: SaveResult, form: FormData): Promise<SaveResult> {
  const admin = await requireAdmin("content:manage");
  if (!z.string().uuid().safeParse(id).success) return { ok: false, message: "Invalid request." };
  const p = serviceSchema.safeParse(entries(form));
  if (!p.success) return { ok: false, message: "Please fix the highlighted fields.", errors: flat(p.error.issues) };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { points, ...rest } = p.data;
  const { error } = await db.from("services").update({ ...rest, body: { points } }).eq("id", id);
  if (error) return { ok: false, message: "Could not save." };
  await audit(admin.id, "service.update", "service", id);
  updateTag("services");
  revalidatePath("/services");
  return { ok: true, message: "Saved. The public site is updated." };
}

const settingsSchema = z.object({
  company_name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(160),
  rc_number: z.string().trim().max(30),
  phone: z.string().trim().regex(/^\+?[\d\s\-()]{7,24}$/, "Enter a valid phone number"),
  alternate_phone: z.string().trim().max(24).optional().transform((v) => v || null),
  whatsapp_number: z.string().trim().regex(/^\+?[\d\s\-()]{7,24}$/, "Enter a valid number").optional().or(z.literal("").transform(() => undefined)).transform((v) => v ?? null),
  email: z.string().trim().email("Enter a valid email").max(254),
  address: z.string().trim().min(5).max(300),
});

export async function saveSettings(_p: SaveResult, form: FormData): Promise<SaveResult> {
  const admin = await requireAdmin("settings:manage");
  const p = settingsSchema.safeParse(entries(form));
  if (!p.success) return { ok: false, message: "Please fix the highlighted fields.", errors: flat(p.error.issues) };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { error } = await db.from("site_settings").upsert({ id: 1, ...p.data, updated_by: admin.id, updated_at: new Date().toISOString() });
  if (error) return { ok: false, message: "Could not save." };
  await audit(admin.id, "settings.update", "site_settings", null);
  updateTag("settings");
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved. Contact details are updated across the site." };
}
