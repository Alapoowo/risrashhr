import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { btnGhost, Empty, fmtDateTime, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Audit log" };
const PAGE = 50;

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdmin("audit:view");
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const db = supabaseAdmin();
  const res = await db?.from("audit_logs").select("id,actor_id,action,entity_type,entity_id,metadata,created_at", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  const rows = res?.data ?? [];
  const ids = [...new Set(rows.map((r) => r.actor_id).filter(Boolean))] as string[];
  const names = new Map((ids.length && db ? (await db.from("admin_profiles").select("user_id,full_name").in("user_id", ids)).data ?? [] : []).map((p) => [p.user_id, p.full_name]));
  const pages = Math.max(1, Math.ceil((res?.count ?? 0) / PAGE));
  return (
    <>
      <PageHeader title="Audit log" text="Sensitive actions by staff: sign-ins, status changes, CV access, exports and role changes." />
      {rows.length === 0 ? <Empty>No activity recorded yet.</Empty> : (
        <div className="overflow-x-auto rounded-md border border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-ink-muted"><tr><th className="px-4 py-3">When</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Item</th><th className="px-4 py-3">Details</th></tr></thead>
            <tbody className="divide-y divide-line">{rows.map((r) => (
              <tr key={r.id}><td className="whitespace-nowrap px-4 py-2.5 text-ink-muted">{fmtDateTime(r.created_at)}</td><td className="px-4 py-2.5">{r.actor_id ? names.get(r.actor_id) ?? "Staff" : "System"}</td><td className="px-4 py-2.5 font-mono text-xs">{r.action}</td><td className="px-4 py-2.5 text-ink-muted">{r.entity_type}</td><td className="px-4 py-2.5 font-mono text-xs text-ink-muted">{Object.keys(r.metadata ?? {}).length ? JSON.stringify(r.metadata) : ""}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {pages > 1 && <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm">{page > 1 ? <Link href={`?page=${page - 1}`} className={btnGhost}>Newer</Link> : <span />}<span className="text-ink-muted">Page {page} of {pages}</span>{page < pages ? <Link href={`?page=${page + 1}`} className={btnGhost}>Older</Link> : <span />}</nav>}
    </>
  );
}
