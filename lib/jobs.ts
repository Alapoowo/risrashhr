import { supabasePublic } from "@/lib/supabase/public";

export type Job = {
  id: string;
  title: string;
  slug: string;
  location: string;
  employment_type: string | null;
  work_mode: string | null;
  summary: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  qualifications: string[];
  application_instructions: string | null;
  published_at: string | null;
  application_deadline: string | null;
  job_categories: { name: string; slug: string } | null;
};

export type JobFilters = { q?: string; category?: string; location?: string; type?: string };

const COLUMNS = "id,title,slug,location,employment_type,work_mode,summary,description,responsibilities,requirements,qualifications,application_instructions,published_at,application_deadline,job_categories(name,slug)";

// Strip characters that have meaning inside a PostgREST filter expression.
const safe = (s: string) => s.replace(/[^\p{L}\p{N} .\-]/gu, " ").trim().slice(0, 80);

export async function listJobs(f: JobFilters = {}): Promise<{ jobs: Job[]; configured: boolean }> {
  const db = supabasePublic();
  if (!db) return { jobs: [], configured: false };
  let q = db.from("jobs").select(COLUMNS).order("published_at", { ascending: false }).limit(50);
  if (f.type) q = q.eq("employment_type", f.type);
  if (f.location) q = q.ilike("location", `%${safe(f.location)}%`);
  if (f.q) { const t = safe(f.q); if (t) q = q.or(`title.ilike.%${t}%,summary.ilike.%${t}%`); }
  const { data, error } = await q;
  if (error) { console.error("listJobs failed", error.code); return { jobs: [], configured: true }; }
  let jobs = (data ?? []) as unknown as Job[];
  if (f.category) jobs = jobs.filter((j) => j.job_categories?.slug === f.category);
  return { jobs, configured: true };
}

export async function getJob(slug: string): Promise<Job | null> {
  const db = supabasePublic();
  if (!db) return null;
  const { data } = await db.from("jobs").select(COLUMNS).eq("slug", slug).maybeSingle();
  return (data as unknown as Job) ?? null;
}

export async function listCategories(): Promise<{ name: string; slug: string }[]> {
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from("job_categories").select("name,slug").order("sort_order");
  return data ?? [];
}

export const TYPE_LABEL: Record<string, string> = { "full-time": "Full-time", "part-time": "Part-time", contract: "Contract", temporary: "Temporary", internship: "Internship" };
export const fmtDate = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-NG", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date(iso)) : "");
