import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { btnGhost, Chip, Empty, fieldCls, fmtDateTime, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Enquiries" };
const PAGE = 25;
const TYPE_LABEL: Record<string, string> = { general: "General", service: "Service", employer_request: "Employer request", training: "Training" };
const STATUS_TONE: Record<string, "good" | "warn" | "neutral"> = { new: "warn", in_progress: "neutral", responded: "good", closed: "neutral" };

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ type?: string; status?: string; page?: string }> }) {
  await requireAdmin("enquiries:view");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  let q = supabaseAdmin()?.from("enquiries").select("id,enquiry_type,name,organisation_name,message,status,created_at", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  if (q && sp.type && sp.type in TYPE_LABEL) q = q.eq("enquiry_type", sp.type);
  if (q && sp.status && ["new", "in_progress", "responded", "closed"].includes(sp.status)) q = q.eq("status", sp.status);
  const res = q ? await q : null;
  const rows = res?.data ?? [];
  const pages = Math.max(1, Math.ceil((res?.count ?? 0) / PAGE));
  const qs = (n: number) => { const p = new URLSearchParams(); if (sp.type) p.set("type", sp.type); if (sp.status) p.set("status", sp.status); p.set("page", String(n)); return `?${p}`; };
  return (
    <>
      <PageHeader title="Enquiries" text="Contact, service, training and employer requests." />
      <form method="get" className="mb-4 flex flex-wrap gap-3 rounded-md border border-line bg-surface p-3" role="search">
        <label className="sr-only" htmlFor="type">Type</label><select id="type" name="type" defaultValue={sp.type ?? ""} className={`${fieldCls} sm:w-48`}><option value="">All types</option>{Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <label className="sr-only" htmlFor="status">Status</label><select id="status" name="status" defaultValue={sp.status ?? ""} className={`${fieldCls} sm:w-48`}><option value="">All statuses</option><option value="new">New</option><option value="in_progress">In progress</option><option value="responded">Responded</option><option value="closed">Closed</option></select>
        <button type="submit" className="rounded bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover">Filter</button>
      </form>
      {rows.length === 0 ? <Empty>No enquiries match.</Empty> : (
        <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
          {rows.map((e) => (
            <li key={e.id}><Link href={`/admin/enquiries/${e.id}`} className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-canvas">
              <div className="min-w-0 flex-1"><p className="font-semibold">{e.name}{e.organisation_name ? ` · ${e.organisation_name}` : ""}</p><p className="truncate text-sm text-ink-muted">{e.message}</p></div>
              <Chip>{TYPE_LABEL[e.enquiry_type]}</Chip><Chip tone={STATUS_TONE[e.status]}>{e.status.replace("_", " ")}</Chip><span className="text-xs text-ink-muted">{fmtDateTime(e.created_at)}</span>
            </Link></li>
          ))}
        </ul>
      )}
      {pages > 1 && <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm">{page > 1 ? <Link href={qs(page - 1)} className={btnGhost}>Previous</Link> : <span />}<span className="text-ink-muted">Page {page} of {pages}</span>{page < pages ? <Link href={qs(page + 1)} className={btnGhost}>Next</Link> : <span />}</nav>}
    </>
  );
}
