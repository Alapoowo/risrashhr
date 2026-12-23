import type { Metadata } from "next";
import { Section } from "@/components/ui/bits";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <Section>
      <article className="mx-auto max-w-3xl space-y-6">
        <p role="note" className="rounded border border-warning/40 bg-warning-tint px-4 py-3 text-sm font-medium text-warning">DRAFT for company and legal review. Not yet approved for publication.</p>
        <h1 className="font-display text-4xl font-bold tracking-tight">Terms of Use</h1>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">About this website</h2><p className="text-ink-muted">This website is operated by {SITE.name} (RC No: {SITE.rc}). By using it you agree to these terms.</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">Job listings and applications</h2><p className="text-ink-muted">Vacancies are published in good faith. Submitting an application does not guarantee an interview or employment. Please give accurate information; false information may lead to your application being rejected.</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">No fees from applicants</h2><p className="text-ink-muted">[To be confirmed by the company: statement on whether candidates are ever charged fees.]</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">Acceptable use</h2><p className="text-ink-muted">Do not submit unlawful, misleading or malicious content, attempt to access areas you are not authorised to use, or interfere with the website.</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">Content</h2><p className="text-ink-muted">Website content belongs to {SITE.name} unless stated otherwise. Information on this site is general and is not legal or professional advice.</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">Contact</h2><p className="text-ink-muted">Questions about these terms: {SITE.email}.</p></section>
      </article>
    </Section>
  );
}
