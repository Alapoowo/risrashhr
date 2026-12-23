"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addApplicationNote, updateApplicationStatus } from "@/app/actions/applications";
import { APPLICATION_STATUSES, STATUS_LABEL } from "@/lib/permissions";
import { btnCls, fieldCls } from "./ui";

export function StatusForm({ id, current }: { id: string; current: string }) {
  const [status, setStatus] = useState(current);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await updateApplicationStatus(id, status, note); setMsg({ ok: r.ok, text: r.message }); if (r.ok) { setNote(""); router.refresh(); } }); }}>
      <label htmlFor="status" className="block text-sm font-semibold">Change status</label>
      <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className={fieldCls}>{APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
      <label htmlFor="change_note" className="block text-sm font-semibold">Internal note for this change (optional)</label>
      <textarea id="change_note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={1000} className={fieldCls} />
      <button type="submit" disabled={pending || status === current} className={btnCls}>Update status</button>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm font-medium ${msg.ok ? "text-success" : "text-danger"}`}>{msg.text}</p>}
    </form>
  );
}

export function NoteForm({ id }: { id: string }) {
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await addApplicationNote(id, note); setMsg({ ok: r.ok, text: r.message }); if (r.ok) { setNote(""); router.refresh(); } }); }}>
      <label htmlFor="note" className="block text-sm font-semibold">Add a private note</label>
      <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={4000} className={fieldCls} />
      <button type="submit" disabled={pending || !note.trim()} className={btnCls}>Add note</button>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm font-medium ${msg.ok ? "text-success" : "text-danger"}`}>{msg.text}</p>}
    </form>
  );
}
