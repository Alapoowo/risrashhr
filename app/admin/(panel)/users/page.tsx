import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { CreateUserForm, StaffTable, type StaffRow } from "@/components/admin/user-manager";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const admin = await requireAdmin("users:manage");
  const { data } = (await supabaseAdmin()?.from("admin_profiles").select("user_id,full_name,role,is_active").order("created_at")) ?? { data: [] };
  return (
    <div className="max-w-5xl space-y-6">
      <PageHeader title="Users" text="Staff accounts and roles. Public sign-up does not exist; only a Super Admin can add staff." />
      <CreateUserForm />
      <StaffTable rows={(data ?? []) as StaffRow[]} selfId={admin.id} />
    </div>
  );
}
