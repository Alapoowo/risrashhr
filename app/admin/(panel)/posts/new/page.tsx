import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { PostForm } from "@/components/admin/post-form";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New article" };

export default async function NewPost() {
  await requireAdmin("content:manage");
  return <div className="max-w-3xl"><Link href="/admin/posts" className="mb-3 inline-block text-sm font-semibold text-primary hover:underline">← All articles</Link><PageHeader title="New article" text="Saved as a draft until you publish it." /><PostForm id={null} /></div>;
}
