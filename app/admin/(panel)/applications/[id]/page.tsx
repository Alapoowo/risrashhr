import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can, STATUS_LABEL } from "@/lib/permissions";
import { NoteForm, StatusForm } from "@/components/admin/application-actions";
import { btnGhost, Chip, fmtDateTime, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Application" };

const Row = ({ k, v }: { k: string; v?: string | null }) => v ? <div className="grid gap-1 py-2 sm:grid-cols-[10rem_1fr]"><dt className="text-sm text-ink-muted">{k}</dt><dd className="whitespace-pre-line text-sm">{v}</dd></div> : null;

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin("applications:view");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = supabaseAdmin()!;
  const [{ data: a }, { data: history }, { data: notes }] = await Promise.all([
    db.from("applications").select("*,jobs(title,slug)").eq("id", id).maybeSingle(),
    db.from("application_status_history").select("id,old_status,new_status,change_note,created_at,changed_by").eq("application_id", id).order("created_at", { ascending: false }),
    db.from("application_notes").select("id,note,author_id,created_at").eq("application_id", id).order("created_at", { ascending: false }),
  ]);
  if (!a) notFound();
  // Resolve staff names for the history and notes.
  const ids = [...new Set([...(history ?? []).map((h) => h.changed_by), ...(notes ?? []).map((n) => n.author_id)].filter(Boolean))] as string[];
  const names = new Map((ids.length ? (await db.from("admin_profiles").select("user_id,full_name").in("user_id", ids)).data ?? [] : []).map((p) => [p.user_id, p.full_name]));
  await audit(admin.id, "application.view", "application", id);

  return (
    <div className="max-w-5xl space-y-6">
      <Link href="/admin/applications" className="inline-block text-sm font-semibold text-primary hover:underline">← All applications</Link>
      <PageHeader title={a.full_name} text={`${(a.jobs as { title: string } | null)?.title ?? "Job"} · ${a.reference_code}`} action={<Chip tone="neutral">{STATUS_LABEL[a.status] ?? a.status}</Chip>} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-md border border-line bg-surface p-5">
            <h2 className="mb-2 font-display text-lg font-bold">Applicant</h2>
            <dl className="divide-y divide-line">
              <Row k="Email" v={a.email} /><Row k="Phone" v={a.phone} /><Row k="Location" v={a.location} /><Row k="Qualification" v={a.highest_qualification} />
              <Row k="Experience" v={a.experience_summary} /><Row k="Cover note" v={a.cover_note} /><Row k="Submitted" v={fmtDateTime(a.submitted_at)} />
              <Row k="Consent" v={`Version ${a.consent_version}, ${fmtDateTime(a.consented_at)}`} />
            </dl>
            {can(admin.role, "applications:cv") && <a href={`/admin/cv/${a.id}`} target="_blank" rel="noopener" className={`${btnGhost} mt-3`}><FileText className="size-4" aria-hidden />Open CV ({a.cv_mime_type?.split("/").pop()?.replace("vnd.openxmlformats-officedocument.wordprocessingml.document", "docx").replace("msword", "doc")}, {Math.round((a.cv_size_bytes ?? 0) / 1024)} KB)</a>}
          </section>
          <section className="rounded-md border border-line bg-surface p-5">
            <h2 className="mb-3 font-display text-lg font-bold">Status history</h2>
            <ol className="space-y-3">{(history ?? []).map((h) => (
              <li key={h.id} className="text-sm"><span className="font-semibold">{h.old_status ? `${STATUS_LABEL[h.old_status]} → ` : ""}{STATUS_LABEL[h.new_status] ?? h.new_status}</span> <span className="text-ink-muted">· {fmtDateTime(h.created_at)}{h.changed_by ? ` · ${names.get(h.changed_by) ?? "Staff"}` : " · Applicant"}</span>{h.change_note && <p className="mt-0.5 text-ink-muted">{h.change_note}</p>}</li>
            ))}</ol>
          </section>
        </div>
        <div className="space-y-6">
          {can(admin.role, "applications:status") && <section className="rounded-md border border-line bg-surface p-5"><StatusForm id={a.id} current={a.status} /></section>}
          {can(admin.role, "applications:notes") && (
            <section className="space-y-4 rounded-md border border-line bg-surface p-5">
              <NoteForm id={a.id} />
              <ul className="space-y-3 border-t border-line pt-4">{(notes ?? []).map((n) => <li key={n.id} className="text-sm"><p className="whitespace-pre-line">{n.note}</p><p className="mt-1 text-xs text-ink-muted">{names.get(n.author_id) ?? "Staff"} · {fmtDateTime(n.created_at)}</p></li>)}{(notes ?? []).length === 0 && <li className="text-sm text-ink-muted">No notes yet.</li>}</ul>
              <p className="text-xs text-ink-muted">Notes are private and never shown to applicants.</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
