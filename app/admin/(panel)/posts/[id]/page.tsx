import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { bodyToText } from "@/lib/posts";
import { PostForm, PostStatus } from "@/components/admin/post-form";
import { Chip, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Edit article" };

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("content:manage");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: p } = await supabaseAdmin()!.from("cms_posts").select("*").eq("id", id).maybeSingle();
  if (!p) notFound();
  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/posts" className="inline-block text-sm font-semibold text-primary hover:underline">← All articles</Link>
      <PageHeader title={p.title} text={`/insights/${p.slug}`} action={<Chip tone={p.status === "published" ? "good" : "neutral"}>{p.status}</Chip>} />
      <section className="rounded-md border border-line bg-surface p-5"><PostStatus id={p.id} status={p.status} /></section>
      <PostForm id={p.id} d={{ ...p, body: bodyToText((p.body as { blocks?: never[] })?.blocks) }} />
    </div>
  );
}
