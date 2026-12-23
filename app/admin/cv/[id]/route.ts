import { NextResponse } from "next/server";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

// Opens an applicant's CV. The permission is checked and the access is audited BEFORE a 60-second signed link is issued.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin("applications:cv");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });
  const db = supabaseAdmin();
  const { data } = (await db?.from("applications").select("cv_storage_path").eq("id", id).maybeSingle()) ?? { data: null };
  if (!db || !data) return new NextResponse("Not found", { status: 404 });
  const { data: signed, error } = await db.storage.from("application-cvs").createSignedUrl(data.cv_storage_path, 60);
  if (error || !signed) return new NextResponse("CV unavailable", { status: 502 });
  await audit(admin.id, "application.cv_view", "application", id);
  return NextResponse.redirect(signed.signedUrl, { status: 302, headers: { "Cache-Control": "no-store" } });
}
