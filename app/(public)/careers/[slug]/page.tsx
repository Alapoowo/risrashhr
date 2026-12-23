import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { ButtonLink, Section } from "@/components/ui/bits";
import { fmtDate, getJob, TYPE_LABEL } from "@/lib/jobs";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJob(slug);
  return job ? { title: job.title, description: job.summary } : { title: "Job not found" };
}

const List = ({ title, items }: { title: string; items: string[] }) =>
  items.length ? <div><h2 className="mb-2 font-display text-xl font-bold">{title}</h2><ul className="list-disc space-y-1.5 pl-5 text-ink-muted">{items.map((i) => <li key={i}>{i}</li>)}</ul></div> : null;

async function Detail({ params }: Props) {
  const { slug } = await params;
  const job = await getJob(slug); // RLS only returns published, unexpired jobs
  if (!job) notFound();
  const jsonLd = {
    "@context": "https://schema.org", "@type": "JobPosting", title: job.title, description: job.description,
    datePosted: job.published_at ?? undefined, validThrough: job.application_deadline ?? undefined,
    employmentType: job.employment_type?.toUpperCase().replace("-", "_"),
    hiringOrganization: { "@type": "Organization", name: SITE.name, sameAs: SITE.url },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location, addressCountry: "NG" } },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="grid gap-10 lg:grid-cols-12">
        <article className="space-y-8 lg:col-span-8">
          <div className="space-y-3">
            <h1 className="font-display text-4xl font-bold tracking-tight text-balance">{job.title}</h1>
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{job.location}</span>
              {job.employment_type && <span>{TYPE_LABEL[job.employment_type] ?? job.employment_type}</span>}
              {job.work_mode && job.work_mode !== "not specified" && <span className="capitalize">{job.work_mode}</span>}
              {job.application_deadline && <span className="inline-flex items-center gap-1"><CalendarDays className="size-4" aria-hidden />Deadline: {fmtDate(job.application_deadline)}</span>}
            </p>
          </div>
          <p className="whitespace-pre-line text-ink-muted">{job.description}</p>
          <List title="Responsibilities" items={job.responsibilities} />
          <List title="Requirements" items={job.requirements} />
          <List title="Qualifications" items={job.qualifications} />
          {job.application_instructions && <div><h2 className="mb-2 font-display text-xl font-bold">How to apply</h2><p className="whitespace-pre-line text-ink-muted">{job.application_instructions}</p></div>}
        </article>
        <aside className="h-fit space-y-4 rounded-md border border-line bg-surface p-6 lg:col-span-4">
          <h2 className="font-display text-lg font-bold">Interested in this role?</h2>
          <p className="text-sm text-ink-muted">Apply with your CV. No account is needed, and you will get a reference to follow up.</p>
          <ButtonLink href={`/apply/${job.slug}`}>Apply Now</ButtonLink>
        </aside>
      </div>
    </>
  );
}

export default function JobPage({ params }: Props) {
  return (
    <Section>
      <Link href="/careers" className="mb-8 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="size-4" aria-hidden />All jobs</Link>
      <Suspense fallback={<div className="h-96 rounded-md border border-line bg-surface" aria-hidden />}><Detail params={params} /></Suspense>
    </Section>
  );
}
