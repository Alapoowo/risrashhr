import type { Metadata } from "next";
import { Section } from "@/components/ui/bits";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Notice" };

export default function PrivacyPage() {
  return (
    <Section>
      <article className="mx-auto max-w-3xl space-y-6">
        <p role="note" className="rounded border border-warning/40 bg-warning-tint px-4 py-3 text-sm font-medium text-warning">DRAFT for company and legal review. Not yet approved for publication. Retention periods and the data protection contact still need to be confirmed.</p>
        <h1 className="font-display text-4xl font-bold tracking-tight">Privacy Notice</h1>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">Who we are</h2><p className="text-ink-muted">{SITE.name} (RC No: {SITE.rc}), {SITE.address}. Contact: {SITE.email}.</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">What we collect</h2>
          <ul className="list-disc space-y-1 pl-5 text-ink-muted">
            <li><strong>Job applications:</strong> your name, email, phone, location, highest qualification, optional experience and cover note, and your CV file.</li>
            <li><strong>Enquiries:</strong> your name, contact details, organisation details and the message you send.</li>
            <li><strong>Technical data:</strong> a short-lived, anonymised form of your network address is used to limit repeated submissions.</li>
          </ul></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">How we use it</h2><p className="text-ink-muted">To consider your application, respond to your enquiry, send you confirmations and status updates, and keep our recruitment records. We do not sell your data.</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">How CVs are protected</h2><p className="text-ink-muted">CVs are stored in a private storage area that is not reachable by public web addresses. Only authorised staff can open a CV, using a link that expires shortly after it is created, and those accesses are recorded.</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">Who can see it</h2><p className="text-ink-muted">Authorised {SITE.short} staff, and our service providers who host the website, store data and send email on our behalf. Employers do not receive your details unless you agree.</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">How long we keep it</h2><p className="text-ink-muted">[To be confirmed by the company: retention period for unsuccessful applications, hired candidates and enquiries.]</p></section>
        <section className="space-y-2"><h2 className="font-display text-xl font-bold">Your choices</h2><p className="text-ink-muted">You can ask to see, correct or delete your information, or withdraw an application, by emailing {SITE.email} with your application reference.</p></section>
      </article>
    </Section>
  );
}
