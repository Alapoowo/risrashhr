"use client";

import { useActionState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { requestStatusLink, type LookupState } from "@/app/actions/status";

const input = "w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-outline focus:border-primary";

export function StatusForm() {
  const [state, action, pending] = useActionState(requestStatusLink, { sent: false, message: "" } as LookupState);
  if (state.sent) {
    return <div role="status" className="space-y-2 rounded-md border border-line bg-success-tint p-6 text-center"><MailCheck className="mx-auto size-8 text-success" aria-hidden /><p className="text-sm">{state.message}</p></div>;
  }
  return (
    <form action={action} className="space-y-5 rounded-md border border-line bg-surface p-6" noValidate>
      {state.message && <p role="alert" className="rounded border border-danger/40 bg-danger-tint px-4 py-3 text-sm font-medium text-danger">{state.message}</p>}
      <div className="space-y-1.5"><label htmlFor="reference" className="block text-sm font-semibold">Application reference</label><input id="reference" name="reference" required placeholder="RR-ABCD-EFGH-JKLM" autoComplete="off" className={`${input} font-mono uppercase`} /></div>
      <div className="space-y-1.5"><label htmlFor="email" className="block text-sm font-semibold">Email you applied with</label><input id="email" name="email" type="email" required autoComplete="email" className={input} /></div>
      <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60">{pending && <Loader2 className="size-4 animate-spin" aria-hidden />}Email Me a Secure Link</button>
    </form>
  );
}
