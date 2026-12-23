import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can } from "@/lib/permissions";
import { EnquiryActions } from "@/components/admin/enquiry-actions";
import { Chip, fmtDateTime, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Enquiry" };
const Row = ({ k, v }: { k: string; v?: string | number | null }) => v || v === 0 ? <div className="grid gap-1 py-2 sm:grid-cols-[10rem_1fr]"><dt className="text-sm text-ink-muted">{k}</dt><dd className="whitespace-pre-line break-words text-sm">{v}</dd></div> : null;

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin("enquiries:view");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: e } = (await supabaseAdmin()!.from("enquiries").select("*").eq("id", id).maybeSingle());
  if (!e) notFound();
  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/enquiries" className="inline-block text-sm font-semibold text-primary hover:underline">← All enquiries</Link>
      <PageHeader title={e.name} text={`${e.enquiry_type.replace("_", " ")} · ${fmtDateTime(e.created_at)}`} action={<Chip>{e.status.replace("_", " ")}</Chip>} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-md border border-line bg-surface p-5">
          <dl className="divide-y divide-line">
            <Row k="Organisation" v={e.organisation_name} /><Row k="Type of organisation" v={e.organisation_type} /><Row k="Email" v={e.email} /><Row k="Phone" v={e.phone} />
            <Row k="Service" v={e.service_requested} /><Row k="Roles required" v={e.roles_required} /><Row k="Staff needed" v={e.staff_count} /><Row k="Location" v={e.location} />
            <Row k="Message" v={e.message} />
          </dl>
          {e.email && <a href={`mailto:${e.email}`} className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Reply by email</a>}
        </section>
        {can(admin.role, "enquiries:manage") ? <section className="h-fit rounded-md border border-line bg-surface p-5"><EnquiryActions id={e.id} status={e.status} notes={e.internal_notes ?? ""} /></section> : <p className="text-sm text-ink-muted">Read-only access.</p>}
      </div>
    </div>
  );
}
