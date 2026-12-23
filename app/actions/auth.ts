"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hit } from "@/lib/security/ratelimit";
import { audit } from "@/lib/auth/admin";

export type LoginState = { message: string };
const schema = z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().min(1).max(200) });
const FAIL: LoginState = { message: "Those details did not work. Check your email and password and try again." };

export async function signIn(_prev: LoginState, form: FormData): Promise<LoginState> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (!hit(`login:${createHash("sha256").update(ip).digest("hex").slice(0, 16)}`, 8, 15 * 60_000)) return { message: "Too many attempts. Please wait a few minutes." };

  const p = schema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!p.success) return FAIL;
  const sb = await supabaseServer();
  const db = supabaseAdmin();
  if (!sb || !db) return { message: "Sign-in is not available right now." };

  const { data, error } = await sb.auth.signInWithPassword(p.data);
  if (error || !data.user) return FAIL;

  // Having a Supabase account is not enough: it must be an active admin profile.
  const { data: profile } = await db.from("admin_profiles").select("is_active").eq("user_id", data.user.id).maybeSingle();
  if (!profile?.is_active) { await sb.auth.signOut(); return FAIL; }

  await audit(data.user.id, "admin.sign_in", "admin_profile", data.user.id);
  redirect("/admin");
}

export async function signOut() {
  const sb = await supabaseServer();
  await sb?.auth.signOut();
  redirect("/admin/login");
}
