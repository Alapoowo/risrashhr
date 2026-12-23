"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePost, setPostStatus, type PostState } from "@/app/actions/posts";
import { btnCls, btnGhost, fieldCls } from "./ui";

export type PostDefaults = { title?: string; slug?: string; excerpt?: string | null; body?: string; seo_title?: string | null; seo_description?: string | null };

function F({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label htmlFor={id} className="block text-sm font-semibold">{label}</label>{children}{hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}{error && <p role="alert" className="text-xs font-medium text-danger">{error}</p>}</div>;
}

export function PostForm({ id, d = {} }: { id: string | null; d?: PostDefaults }) {
  const [s, action, pending] = useActionState(savePost.bind(null, id), { message: "" } as PostState);
  const e = s.errors ?? {};
  return (
    <form action={action} className="space-y-4 rounded-md border border-line bg-surface p-5" noValidate>
      {s.message && <p role={s.ok ? "status" : "alert"} className={`rounded border px-4 py-3 text-sm font-medium ${s.ok ? "border-success/40 bg-success-tint text-success" : "border-danger/40 bg-danger-tint text-danger"}`}>{s.message}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <F id="title" label="Title" error={e.title}><input id="title" name="title" defaultValue={d.title} className={fieldCls} /></F>
        <F id="slug" label="Web address slug" error={e.slug} hint="Blank = from title"><input id="slug" name="slug" defaultValue={d.slug} className={`${fieldCls} font-mono`} /></F>
      </div>
      <F id="excerpt" label="Excerpt" error={e.excerpt} hint="Shown on the article list"><textarea id="excerpt" name="excerpt" defaultValue={d.excerpt ?? ""} rows={2} maxLength={300} className={fieldCls} /></F>
      <F id="body" label="Article" error={e.body} hint="Plain text. A blank line starts a new paragraph. Start a line with ## for a heading."><textarea id="body" name="body" defaultValue={d.body} rows={16} className={fieldCls} /></F>
      <div className="grid gap-4 sm:grid-cols-2">
        <F id="seo_title" label="SEO title (optional)"><input id="seo_title" name="seo_title" defaultValue={d.seo_title ?? ""} maxLength={70} className={fieldCls} /></F>
        <F id="seo_description" label="SEO description (optional)"><input id="seo_description" name="seo_description" defaultValue={d.seo_description ?? ""} maxLength={170} className={fieldCls} /></F>
      </div>
      <button type="submit" disabled={pending} className={btnCls}>{id ? "Save changes" : "Create draft"}</button>
    </form>
  );
}

export function PostStatus({ id, status }: { id: string; status: string }) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  const go = (n: "draft" | "published" | "archived") => start(async () => { const r = await setPostStatus(id, n); setMsg(r.message); if (r.ok) router.refresh(); });
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {status !== "published" && <button type="button" disabled={pending} onClick={() => go("published")} className={btnCls}>Publish</button>}
        {status === "published" && <button type="button" disabled={pending} onClick={() => go("draft")} className={btnGhost}>Unpublish</button>}
        {status !== "archived" && <button type="button" disabled={pending} onClick={() => confirm("Archive this article?") && go("archived")} className={btnGhost}>Archive</button>}
      </div>
      {msg && <p role="status" className="text-sm font-medium">{msg}</p>}
    </div>
  );
}
