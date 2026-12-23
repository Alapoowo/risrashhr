import type { Metadata } from "next";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { APPLICATION_STATUSES, can, STATUS_LABEL } from "@/lib/permissions";
import { safeTerm } from "@/lib/search";
import { btnGhost, Chip, Empty, fieldCls, fmtDateTime, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Applications" };
const PAGE = 25;
type SP = { q?: string; status?: string; job?: string; page?: string };
const TONE: Record<string, "good" | "warn" | "neutral" | "bad"> = { received: "neutral", under_review: "warn", shortlisted: "good", interview: "good", assessment: "good", offer: "good", hired: "good", not_selected: "bad", withdrawn: "bad" };

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const admin = await requireAdmin("applications:view");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const db = supabaseAdmin();
  const jobs = (await db?.from("jobs").select("id,title").order("title"))?.data ?? [];

  let q = db?.from("applications").select("id,reference_code,full_name,email,status,submitted_at,jobs(title)", { count: "exact" }).order("submitted_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  if (q && sp.status && (APPLICATION_STATUSES as readonly string[]).includes(sp.status)) q = q.eq("status", sp.status);
  if (q && sp.job && /^[0-9a-f-]{36}$/i.test(sp.job)) q = q.eq("job_id", sp.job);
  const term = safeTerm(sp.q ?? "");
  if (q && term) q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,reference_code.ilike.%${term}%`);
  const res = q ? await q : null;
  const rows = (res?.data ?? []) as unknown as { id: string; reference_code: string; full_name: string; email: string; status: string; submitted_at: string; jobs: { title: string } | null }[];
  const total = res?.count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const qs = (over: Partial<SP>) => { const p = new URLSearchParams(); const m = { ...sp, ...over }; for (const [k, v] of Object.entries(m)) if (v) p.set(k, String(v)); const s = p.toString(); return s ? `?${s}` : ""; };

  return (
    <>
      <PageHeader title="Applications" text={`${total} ${total === 1 ? "application" : "applications"}`}
        action={can(admin.role, "applications:export") ? <a href={`/admin/export/applications${qs({ page: undefined })}`} className={btnGhost}><Download className="size-4" aria-hidden />Export CSV</a> : undefined} />
      <form method="get" className="mb-4 grid gap-3 rounded-md border border-line bg-surface p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]" role="search">
        <label className="sr-only" htmlFor="q">Search</label><input id="q" name="q" defaultValue={sp.q} placeholder="Name, email or reference" className={fieldCls} />
        <label className="sr-only" htmlFor="status">Status</label><select id="status" name="status" defaultValue={sp.status ?? ""} className={fieldCls}><option value="">All statuses</option>{APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
        <label className="sr-only" htmlFor="job">Job</label><select id="job" name="job" defaultValue={sp.job ?? ""} className={fieldCls}><option value="">All jobs</option>{jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select>
        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"><Search className="size-4" aria-hidden />Filter</button>
      </form>
      {rows.length === 0 ? <Empty>No applications match.</Empty> : (
        <div className="overflow-x-auto rounded-md border border-line bg-surface">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-ink-muted"><tr><th className="px-4 py-3">Applicant</th><th className="px-4 py-3">Job</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Submitted</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((a) => (
                <tr key={a.id} className="hover:bg-canvas">
                  <td className="px-4 py-3"><Link href={`/admin/applications/${a.id}`} className="font-semibold text-primary hover:underline">{a.full_name}</Link><div className="text-xs text-ink-muted">{a.email} · <span className="font-mono">{a.reference_code}</span></div></td>
                  <td className="px-4 py-3">{a.jobs?.title}</td>
                  <td className="px-4 py-3"><Chip tone={TONE[a.status]}>{STATUS_LABEL[a.status] ?? a.status}</Chip></td>
                  <td className="px-4 py-3 text-ink-muted">{fmtDateTime(a.submitted_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={`/admin/applications${qs({ page: String(page - 1) })}`} className={btnGhost}>Previous</Link> : <span />}
          <span className="text-ink-muted">Page {page} of {pages}</span>
          {page < pages ? <Link href={`/admin/applications${qs({ page: String(page + 1) })}`} className={btnGhost}>Next</Link> : <span />}
        </nav>
      )}
    </>
  );
}
