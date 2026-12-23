"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateEnquiry } from "@/app/actions/enquiries";
import { btnCls, fieldCls } from "./ui";

export function EnquiryActions({ id, status, notes }: { id: string; status: string; notes: string }) {
  const [s, setS] = useState(status);
  const [n, setN] = useState(notes);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await updateEnquiry(id, s, n); setMsg({ ok: r.ok, text: r.message }); if (r.ok) router.refresh(); }); }}>
      <label htmlFor="e-status" className="block text-sm font-semibold">Status</label>
      <select id="e-status" value={s} onChange={(e) => setS(e.target.value)} className={fieldCls}>
        <option value="new">New</option><option value="in_progress">In progress</option><option value="responded">Responded</option><option value="closed">Closed</option>
      </select>
      <label htmlFor="e-notes" className="block text-sm font-semibold">Internal notes</label>
      <textarea id="e-notes" value={n} onChange={(e) => setN(e.target.value)} rows={4} maxLength={4000} className={fieldCls} />
      <button type="submit" disabled={pending} className={btnCls}>Save</button>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm font-medium ${msg.ok ? "text-success" : "text-danger"}`}>{msg.text}</p>}
    </form>
  );
}
