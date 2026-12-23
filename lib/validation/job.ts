import { z } from "zod";

export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

// One item per line in the form; blank lines dropped.
const lines = z.string().optional().transform((v) => (v ?? "").split(/\r?\n/).map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean).slice(0, 30));

export const jobSchema = z.object({
  title: z.string().trim().min(3, "Enter a job title").max(160),
  slug: z.string().trim().max(80).optional().transform((v) => v || undefined),
  category_id: z.string().uuid().optional().or(z.literal("").transform(() => undefined)),
  location: z.string().trim().min(2, "Enter the job location").max(160),
  employment_type: z.enum(["full-time", "part-time", "contract", "temporary", "internship"]).optional().or(z.literal("").transform(() => undefined)),
  work_mode: z.enum(["on-site", "hybrid", "remote", "not specified"]).optional().or(z.literal("").transform(() => undefined)),
  summary: z.string().trim().min(10, "Add a one or two sentence summary").max(400),
  description: z.string().trim().min(30, "Describe the role (at least 30 characters)").max(8000),
  responsibilities: lines,
  requirements: lines,
  qualifications: lines,
  application_instructions: z.string().trim().max(2000).optional().transform((v) => v || undefined),
  application_deadline: z.string().optional().transform((v) => (v ? v : undefined)).refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a valid date"),
});

/** A deadline date means "until the end of that day" in Nigerian time (WAT, UTC+1). */
export const deadlineToIso = (d?: string) => (d ? new Date(`${d}T23:59:59+01:00`).toISOString() : null);

export const JOB_STATUSES = ["draft", "published", "paused", "closed", "archived"] as const;
// Allowed moves; anything else is rejected server-side.
export const JOB_TRANSITIONS: Record<string, readonly string[]> = {
  draft: ["published", "archived"],
  published: ["paused", "closed"],
  paused: ["published", "closed"],
  closed: ["published", "archived"],
  archived: ["draft"],
};
