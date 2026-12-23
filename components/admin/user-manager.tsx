"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createAdminUser, resetUserPassword, setUserActive, setUserRole, type UserResult } from "@/app/actions/users";
import { ROLE_LABEL, type Role } from "@/lib/permissions";
import { btnCls, btnGhost, Chip, fieldCls } from "./ui";

export type StaffRow = { user_id: string; full_name: string; role: Role; is_active: boolean };

function TempPassword({ r }: { r: UserResult }) {
  return (
    <div role="status" className="rounded border border-warning/40 bg-warning-tint p-3 text-sm">
      <p className="font-medium">{r.message}</p>
      {r.tempPassword && <p className="mt-2 font-mono text-base select-all">{r.tempPassword}</p>}
      {r.tempPassword && <p className="mt-1 text-xs">Shown once. It is not stored anywhere readable.</p>}
    </div>
  );
}

export function CreateUserForm() {
  const [state, action, pending] = useActionState(createAdminUser, { ok: false, message: "" } as UserResult);
  return (
    <form action={action} className="space-y-3 rounded-md border border-line bg-surface p-5">
      <h2 className="font-display text-lg font-bold">Add a staff member</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label htmlFor="full_name" className="mb-1 block text-sm font-semibold">Full name</label><input id="full_name" name="full_name" required className={fieldCls} /></div>
        <div><label htmlFor="email" className="mb-1 block text-sm font-semibold">Email</label><input id="email" name="email" type="email" required className={fieldCls} /></div>
        <div><label htmlFor="role" className="mb-1 block text-sm font-semibold">Role</label><select id="role" name="role" defaultValue="reviewer" className={fieldCls}>{Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      </div>
      <button type="submit" disabled={pending} className={btnCls}>Create account</button>
      {state.message && (state.ok ? <TempPassword r={state} /> : <p role="alert" className="text-sm font-medium text-danger">{state.message}</p>)}
    </form>
  );
}

export function StaffTable({ rows, selfId }: { rows: StaffRow[]; selfId: string }) {
  const [res, setRes] = useState<UserResult | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (f: () => Promise<UserResult>) => start(async () => { const r = await f(); setRes(r); if (r.ok) router.refresh(); });
  return (
    <div className="space-y-3">
      {res && (res.ok && res.tempPassword ? <TempPassword r={res} /> : <p role={res.ok ? "status" : "alert"} className={`text-sm font-medium ${res.ok ? "text-success" : "text-danger"}`}>{res.message}</p>)}
      <div className="overflow-x-auto rounded-md border border-line bg-surface">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-ink-muted"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((u) => {
              const self = u.user_id === selfId;
              return (
                <tr key={u.user_id}>
                  <td className="px-4 py-3 font-semibold">{u.full_name}{self && <span className="ml-2 text-xs font-normal text-ink-muted">(you)</span>}</td>
                  <td className="px-4 py-3"><label className="sr-only" htmlFor={`r-${u.user_id}`}>Role for {u.full_name}</label>
                    <select id={`r-${u.user_id}`} disabled={self || pending} defaultValue={u.role} onChange={(e) => run(() => setUserRole(u.user_id, e.target.value))} className={`${fieldCls} w-48`}>{Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></td>
                  <td className="px-4 py-3"><Chip tone={u.is_active ? "good" : "bad"}>{u.is_active ? "Active" : "Deactivated"}</Chip></td>
                  <td className="px-4 py-3"><div className="flex flex-wrap justify-end gap-2">
                    <button type="button" disabled={pending} onClick={() => confirm(`Reset the password for ${u.full_name}?`) && run(() => resetUserPassword(u.user_id))} className={btnGhost}>Reset password</button>
                    {!self && <button type="button" disabled={pending} onClick={() => (u.is_active ? confirm(`Deactivate ${u.full_name}? They will be signed out.`) : true) && run(() => setUserActive(u.user_id, !u.is_active))} className={btnGhost}>{u.is_active ? "Deactivate" : "Activate"}</button>}
                  </div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
