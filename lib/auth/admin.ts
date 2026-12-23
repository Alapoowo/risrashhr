import "server-only";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can, type Permission, type Role } from "@/lib/permissions";

export type AdminUser = { id: string; email: string; name: string; role: Role };

/** The signed-in, active admin or null. Identity comes from Supabase Auth; the role from admin_profiles. */
export async function currentAdmin(): Promise<AdminUser | null> {
  const sb = await supabaseServer();
  const db = supabaseAdmin();
  if (!sb || !db) return null;
  const { data } = await sb.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const { data: p } = await db.from("admin_profiles").select("full_name,role,is_active").eq("user_id", user.id).maybeSingle();
  if (!p || !p.is_active) return null;
  return { id: user.id, email: user.email ?? "", name: p.full_name, role: p.role as Role };
}

/** Use at the top of every admin page and server action. Redirects to login when not allowed. */
export async function requireAdmin(permission?: Permission): Promise<AdminUser> {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  if (permission && !can(admin.role, permission)) redirect("/admin?denied=1");
  return admin;
}

export async function audit(actorId: string, action: string, entityType: string, entityId: string | null, metadata: Record<string, unknown> = {}) {
  // metadata must never contain applicant personal data or CV contents
  await supabaseAdmin()?.from("audit_logs").insert({ actor_id: actorId, action, entity_type: entityType, entity_id: entityId, metadata });
}
