"use client";

import { useActionState } from "react";
import { changeOwnPassword, type UserResult } from "@/app/actions/users";
import { btnCls, fieldCls } from "@/components/admin/ui";

export function PasswordForm() {
  const [s, action, pending] = useActionState(changeOwnPassword, { ok: false, message: "" } as UserResult);
  return (
    <form action={action} className="space-y-3 rounded-md border border-line bg-surface p-5">
      <h2 className="font-display text-lg font-bold">Change password</h2>
      <div><label htmlFor="password" className="mb-1 block text-sm font-semibold">New password</label><input id="password" name="password" type="password" autoComplete="new-password" required minLength={12} className={fieldCls} /></div>
      <div><label htmlFor="confirm" className="mb-1 block text-sm font-semibold">Confirm new password</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={fieldCls} /></div>
      <p className="text-xs text-ink-muted">At least 12 characters, with upper case, lower case and a number.</p>
      <button type="submit" disabled={pending} className={btnCls}>Change password</button>
      {s.message && <p role={s.ok ? "status" : "alert"} className={`text-sm font-medium ${s.ok ? "text-success" : "text-danger"}`}>{s.message}</p>}
    </form>
  );
}
