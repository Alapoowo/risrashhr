import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { ButtonLink, ICONS, Section } from "@/components/ui/bits";
import { getServices } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = (await getServices()).find((x) => x.slug === slug);
  return s ? { title: s.seoTitle || s.title, description: s.seoDescription || s.summary } : {};
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = (await getServices()).find((x) => x.slug === slug);
  if (!s) notFound();
  const Icon = ICONS[s.icon] ?? ICONS.UserSearch;
  return (
    <Section>
      <Link href="/services" className="mb-8 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="size-4" aria-hidden />All services</Link>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <span className="flex size-12 items-center justify-center rounded bg-tint text-primary"><Icon className="size-6" aria-hidden /></span>
          <h1 className="font-display text-4xl font-bold tracking-tight text-balance">{s.title}</h1>
          <p className="text-lg text-ink-muted text-pretty">{s.summary}</p>
          {s.points.length > 0 && <><h2 className="pt-4 font-display text-xl font-bold">What this covers</h2>
          <ul className="space-y-3">{s.points.map((p) => <li key={p} className="flex gap-3"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />{p}</li>)}</ul></>}
        </div>
        <aside className="h-fit space-y-4 rounded-md border border-line bg-surface p-6 lg:col-span-4">
          <h2 className="font-display text-lg font-bold">Need this service?</h2>
          <p className="text-sm text-ink-muted">Tell us what your organisation needs and we will respond.</p>
          <ButtonLink href={`/contact?service=${s.slug}`}>Request This Service</ButtonLink>
        </aside>
      </div>
    </Section>
  );
}
