import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ApplyForm } from "@/components/forms/apply-form";
import { Section } from "@/components/ui/bits";
import { getJob } from "@/lib/jobs";

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: "Apply", robots: { index: false } };

async function Body({ params }: Props) {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Apply for</p>
        <h1 className="font-display text-3xl font-bold tracking-tight">{job.title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{job.location}</p>
      </div>
      <ApplyForm slug={job.slug} />
    </div>
  );
}

export default function ApplyPage({ params }: Props) {
  return (
    <Section>
      <Link href="/careers" className="mb-8 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="size-4" aria-hidden />All jobs</Link>
      <Suspense fallback={<div className="mx-auto h-96 max-w-3xl rounded-md border border-line bg-surface" aria-hidden />}><Body params={params} /></Suspense>
    </Section>
  );
}
