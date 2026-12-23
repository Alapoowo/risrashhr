"use client";

import { useActionState } from "react";
import { saveService, saveSettings, type SaveResult } from "@/app/actions/content";
import { btnCls, fieldCls } from "./ui";

const init: SaveResult = { ok: false, message: "" };
function F({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label htmlFor={id} className="block text-sm font-semibold">{label}</label>{children}{hint && !error && <p className="text-xs text-ink-muted">{hint}</p>}{error && <p role="alert" className="text-xs font-medium text-danger">{error}</p>}</div>;
}
const Result = ({ s }: { s: SaveResult }) => s.message ? <p role={s.ok ? "status" : "alert"} className={`rounded border px-4 py-3 text-sm font-medium ${s.ok ? "border-success/40 bg-success-tint text-success" : "border-danger/40 bg-danger-tint text-danger"}`}>{s.message}</p> : null;

const ICONS = ["UserSearch", "TrendingUp", "GraduationCap", "ClipboardList", "Laptop", "Handshake", "Lightbulb", "Compass"];

export type ServiceDefaults = { id: string; title: string; short_description: string; points: string[]; icon_key: string | null; sort_order: number; is_published: boolean; seo_title: string | null; seo_description: string | null };

export function ServiceForm({ s }: { s: ServiceDefaults }) {
  const [state, action, pending] = useActionState(saveService.bind(null, s.id), init);
  const e = state.errors ?? {};
  return (
    <form action={action} className="space-y-4 rounded-md border border-line bg-surface p-5" noValidate>
      <Result s={state} />
      <F id="title" label="Title" error={e.title}><input id="title" name="title" defaultValue={s.title} className={fieldCls} /></F>
      <F id="short_description" label="Short description" error={e.short_description}><textarea id="short_description" name="short_description" defaultValue={s.short_description} rows={2} className={fieldCls} /></F>
      <F id="points" label="What it covers" hint="One point per line"><textarea id="points" name="points" defaultValue={s.points.join("\n")} rows={5} className={fieldCls} /></F>
      <div className="grid gap-4 sm:grid-cols-3">
        <F id="icon_key" label="Icon"><select id="icon_key" name="icon_key" defaultValue={s.icon_key ?? "UserSearch"} className={fieldCls}>{ICONS.map((i) => <option key={i}>{i}</option>)}</select></F>
        <F id="sort_order" label="Order" error={e.sort_order}><input id="sort_order" name="sort_order" type="number" min={0} defaultValue={s.sort_order} className={fieldCls} /></F>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold"><input type="checkbox" name="is_published" defaultChecked={s.is_published} className="size-4 accent-[var(--primary)]" />Published</label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <F id="seo_title" label="SEO title (optional)" error={e.seo_title}><input id="seo_title" name="seo_title" defaultValue={s.seo_title ?? ""} maxLength={70} className={fieldCls} /></F>
        <F id="seo_description" label="SEO description (optional)" error={e.seo_description}><input id="seo_description" name="seo_description" defaultValue={s.seo_description ?? ""} maxLength={170} className={fieldCls} /></F>
      </div>
      <button type="submit" disabled={pending} className={btnCls}>Save</button>
    </form>
  );
}

export type SettingsDefaults = { company_name: string; tagline: string; rc_number: string; phone: string; alternate_phone: string; whatsapp_number: string; email: string; address: string };

export function SettingsForm({ d }: { d: SettingsDefaults }) {
  const [state, action, pending] = useActionState(saveSettings, init);
  const e = state.errors ?? {};
  const inp = (id: keyof SettingsDefaults, label: string, hint?: string) => <F id={id} label={label} error={e[id]} hint={hint}><input id={id} name={id} defaultValue={d[id]} className={fieldCls} /></F>;
  return (
    <form action={action} className="space-y-4 rounded-md border border-line bg-surface p-5" noValidate>
      <Result s={state} />
      <div className="grid gap-4 sm:grid-cols-2">{inp("company_name", "Company name")}{inp("tagline", "Tagline")}{inp("rc_number", "RC number")}{inp("email", "Public email")}{inp("phone", "Primary phone")}{inp("alternate_phone", "Alternate phone", "Only shown if you add it to the site later")}{inp("whatsapp_number", "WhatsApp number", "Used for the Chat on WhatsApp link. Leave blank to use the primary phone")}</div>
      <F id="address" label="Address" error={e.address}><textarea id="address" name="address" defaultValue={d.address} rows={2} className={fieldCls} /></F>
      <p className="text-xs text-ink-muted">These appear in the footer, homepage and contact page. Never put passwords or keys here.</p>
      <button type="submit" disabled={pending} className={btnCls}>Save</button>
    </form>
  );
}
