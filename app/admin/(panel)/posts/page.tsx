import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { btnCls, Chip, Empty, fmtDateTime, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Insights" };

export default async function PostsAdmin() {
  await requireAdmin("content:manage");
  const { data } = (await supabaseAdmin()?.from("cms_posts").select("id,title,status,updated_at").order("updated_at", { ascending: false })) ?? { data: [] };
  return (
    <>
      <PageHeader title="Insights" text="Articles shown on the public Insights page." action={<Link href="/admin/posts/new" className={btnCls}><Plus className="size-4" aria-hidden />New article</Link>} />
      {!data?.length ? <Empty>No articles yet.</Empty> : (
        <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
          {data.map((p) => <li key={p.id}><Link href={`/admin/posts/${p.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-canvas"><span className="flex-1 font-semibold">{p.title}</span><Chip tone={p.status === "published" ? "good" : "neutral"}>{p.status}</Chip><span className="text-xs text-ink-muted">{fmtDateTime(p.updated_at)}</span></Link></li>)}
        </ul>
      )}
    </>
  );
}
