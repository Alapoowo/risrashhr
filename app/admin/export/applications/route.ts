import { connection, NextResponse, type NextRequest } from "next/server";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { csvCell, safeTerm } from "@/lib/search";

// CSV of applications matching the same filters as the list. Permission-checked and audited (count only, no personal data).
export async function GET(req: NextRequest) {
  await connection(); // always run per request; never prerender or cache an export
  const admin = await requireAdmin("applications:export");
  const sp = req.nextUrl.searchParams;
  const db = supabaseAdmin();
  if (!db) return new NextResponse("Unavailable", { status: 503 });
  let q = db.from("applications").select("reference_code,full_name,email,phone,location,highest_qualification,status,submitted_at,jobs(title)").order("submitted_at", { ascending: false }).limit(5000);
  const status = sp.get("status"); if (status) q = q.eq("status", status);
  const job = sp.get("job"); if (job && /^[0-9a-f-]{36}$/i.test(job)) q = q.eq("job_id", job);
  const term = safeTerm(sp.get("q") ?? ""); if (term) q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,reference_code.ilike.%${term}%`);
  const { data } = await q;
  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  const head = ["Reference", "Name", "Email", "Phone", "Location", "Qualification", "Status", "Submitted", "Job"];
  const body = rows.map((r) => [r.reference_code, r.full_name, r.email, r.phone, r.location, r.highest_qualification, r.status, r.submitted_at, (r.jobs as { title: string } | null)?.title].map(csvCell).join(","));
  await audit(admin.id, "application.export", "application", null, { rows: rows.length });
  return new NextResponse([head.map(csvCell).join(","), ...body].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="applications-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
