import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ServiceForm } from "@/components/admin/content-forms";
import { Empty, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesAdmin() {
  await requireAdmin("content:manage");
  const { data } = (await supabaseAdmin()?.from("services").select("id,title,short_description,body,icon_key,sort_order,is_published,seo_title,seo_description").order("sort_order")) ?? { data: [] };
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Services" text="Edit what the public Services pages say. Changes go live straight away. Keep wording faithful to the approved company profile." />
      {!data?.length ? <Empty>No services found. Run the database migrations.</Empty> : data.map((s) => (
        <details key={s.id} className="rounded-md border border-line bg-surface">
          <summary className="cursor-pointer px-5 py-3 font-semibold">{s.title}{!s.is_published && <span className="ml-2 text-xs font-normal text-ink-muted">(hidden)</span>}</summary>
          <div className="border-t border-line p-1"><ServiceForm s={{ ...s, points: Array.isArray((s.body as { points?: string[] })?.points) ? (s.body as { points: string[] }).points : [] }} /></div>
        </details>
      ))}
    </div>
  );
}
