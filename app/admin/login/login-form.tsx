"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { signIn, type LoginState } from "@/app/actions/auth";

const input = "w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, { message: "" } as LoginState);
  return (
    <form action={action} className="space-y-4 rounded-md border border-line bg-surface p-6" noValidate>
      {state.message && <p role="alert" className="rounded border border-danger/40 bg-danger-tint px-3 py-2 text-sm font-medium text-danger">{state.message}</p>}
      <div className="space-y-1.5"><label htmlFor="email" className="block text-sm font-semibold">Email</label><input id="email" name="email" type="email" autoComplete="username" required className={input} /></div>
      <div className="space-y-1.5"><label htmlFor="password" className="block text-sm font-semibold">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required className={input} /></div>
      <button type="submit" disabled={pending} className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-5 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60">{pending && <Loader2 className="size-4 animate-spin" aria-hidden />}Sign in</button>
    </form>
  );
}
