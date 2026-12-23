"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { ORG_TYPES, SERVICE_OPTIONS } from "@/lib/validation/enquiry";

type Kind = "contact" | "employer" | "training";
const initial: EnquiryState = { ok: false, message: "" };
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

export function EnquiryForm({ kind, defaultService }: { kind: Kind; defaultService?: string }) {
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const e = state.errors ?? {};
  const type = kind === "employer" ? "employer_request" : kind === "training" ? "training" : defaultService ? "service" : "general";
  const a = (id: string) => ({ id, name: id, "aria-invalid": e[id] ? true : undefined, "aria-describedby": e[id] ? `${id}-err` : undefined });

  if (state.ok) {
    return (
      <div role="status" className="space-y-2 rounded-md border border-line bg-success-tint p-8 text-center">
        <CheckCircle2 className="mx-auto size-8 text-success" aria-hidden />
        <p className="font-display text-xl font-bold">Message sent</p>
        <p className="text-sm text-ink-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5 rounded-md border border-line bg-surface p-6 sm:p-8" noValidate>
      <input type="hidden" name="enquiry_type" value={type} />
      {/* Honeypot: hidden from people and assistive tech. */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>

      {state.message && !state.ok && <p role="alert" className="rounded border border-danger/40 bg-danger-tint px-4 py-3 text-sm font-medium text-danger">{state.message}</p>}

      {kind === "employer" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="organisation_name" label="Organisation name" error={e.organisation_name}><input {...a("organisation_name")} required className={input} autoComplete="organization" /></Field>
          <Field id="organisation_type" label="Type of organisation" error={e.organisation_type}>
            <select {...a("organisation_type")} className={input} defaultValue=""><option value="">Select (optional)</option>{ORG_TYPES.map((o) => <option key={o}>{o}</option>)}</select>
          </Field>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label={kind === "employer" ? "Contact person" : "Your name"} error={e.name}><input {...a("name")} required className={input} autoComplete="name" /></Field>
        <Field id="phone" label="Phone" error={e.phone} hint="Email or phone is required"><input {...a("phone")} type="tel" className={input} autoComplete="tel" placeholder="+234…" /></Field>
      </div>
      <Field id="email" label="Email" error={e.email}><input {...a("email")} type="email" className={input} autoComplete="email" /></Field>

      {kind === "employer" && (
        <>
          <Field id="service_requested" label="Service needed" error={e.service_requested}>
            <select {...a("service_requested")} className={input} defaultValue={defaultService ?? ""}><option value="">Select (optional)</option>{SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select>
          </Field>
          <Field id="roles_required" label="Roles or skills required" error={e.roles_required}><textarea {...a("roles_required")} rows={3} className={input} maxLength={2000} placeholder="e.g. 2 cashiers, 1 accountant" /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="staff_count" label="Number of staff" error={e.staff_count}><input {...a("staff_count")} type="number" min={0} inputMode="numeric" className={input} /></Field>
            <Field id="location" label="Work location" error={e.location}><input {...a("location")} className={input} /></Field>
          </div>
        </>
      )}

      {kind === "training" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="organisation_name" label="Organisation (optional)" error={e.organisation_name}><input {...a("organisation_name")} className={input} /></Field>
          <Field id="staff_count" label="People to train (optional)" error={e.staff_count}><input {...a("staff_count")} type="number" min={0} inputMode="numeric" className={input} /></Field>
        </div>
      )}

      {kind === "contact" && (
        <Field id="service_requested" label="Service you are asking about (optional)" error={e.service_requested}>
          <select {...a("service_requested")} className={input} defaultValue={defaultService ?? ""}><option value="">General question</option>{SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select>
        </Field>
      )}

      <Field id="message" label={kind === "employer" ? "Anything else we should know" : "How can we help?"} error={e.message}>
        <textarea {...a("message")} rows={5} required maxLength={4000} className={input} />
      </Field>

      <p className="text-xs text-ink-muted">Please do not include passwords or bank details. We use your details only to respond to this request.</p>
      <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded bg-primary px-6 py-3 text-sm font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}{pending ? "Sending…" : kind === "employer" ? "Request Recruitment Support" : kind === "training" ? "Send Training Enquiry" : "Send Message"}
      </button>
    </form>
  );
}
