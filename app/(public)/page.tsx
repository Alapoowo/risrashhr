import Link from "next/link";
import { CheckCircle2, Phone } from "lucide-react";
import { ButtonLink, Heading, Section, ServiceCard } from "@/components/ui/bits";
import { VALUES, WHO_WE_SERVE, WHY_US } from "@/lib/services";
import { getContact, getServices } from "@/lib/content";
import { SITE } from "@/lib/site";

export default async function HomePage() {
  const [services, c] = await Promise.all([getServices(), getContact()]);
  return (
    <>
      <section className="border-b border-line bg-surface py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <p className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-wider text-primary">
              Human Resources &amp; Business Consulting <span className="font-mono normal-case tracking-normal text-ink-muted">RC No: {c.rc}</span>
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-balance lg:text-5xl lg:leading-[1.15]">Building Better Workforces. Creating Better Opportunities.</h1>
            <p className="max-w-xl text-lg text-ink-muted text-pretty">Professional HR solutions, recruitment, staffing and business consultancy that help organisations grow.</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <ButtonLink href="/employers" arrow>Hire Talent</ButtonLink>
              <ButtonLink href="/careers" variant="secondary">Find Jobs</ButtonLink>
            </div>
          </div>
          <aside className="rounded-md border border-line bg-canvas p-6 lg:col-span-5" aria-label="Company at a glance">
            <p className="font-display text-xl font-bold">{c.tagline}</p>
            <p className="mt-1 text-sm text-ink-muted">{SITE.line}</p>
            <dl className="mt-6 space-y-4 border-t border-line pt-6 text-sm">
              <div><dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Based in</dt><dd className="mt-0.5">{c.address}</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Registered</dt><dd className="mt-0.5 font-mono text-xs">RC No: {c.rc}</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Call or WhatsApp</dt><dd className="mt-0.5"><a href={c.phoneHref} className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"><Phone className="size-4" aria-hidden />{c.phone}</a></dd></div>
            </dl>
          </aside>
        </div>
      </section>

      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">About Us</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-balance lg:text-4xl">Every organisation succeeds or fails on the quality of its people.</h2>
          </div>
          <div className="space-y-4 text-ink-muted lg:col-span-7">
            <p>Risrash HR Investment Ltd is a duly registered Human Resource Management, Business Consulting and General Contract firm, established to bridge the gap between organisations and qualified, disciplined and productive manpower.</p>
            <p>We help organisations recruit right, train well and manage staff professionally, both physically and online. We are based in Ikare-Akoko, Ondo State, and serve clients within Ikare, Ondo State and beyond.</p>
            <ButtonLink href="/about" variant="secondary">Learn More About Us</ButtonLink>
          </div>
        </div>
      </Section>

      <Section>
        <Heading eyebrow="Our Services" title="Comprehensive HR and workforce solutions" text="Eight services covering recruitment, training, HR management, contracts and business advice, available physically and online." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{services.map((s) => <ServiceCard key={s.slug} s={s} />)}</div>
      </Section>

      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4"><Heading eyebrow="Why Choose Us" title="Why organisations choose Risrash" /></div>
          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:col-span-8">
            {WHY_US.map((w) => (
              <li key={w} className="flex gap-3 border-t border-line pt-4 text-sm"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />{w}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <Heading eyebrow="Who We Serve" title="Organisations of every kind" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHO_WE_SERVE.map((w) => <li key={w} className="rounded-md border border-line bg-surface p-5 text-sm font-medium">{w}</li>)}
        </ul>
      </Section>

      <Section tone="white">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Heading eyebrow="Careers" title="Current job opportunities" text="Open vacancies will appear here as soon as they are published." />
          <div className="mb-10"><ButtonLink href="/careers" variant="secondary" arrow>Browse All Jobs</ButtonLink></div>
        </div>
        <div className="rounded-md border border-dashed border-line bg-canvas p-10 text-center">
          <p className="font-semibold">No current openings</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">We have no published vacancies right now. <Link href="/contact" className="font-semibold text-primary hover:underline">Contact us</Link> to share your details for future roles.</p>
        </div>
      </Section>

      <Section>
        <Heading eyebrow="Our Values" title="What we stand for" />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {VALUES.map((v) => (
            <li key={v.name} className="space-y-1 border-t-2 border-primary pt-4"><h3 className="font-semibold">{v.name}</h3><p className="text-sm text-ink-muted">{v.text}</p></li>
          ))}
        </ul>
      </Section>

      <Section tone="navy">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4 rounded-md border border-white/15 p-8">
            <h2 className="font-display text-2xl font-bold">For employers</h2>
            <p className="text-secondary-container">Tell us the roles or HR support you need and we will respond with a plan.</p>
            <ButtonLink href="/employers" variant="light">Request Recruitment Support</ButtonLink>
          </div>
          <div className="space-y-4 rounded-md border border-white/15 p-8">
            <h2 className="font-display text-2xl font-bold">For job seekers</h2>
            <p className="text-secondary-container">See published openings and apply with your CV. No account is needed.</p>
            <ButtonLink href="/careers" variant="light">Explore Job Opportunities</ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
