import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/admin";
import { ROLE_LABEL } from "@/lib/permissions";
import { PasswordForm } from "./password-form";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const admin = await requireAdmin();
  return (
    <div className="max-w-xl space-y-6">
      <PageHeader title="My account" text={`${admin.name} · ${admin.email} · ${ROLE_LABEL[admin.role]}`} />
      <PasswordForm />
    </div>
  );
}
