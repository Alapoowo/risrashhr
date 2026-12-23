import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarDays, MapPin, Search } from "lucide-react";
import { Heading, Section } from "@/components/ui/bits";
import { fmtDate, listCategories, listJobs, TYPE_LABEL, type JobFilters } from "@/lib/jobs";

export const metadata: Metadata = { title: "Find Jobs", description: "Current vacancies published by Risrash HR Investment Ltd. Search by keyword, location, category or job type." };

type SP = Promise<{ q?: string; category?: string; location?: string; type?: string }>;
const field = "w-full rounded border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-outline";

async function Results({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filters: JobFilters = { q: sp.q, category: sp.category, location: sp.location, type: sp.type };
  const filtered = Object.values(filters).some(Boolean);
  const [{ jobs, configured }, categories] = await Promise.all([listJobs(filters), listCategories()]);

  return (
    <>
      <form method="get" className="mb-8 grid gap-3 rounded-md border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" role="search" aria-label="Search jobs">
        <label className="sr-only" htmlFor="q">Keyword</label>
        <input id="q" name="q" defaultValue={sp.q} placeholder="Job title or keyword" className={field} />
        <label className="sr-only" htmlFor="location">Location</label>
        <input id="location" name="location" defaultValue={sp.location} placeholder="Location" className={field} />
        <label className="sr-only" htmlFor="category">Category</label>
        <select id="category" name="category" defaultValue={sp.category ?? ""} className={field}><option value="">All categories</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <label className="sr-only" htmlFor="type">Job type</label>
        <select id="type" name="type" defaultValue={sp.type ?? ""} className={field}><option value="">All types</option>{Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-hover"><Search className="size-4" aria-hidden />Search</button>
      </form>

      {jobs.length === 0 ? (
        <div className="rounded-md border border-dashed border-line bg-surface p-10 text-center">
          <p className="font-semibold">{filtered ? "No jobs match your search" : "No current openings"}</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
            {!configured ? "Vacancies are temporarily unavailable. Please check back soon." : filtered ? <>Try different words, or <Link href="/careers" className="font-semibold text-primary hover:underline">clear the search</Link>.</> : <>We have no published vacancies right now. <Link href="/contact" className="font-semibold text-primary hover:underline">Contact us</Link> and we will keep your details in mind.</>}
          </p>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-ink-muted" aria-live="polite">{jobs.length} {jobs.length === 1 ? "job" : "jobs"} found</p>
          <ul className="grid gap-5 md:grid-cols-2">
            {jobs.map((j) => (
              <li key={j.id}>
                <Link href={`/careers/${j.slug}`} className="flex h-full flex-col gap-3 rounded-md border border-line bg-surface p-6 transition-colors duration-150 hover:border-primary">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold">{j.title}</h2>
                    {j.employment_type && <span className="shrink-0 rounded bg-tint px-2.5 py-1 text-xs font-medium">{TYPE_LABEL[j.employment_type] ?? j.employment_type}</span>}
                  </div>
                  <p className="text-sm text-ink-muted text-pretty">{j.summary}</p>
                  <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{j.location}</span>
                    {j.application_deadline && <span className="inline-flex items-center gap-1"><CalendarDays className="size-4" aria-hidden />Deadline: {fmtDate(j.application_deadline)}</span>}
                    {j.job_categories && <span>{j.job_categories.name}</span>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export default function CareersPage({ searchParams }: { searchParams: SP }) {
  return (
    <Section>
      <Heading eyebrow="Careers" title="Current job opportunities" text="Only genuine, currently open vacancies are listed here. Applying does not need an account." />
      <Suspense fallback={<div className="h-64 rounded-md border border-line bg-surface" aria-hidden />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </Section>
  );
}
