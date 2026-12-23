import type { Metadata } from "next";
import Link from "next/link";
import { Heading, Section } from "@/components/ui/bits";
import { fmt, getPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "Insights", description: "HR, recruitment and workplace articles from Risrash HR Investment Ltd." };

export default async function InsightsPage() {
  const posts = await getPosts();
  return (
    <Section>
      <Heading eyebrow="Insights" title="HR and workplace articles" />
      {posts.length === 0 ? (
        <div className="rounded-md border border-dashed border-line bg-surface p-10 text-center"><p className="font-semibold">No articles yet</p><p className="mt-1 text-sm text-ink-muted">We will publish helpful HR and recruitment articles here.</p></div>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <li key={p.slug}><Link href={`/insights/${p.slug}`} className="flex h-full flex-col gap-2 rounded-md border border-line bg-surface p-6 transition-colors hover:border-primary">
              <p className="text-xs text-ink-muted">{fmt(p.published_at)}</p><h2 className="text-lg font-semibold">{p.title}</h2>{p.excerpt && <p className="text-sm text-ink-muted">{p.excerpt}</p>}
            </Link></li>
          ))}
        </ul>
      )}
    </Section>
  );
}
