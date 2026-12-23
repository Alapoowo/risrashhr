import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { MediaManager, type MediaItem } from "@/components/admin/media-manager";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage() {
  await requireAdmin("content:manage");
  const db = supabaseAdmin();
  const items: MediaItem[] = [];
  if (db) {
    const years = (await db.storage.from("site-media").list("", { limit: 50 })).data?.filter((e) => /^\d{4}$/.test(e.name)) ?? [];
    for (const y of years) {
      const files = (await db.storage.from("site-media").list(y.name, { limit: 200, sortBy: { column: "created_at", order: "desc" } })).data ?? [];
      for (const f of files) if (/\.(jpg|png|webp)$/.test(f.name)) { const path = `${y.name}/${f.name}`; items.push({ path, url: db.storage.from("site-media").getPublicUrl(path).data.publicUrl }); }
    }
  }
  return <div className="max-w-5xl space-y-6"><PageHeader title="Media" text="Approved images for the public site." /><MediaManager items={items} /></div>;
}
