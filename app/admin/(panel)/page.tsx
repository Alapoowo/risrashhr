import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { can } from "@/lib/permissions";
import { Notice, PageHeader, Stat } from "@/components/admin/ui";

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const admin = await requireAdmin();
  const { denied } = await searchParams;
  const db = supabaseAdmin();
  const count = async (table: string, f: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    if (!db) return 0;
    const { count: c } = await f(db.from(table).select("id", { count: "exact", head: true }));
    return c ?? 0;
  };
  const [openJobs, newApps, review, employer, unread] = await Promise.all([
    can(admin.role, "jobs:view") ? count("jobs", (q) => q.eq("status", "published")) : null,
    can(admin.role, "applications:view") ? count("applications", (q) => q.eq("status", "received")) : null,
    can(admin.role, "applications:view") ? count("applications", (q) => q.eq("status", "under_review")) : null,
    can(admin.role, "enquiries:view") ? count("enquiries", (q) => q.eq("enquiry_type", "employer_request").eq("status", "new")) : null,
    can(admin.role, "enquiries:view") ? count("enquiries", (q) => q.eq("status", "new")) : null,
  ]);
  return (
    <>
      <PageHeader title={`Welcome, ${admin.name.split(" ")[0]}`} text="Here is what needs attention." />
      {denied && <Notice tone="bad">You do not have access to that area.</Notice>}
      {!db && <Notice tone="bad">The database is not connected. Set the Supabase environment variables.</Notice>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {openJobs !== null && <Stat label="Open jobs" value={openJobs} href="/admin/jobs" />}
        {newApps !== null && <Stat label="New applications" value={newApps} href="/admin/applications?status=received" />}
        {review !== null && <Stat label="Under review" value={review} href="/admin/applications?status=under_review" />}
        {employer !== null && <Stat label="Pending employer requests" value={employer} href="/admin/enquiries?type=employer_request&status=new" />}
        {unread !== null && <Stat label="Unread enquiries" value={unread} href="/admin/enquiries?status=new" />}
      </div>
    </>
  );
}
