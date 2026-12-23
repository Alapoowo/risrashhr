import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { JobForm } from "@/components/admin/job-form";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New job" };

export default async function NewJobPage() {
  await requireAdmin("jobs:manage");
  const { data } = (await supabaseAdmin()?.from("job_categories").select("id,name").eq("is_active", true).order("sort_order")) ?? { data: [] };
  return (
    <div className="max-w-4xl">
      <Link href="/admin/jobs" className="mb-3 inline-block text-sm font-semibold text-primary hover:underline">← All jobs</Link>
      <PageHeader title="New job" text="It is saved as a draft. Publish it when it is ready." />
      <JobForm id={null} categories={data ?? []} />
    </div>
  );
}
