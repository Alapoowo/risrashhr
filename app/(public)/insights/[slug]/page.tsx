import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Section } from "@/components/ui/bits";
import { fmt, getPost } from "@/lib/posts";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPost((await params).slug);
  return p ? { title: p.seo_title || p.title, description: p.seo_description || p.excerpt || undefined } : { title: "Article not found" };
}

async function Article({ params }: Props) {
  const p = await getPost((await params).slug);
  if (!p) notFound();
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: p.title, datePublished: p.published_at ?? undefined, author: { "@type": "Organization", name: SITE.name }, publisher: { "@type": "Organization", name: SITE.name } };
  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <p className="text-sm text-ink-muted">{fmt(p.published_at)}</p>
      <h1 className="font-display text-4xl font-bold tracking-tight text-balance">{p.title}</h1>
      {p.blocks.map((b, i) => b.type === "h2" ? <h2 key={i} className="pt-4 font-display text-2xl font-bold">{b.text}</h2> : <p key={i} className="whitespace-pre-line text-ink-muted">{b.text}</p>)}
    </article>
  );
}

export default function PostPage({ params }: Props) {
  return (
    <Section>
      <Link href="/insights" className="mb-8 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="size-4" aria-hidden />All articles</Link>
      <Suspense fallback={<div className="mx-auto h-96 max-w-3xl rounded-md border border-line bg-surface" aria-hidden />}><Article params={params} /></Suspense>
    </Section>
  );
}
