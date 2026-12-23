"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { saveJob, type JobFormState } from "@/app/actions/jobs";
import { btnCls, fieldCls } from "./ui";

export type JobDefaults = {
  title?: string; slug?: string; category_id?: string | null; location?: string; employment_type?: string | null; work_mode?: string | null;
  summary?: string; description?: string; responsibilities?: string[]; requirements?: string[]; qualifications?: string[];
  application_instructions?: string | null; deadline?: string;
};

function F({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>{children}
      {hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}
      {error && <p role="alert" className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

export function JobForm({ id, defaults = {}, categories }: { id: string | null; defaults?: JobDefaults; categories: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(saveJob.bind(null, id), { message: "" } as JobFormState);
  const e = state.errors ?? {};
  const a = (n: string) => ({ id: n, name: n, "aria-invalid": e[n] ? true : undefined });
  const list = (v?: string[]) => (v ?? []).join("\n");
  return (
    <form action={action} className="space-y-5 rounded-md border border-line bg-surface p-5 sm:p-6" noValidate>
      {state.message && <p role={state.errors ? "alert" : "status"} className={`rounded border px-4 py-3 text-sm font-medium ${state.errors ? "border-danger/40 bg-danger-tint text-danger" : "border-success/40 bg-success-tint text-success"}`}>{state.message}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <F id="title" label="Job title" error={e.title}><input {...a("title")} defaultValue={defaults.title} required maxLength={160} className={fieldCls} /></F>
        <F id="slug" label="Web address slug" error={e.slug} hint="Leave blank to create from the title"><input {...a("slug")} defaultValue={defaults.slug} maxLength={80} className={`${fieldCls} font-mono`} /></F>
        <F id="location" label="Location" error={e.location}><input {...a("location")} defaultValue={defaults.location} required className={fieldCls} /></F>
        <F id="category_id" label="Category" error={e.category_id}><select {...a("category_id")} defaultValue={defaults.category_id ?? ""} className={fieldCls}><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></F>
        <F id="employment_type" label="Employment type" error={e.employment_type}><select {...a("employment_type")} defaultValue={defaults.employment_type ?? ""} className={fieldCls}><option value="">Not specified</option>{["full-time", "part-time", "contract", "temporary", "internship"].map((t) => <option key={t}>{t}</option>)}</select></F>
        <F id="work_mode" label="Work mode" error={e.work_mode}><select {...a("work_mode")} defaultValue={defaults.work_mode ?? ""} className={fieldCls}><option value="">Not specified</option>{["on-site", "hybrid", "remote"].map((t) => <option key={t}>{t}</option>)}</select></F>
        <F id="application_deadline" label="Application deadline" error={e.application_deadline} hint="Open until the end of this day (Nigerian time)"><input {...a("application_deadline")} type="date" defaultValue={defaults.deadline} className={fieldCls} /></F>
      </div>
      <F id="summary" label="Summary" error={e.summary} hint="Shown on the job list"><textarea {...a("summary")} defaultValue={defaults.summary} rows={2} maxLength={400} className={fieldCls} /></F>
      <F id="description" label="Description" error={e.description}><textarea {...a("description")} defaultValue={defaults.description} rows={7} maxLength={8000} className={fieldCls} /></F>
      <div className="grid gap-5 lg:grid-cols-3">
        <F id="responsibilities" label="Responsibilities" hint="One per line"><textarea {...a("responsibilities")} defaultValue={list(defaults.responsibilities)} rows={6} className={fieldCls} /></F>
        <F id="requirements" label="Requirements" hint="One per line"><textarea {...a("requirements")} defaultValue={list(defaults.requirements)} rows={6} className={fieldCls} /></F>
        <F id="qualifications" label="Qualifications" hint="One per line"><textarea {...a("qualifications")} defaultValue={list(defaults.qualifications)} rows={6} className={fieldCls} /></F>
      </div>
      <F id="application_instructions" label="Application instructions (optional)"><textarea {...a("application_instructions")} defaultValue={defaults.application_instructions ?? ""} rows={3} maxLength={2000} className={fieldCls} /></F>
      <button type="submit" disabled={pending} className={btnCls}>{pending && <Loader2 className="size-4 animate-spin" aria-hidden />}{id ? "Save changes" : "Create draft"}</button>
    </form>
  );
}
