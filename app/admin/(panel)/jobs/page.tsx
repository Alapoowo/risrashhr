import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can } from "@/lib/permissions";
import { btnCls, Chip, Empty, fmtDateTime, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Jobs" };
const TONE: Record<string, "good" | "warn" | "neutral" | "bad"> = { published: "good", paused: "warn", draft: "neutral", closed: "bad", archived: "neutral" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const admin = await requireAdmin("jobs:view");
  const { status } = await searchParams;
  const db = supabaseAdmin();
  let q = db?.from("jobs").select("id,title,location,status,application_deadline,updated_at,applications(count)").order("updated_at", { ascending: false }).limit(200);
  if (q && status) q = q.eq("status", status);
  const { data } = (await q) ?? { data: [] };
  const rows = (data ?? []) as unknown as { id: string; title: string; location: string; status: string; application_deadline: string | null; updated_at: string; applications: { count: number }[] }[];
  return (
    <>
      <PageHeader title="Jobs" text="Create vacancies and control what the public can see." action={can(admin.role, "jobs:manage") ? <Link href="/admin/jobs/new" className={btnCls}><Plus className="size-4" aria-hidden />New job</Link> : undefined} />
      <nav aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2 text-sm">
        {[["", "All"], ["draft", "Draft"], ["published", "Published"], ["paused", "Paused"], ["closed", "Closed"], ["archived", "Archived"]].map(([v, l]) => (
          <Link key={v} href={v ? `/admin/jobs?status=${v}` : "/admin/jobs"} className={`rounded px-3 py-1.5 font-medium ${(status ?? "") === v ? "bg-primary text-on-primary" : "border border-line bg-surface hover:bg-tint"}`}>{l}</Link>
        ))}
      </nav>
      {rows.length === 0 ? <Empty>No jobs yet.</Empty> : (
        <div className="overflow-x-auto rounded-md border border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-ink-muted"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Applications</th><th className="px-4 py-3">Deadline</th><th className="px-4 py-3">Updated</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((j) => (
                <tr key={j.id} className="hover:bg-canvas">
                  <td className="px-4 py-3"><Link href={`/admin/jobs/${j.id}`} className="font-semibold text-primary hover:underline">{j.title}</Link><div className="text-xs text-ink-muted">{j.location}</div></td>
                  <td className="px-4 py-3"><Chip tone={TONE[j.status]}>{j.status}</Chip></td>
                  <td className="px-4 py-3 tabular-nums">{j.applications?.[0]?.count ?? 0}</td>
                  <td className="px-4 py-3 text-ink-muted">{j.application_deadline ? fmtDateTime(j.application_deadline) : "None"}</td>
                  <td className="px-4 py-3 text-ink-muted">{fmtDateTime(j.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
