import "server-only";

// Simple sliding-window limiter. In-memory: it is per server instance, so on Vercel it only slows
// casual abuse. Before launch, swap `hit` for a shared store (e.g. Upstash Redis) - tracked in TODO Phase 9.
const buckets = new Map<string, number[]>();

export function hit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) { buckets.set(key, recent); return false; }
  recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  return true;
}
