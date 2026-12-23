import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { SettingsForm } from "@/components/admin/content-forms";
import { PageHeader } from "@/components/admin/ui";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin("settings:manage");
  const { data } = (await supabaseAdmin()?.from("site_settings").select("*").eq("id", 1).maybeSingle()) ?? { data: null };
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Site settings" text="Company contact details used across the public site." />
      <SettingsForm d={{ company_name: data?.company_name ?? SITE.name, tagline: data?.tagline ?? SITE.tagline, rc_number: data?.rc_number ?? SITE.rc, phone: data?.phone ?? SITE.phone, alternate_phone: data?.alternate_phone ?? "", whatsapp_number: data?.whatsapp_number ?? "", email: data?.email ?? SITE.email, address: data?.address ?? SITE.address }} />
    </div>
  );
}
