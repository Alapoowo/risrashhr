"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServer } from "@/lib/supabase/server";

export type UserResult = { ok: boolean; message: string; tempPassword?: string };
const ROLES = ["super_admin", "recruitment_admin", "content_admin", "enquiry_admin", "reviewer"] as const;
const uuid = z.string().uuid();

// 16 random characters with upper, lower and digit guaranteed. Shown once to the Super Admin, who passes it on securely.
const tempPassword = () => `${randomBytes(9).toString("base64url")}Aa1`;

async function lastSuperAdmin(db: NonNullable<ReturnType<typeof supabaseAdmin>>, excludeId: string) {
  const { count } = await db.from("admin_profiles").select("user_id", { count: "exact", head: true }).eq("role", "super_admin").eq("is_active", true).neq("user_id", excludeId);
  return (count ?? 0) === 0;
}

export async function createAdminUser(_p: UserResult, form: FormData): Promise<UserResult> {
  const admin = await requireAdmin("users:manage");
  const p = z.object({ email: z.string().trim().toLowerCase().email().max(254), full_name: z.string().trim().min(2).max(120), role: z.enum(ROLES) })
    .safeParse({ email: form.get("email"), full_name: form.get("full_name"), role: form.get("role") });
  if (!p.success) return { ok: false, message: "Enter a valid name, email and role." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const password = tempPassword();
  const { data, error } = await db.auth.admin.createUser({ email: p.data.email, password, email_confirm: true });
  if (error || !data.user) return { ok: false, message: error?.message.includes("already") ? "That email already has an account." : "Could not create the account." };
  const { error: pe } = await db.from("admin_profiles").insert({ user_id: data.user.id, full_name: p.data.full_name, role: p.data.role });
  if (pe) { await db.auth.admin.deleteUser(data.user.id); return { ok: false, message: "Could not create the staff profile." }; }
  await audit(admin.id, "user.create", "admin_profile", data.user.id, { role: p.data.role });
  revalidatePath("/admin/users");
  return { ok: true, message: `Account created for ${p.data.email}. Share this temporary password securely; they should change it after signing in.`, tempPassword: password };
}

export async function setUserRole(userId: string, role: string): Promise<UserResult> {
  const admin = await requireAdmin("users:manage");
  if (!uuid.safeParse(userId).success || !(ROLES as readonly string[]).includes(role)) return { ok: false, message: "Invalid request." };
  if (userId === admin.id) return { ok: false, message: "You cannot change your own role." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { data: cur } = await db.from("admin_profiles").select("role").eq("user_id", userId).maybeSingle();
  if (cur?.role === "super_admin" && role !== "super_admin" && await lastSuperAdmin(db, userId)) return { ok: false, message: "There must be at least one active Super Admin." };
  const { error } = await db.from("admin_profiles").update({ role }).eq("user_id", userId);
  if (error) return { ok: false, message: "Could not change the role." };
  await audit(admin.id, "user.role", "admin_profile", userId, { from: cur?.role, to: role });
  revalidatePath("/admin/users");
  return { ok: true, message: "Role updated." };
}

export async function setUserActive(userId: string, active: boolean): Promise<UserResult> {
  const admin = await requireAdmin("users:manage");
  if (!uuid.safeParse(userId).success) return { ok: false, message: "Invalid request." };
  if (userId === admin.id) return { ok: false, message: "You cannot deactivate yourself." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const { data: cur } = await db.from("admin_profiles").select("role").eq("user_id", userId).maybeSingle();
  if (!active && cur?.role === "super_admin" && await lastSuperAdmin(db, userId)) return { ok: false, message: "There must be at least one active Super Admin." };
  const { error } = await db.from("admin_profiles").update({ is_active: active }).eq("user_id", userId);
  if (error) return { ok: false, message: "Could not update the account." };
  if (!active) await db.auth.admin.signOut(userId, "global").catch(() => undefined); // end their sessions now
  await audit(admin.id, active ? "user.activate" : "user.deactivate", "admin_profile", userId);
  revalidatePath("/admin/users");
  return { ok: true, message: active ? "Account activated." : "Account deactivated and signed out." };
}

export async function resetUserPassword(userId: string): Promise<UserResult> {
  const admin = await requireAdmin("users:manage");
  if (!uuid.safeParse(userId).success) return { ok: false, message: "Invalid request." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, message: "Database not connected." };
  const password = tempPassword();
  const { error } = await db.auth.admin.updateUserById(userId, { password });
  if (error) return { ok: false, message: "Could not reset the password." };
  await audit(admin.id, "user.password_reset", "admin_profile", userId);
  return { ok: true, message: "Password reset. Share this temporary password securely.", tempPassword: password };
}

export async function changeOwnPassword(_p: UserResult, form: FormData): Promise<UserResult> {
  await requireAdmin();
  const pw = String(form.get("password") ?? "");
  if (pw.length < 12 || !/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return { ok: false, message: "Use at least 12 characters with upper case, lower case and a number." };
  if (pw !== String(form.get("confirm") ?? "")) return { ok: false, message: "The passwords do not match." };
  const sb = await supabaseServer();
  const { error } = (await sb?.auth.updateUser({ password: pw })) ?? { error: new Error("unavailable") };
  return error ? { ok: false, message: "Could not change the password. Sign in again and retry." } : { ok: true, message: "Password changed." };
}
