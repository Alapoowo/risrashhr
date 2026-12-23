"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type MediaResult = { ok: boolean; message: string };
const MAX = 4 * 1024 * 1024;

function imageKind(b: Uint8Array): { ext: string; mime: string } | null {
  const is = (...v: number[]) => v.every((x, i) => b[i] === x);
  if (is(0xff, 0xd8, 0xff)) return { ext: "jpg", mime: "image/jpeg" };
  if (is(0x89, 0x50, 0x4e, 0x47)) return { ext: "png", mime: "image/png" };
  if (is(0x52, 0x49, 0x46, 0x46) && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { ext: "webp", mime: "image/webp" };
  return null;
}

export async function uploadMedia(_p: MediaResult, form: FormData): Promise<MediaResult> {
  const admin = await requireAdmin("content:manage");
  const f = form.get("file");
  if (!(f instanceof File) || f.size === 0) return { ok: false, message: "Choose an image." };
  if (f.size > MAX) return { ok: false, message: "Images must be under 4 MB." };
  const bytes = new Uint8Array(await f.arrayBuffer());
  const kind = imageKind(bytes); // real signature, not the file name
  if (!kind) return { ok: false, message: "Only JPG, PNG or WebP images are allowed." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const name = `${new Date().getUTCFullYear()}/${randomBytes(10).toString("hex")}.${kind.ext}`;
  const { error } = await db.storage.from("site-media").upload(name, bytes, { contentType: kind.mime, upsert: false, cacheControl: "31536000" });
  if (error) return { ok: false, message: "Upload failed." };
  await audit(admin.id, "media.upload", "media", null, { path: name });
  revalidatePath("/admin/media");
  return { ok: true, message: "Uploaded." };
}

export async function deleteMedia(path: string): Promise<MediaResult> {
  const admin = await requireAdmin("content:manage");
  if (!/^\d{4}\/[0-9a-f]{20}\.(jpg|png|webp)$/.test(path)) return { ok: false, message: "Invalid file." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { error } = await db.storage.from("site-media").remove([path]);
  if (error) return { ok: false, message: "Could not delete." };
  await audit(admin.id, "media.delete", "media", null, { path });
  revalidatePath("/admin/media");
  return { ok: true, message: "Deleted." };
}
