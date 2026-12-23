"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { parseBody } from "@/lib/posts";
import { slugify } from "@/lib/validation/job";

export type PostState = { message: string; ok?: boolean; errors?: Record<string, string> };
const schema = z.object({
  title: z.string().trim().min(3, "Enter a title").max(160),
  slug: z.string().trim().max(80).optional().transform((v) => v || undefined),
  excerpt: z.string().trim().max(300).optional().transform((v) => v || null),
  body: z.string().trim().min(30, "Write the article (at least 30 characters)").max(60000),
  seo_title: z.string().trim().max(70).optional().transform((v) => v || null),
  seo_description: z.string().trim().max(170).optional().transform((v) => v || null),
});

const refresh = () => { updateTag("posts"); revalidatePath("/insights"); };

export async function savePost(id: string | null, _p: PostState, form: FormData): Promise<PostState> {
  const admin = await requireAdmin("content:manage");
  const p = schema.safeParse(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")));
  if (!p.success) { const errors: Record<string, string> = {}; for (const i of p.error.issues) errors[String(i.path[0])] ??= i.message; return { message: "Please fix the highlighted fields.", errors }; }
  const db = supabaseAdmin();
  if (!db) return { message: "Database not connected." };
  const slug = slugify(p.data.slug ?? p.data.title);
  if (!slug) return { message: "Please fix the highlighted fields.", errors: { slug: "Slug needs letters or numbers" } };
  const row = { title: p.data.title, slug, excerpt: p.data.excerpt, body: { blocks: parseBody(p.data.body) }, seo_title: p.data.seo_title, seo_description: p.data.seo_description };
  const dupe = (c?: string) => c === "23505" ? { message: "Another article already uses that slug.", errors: { slug: "Already in use" } } : { message: "Could not save." };
  if (id) {
    if (!z.string().uuid().safeParse(id).success) return { message: "Invalid request." };
    const { error } = await db.from("cms_posts").update(row).eq("id", id);
    if (error) return dupe(error.code);
    await audit(admin.id, "post.update", "post", id);
    refresh();
    return { ok: true, message: "Saved." };
  }
  const { data, error } = await db.from("cms_posts").insert({ ...row, author_id: admin.id, status: "draft" }).select("id").single();
  if (error || !data) return dupe(error?.code);
  await audit(admin.id, "post.create", "post", data.id);
  redirect(`/admin/posts/${data.id}`);
}

export async function setPostStatus(id: string, status: "draft" | "published" | "archived"): Promise<{ ok: boolean; message: string }> {
  const admin = await requireAdmin("content:manage");
  if (!z.string().uuid().safeParse(id).success || !["draft", "published", "archived"].includes(status)) return { ok: false, message: "Invalid request." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { data: cur } = await db.from("cms_posts").select("published_at").eq("id", id).maybeSingle();
  const { error } = await db.from("cms_posts").update({ status, ...(status === "published" && !cur?.published_at ? { published_at: new Date().toISOString() } : {}) }).eq("id", id);
  if (error) return { ok: false, message: "Could not change the status." };
  await audit(admin.id, `post.${status}`, "post", id);
  refresh();
  return { ok: true, message: `Article is now ${status}.` };
}
