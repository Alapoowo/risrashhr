"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setJobStatus } from "@/app/actions/jobs";
import { btnCls, btnGhost } from "./ui";

const LABEL: Record<string, string> = { published: "Publish", paused: "Pause", closed: "Close", archived: "Archive", draft: "Move to draft" };
const CONFIRM: Record<string, string> = { closed: "Close this job? It will stop accepting applications.", archived: "Archive this job?" };

export function JobStatusActions({ id, allowed }: { id: string; allowed: string[] }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const go = (next: string) => {
    if (CONFIRM[next] && !confirm(CONFIRM[next])) return;
    start(async () => { const r = await setJobStatus(id, next); setMsg({ ok: r.ok, text: r.message }); if (r.ok) router.refresh(); });
  };
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {allowed.map((s) => <button key={s} type="button" disabled={pending} onClick={() => go(s)} className={s === "published" ? btnCls : btnGhost}>{LABEL[s] ?? s}</button>)}
      </div>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm font-medium ${msg.ok ? "text-success" : "text-danger"}`}>{msg.text}</p>}
    </div>
  );
}
