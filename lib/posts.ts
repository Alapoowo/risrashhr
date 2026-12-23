import { cacheLife, cacheTag } from "next/cache";
import { supabasePublic } from "@/lib/supabase/public";

export type Post = { slug: string; title: string; excerpt: string | null; blocks: Block[]; published_at: string | null; seo_title: string | null; seo_description: string | null; image: string | null };
export type Block = { type: "h2" | "p"; text: string };

// Article bodies are plain text (blank line = new paragraph, "## " = heading). Nothing is rendered as HTML, so there is nothing to sanitise.
export const parseBody = (text: string): Block[] =>
  text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => (p.startsWith("## ") ? { type: "h2" as const, text: p.slice(3).trim() } : { type: "p" as const, text: p }));
export const bodyToText = (blocks: Block[] | undefined) => (blocks ?? []).map((b) => (b.type === "h2" ? `## ${b.text}` : b.text)).join("\n\n");

const COLS = "slug,title,excerpt,body,published_at,seo_title,seo_description,featured_image_path";
type Row = { slug: string; title: string; excerpt: string | null; body: { blocks?: Block[] } | null; published_at: string | null; seo_title: string | null; seo_description: string | null; featured_image_path: string | null };
const toPost = (r: Row): Post => ({ slug: r.slug, title: r.title, excerpt: r.excerpt, blocks: Array.isArray(r.body?.blocks) ? r.body!.blocks! : [], published_at: r.published_at, seo_title: r.seo_title, seo_description: r.seo_description, image: r.featured_image_path });

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from("cms_posts").select(COLS).order("published_at", { ascending: false }).limit(50); // RLS: published only
  return ((data ?? []) as unknown as Row[]).map(toPost);
}

export async function getPost(slug: string): Promise<Post | null> {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}

export const fmt = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-NG", { day: "2-digit", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date(iso)) : "");
