"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteMedia, uploadMedia, type MediaResult } from "@/app/actions/media";
import { btnCls, btnGhost, fieldCls } from "./ui";

export type MediaItem = { path: string; url: string };

export function MediaManager({ items }: { items: MediaItem[] }) {
  const [s, action, pending] = useActionState(uploadMedia, { ok: false, message: "" } as MediaResult);
  const [note, setNote] = useState("");
  const [busy, start] = useTransition();
  const router = useRouter();
  return (
    <div className="space-y-6">
      <form action={action} className="space-y-3 rounded-md border border-line bg-surface p-5">
        <label htmlFor="file" className="block text-sm font-semibold">Upload an image</label>
        <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required className={fieldCls} />
        <p className="text-xs text-ink-muted">JPG, PNG or WebP, up to 4 MB. Use only photos the company owns or is licensed to use.</p>
        <button type="submit" disabled={pending} className={btnCls}>Upload</button>
        {s.message && <p role={s.ok ? "status" : "alert"} className={`text-sm font-medium ${s.ok ? "text-success" : "text-danger"}`}>{s.message}</p>}
      </form>
      {note && <p role="status" className="text-sm font-medium">{note}</p>}
      {items.length === 0 ? <p className="text-sm text-ink-muted">No images yet.</p> : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((m) => (
            <li key={m.path} className="space-y-2 rounded-md border border-line bg-surface p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt="" className="aspect-video w-full rounded object-cover" loading="lazy" />
              <div className="flex gap-2">
                <button type="button" className={btnGhost} onClick={async () => { await navigator.clipboard.writeText(m.url); setNote("Link copied."); }}>Copy link</button>
                <button type="button" disabled={busy} className={btnGhost} onClick={() => confirm("Delete this image? Pages using it will show a broken image.") && start(async () => { const r = await deleteMedia(m.path); setNote(r.message); if (r.ok) router.refresh(); })}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
