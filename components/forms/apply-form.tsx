"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { submitApplication, type ApplyState } from "@/app/actions/apply";
import { MAX_CV_BYTES, QUALIFICATIONS } from "@/lib/validation/application";

const initial: ApplyState = { ok: false, message: "" };
const input = "w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-outline focus:border-primary";

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

export function ApplyForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState(submitApplication, initial);
  const [key, setKey] = useState("");
  const [fileError, setFileError] = useState("");
  useEffect(() => setKey(crypto.randomUUID()), []); // one key per page load: a retry cannot create a duplicate
  const e = state.errors ?? {};
  const a = (id: string) => ({ id, name: id, "aria-invalid": e[id] ? true : undefined, "aria-describedby": e[id] ? `${id}-err` : undefined });

  return (
    <form action={action} className="space-y-5 rounded-md border border-line bg-surface p-6 sm:p-8" noValidate>
      <input type="hidden" name="job" value={slug} />
      <input type="hidden" name="idempotency_key" value={key} />
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>

      {state.message && <p role="alert" className="rounded border border-danger/40 bg-danger-tint px-4 py-3 text-sm font-medium text-danger">{state.message}</p>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="full_name" label="Full name" error={e.full_name}><input {...a("full_name")} required className={input} autoComplete="name" /></Field>
        <Field id="email" label="Email" error={e.email}><input {...a("email")} type="email" required className={input} autoComplete="email" /></Field>
        <Field id="phone" label="Phone" error={e.phone}><input {...a("phone")} type="tel" required className={input} autoComplete="tel" placeholder="+234…" /></Field>
        <Field id="location" label="State / location" error={e.location}><input {...a("location")} required className={input} autoComplete="address-level1" /></Field>
      </div>
      <Field id="highest_qualification" label="Highest qualification" error={e.highest_qualification}>
        <select {...a("highest_qualification")} required className={input} defaultValue=""><option value="" disabled>Select</option>{QUALIFICATIONS.map((q) => <option key={q}>{q}</option>)}</select>
      </Field>
      <Field id="experience_summary" label="Relevant experience (optional)" error={e.experience_summary}><textarea {...a("experience_summary")} rows={4} maxLength={4000} className={input} /></Field>
      <Field id="cover_note" label="Cover note (optional)" error={e.cover_note}><textarea {...a("cover_note")} rows={4} maxLength={4000} className={input} /></Field>
      <Field id="cv" label="Your CV" error={e.cv || fileError} hint={`PDF, DOC or DOCX, up to ${MAX_CV_BYTES / 1024 / 1024} MB`}>
        <input {...a("cv")} type="file" required accept=".pdf,.doc,.docx" className={`${input} file:mr-3 file:rounded file:border-0 file:bg-tint file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-ink`}
          onChange={(ev) => { const f = ev.target.files?.[0]; setFileError(f && f.size > MAX_CV_BYTES ? "That file is over 4 MB" : ""); }} />
      </Field>

      <div className="space-y-1.5">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consent" id="consent" required className="mt-1 size-4 accent-[var(--primary)]" aria-invalid={e.consent ? true : undefined} />
          <span>I agree that Risrash HR Investment Ltd may process my details and CV to consider my application, as described in the <Link href="/privacy" className="font-semibold text-primary hover:underline" target="_blank">privacy notice</Link>.</span>
        </label>
        {e.consent && <p role="alert" className="text-xs font-medium text-danger">{e.consent}</p>}
      </div>

      <button type="submit" disabled={pending || !key || !!fileError} className="inline-flex items-center gap-2 rounded bg-primary px-6 py-3 text-sm font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}{pending ? "Submitting…" : "Submit Application"}
      </button>
    </form>
  );
}
