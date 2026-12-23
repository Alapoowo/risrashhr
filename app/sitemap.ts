import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { getServices } from "@/lib/content";
import { getPosts } from "@/lib/posts";
import { listJobs } from "@/lib/jobs";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, posts, { jobs }] = await Promise.all([getServices(), getPosts(), listJobs()]);
  const u = (p: string) => `${SITE.url}${p}`;
  return [
    ...["", "/about", "/services", "/employers", "/careers", "/training", "/insights", "/contact", "/privacy", "/terms"].map((p) => ({ url: u(p), changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...services.map((s) => ({ url: u(`/services/${s.slug}`), priority: 0.6 })),
    ...jobs.map((j) => ({ url: u(`/careers/${j.slug}`), lastModified: j.published_at ?? undefined, priority: 0.8 })),
    ...posts.map((p) => ({ url: u(`/insights/${p.slug}`), lastModified: p.published_at ?? undefined, priority: 0.5 })),
  ];
}
