import { z } from "zod";

// Vercel serverless functions reject request bodies over ~4.5 MB, so the practical CV cap is 4 MB.
// To allow 5 MB later, switch to direct-to-Supabase signed uploads (see docs).
export const MAX_CV_BYTES = 4 * 1024 * 1024;
export const CONSENT_VERSION = "2026-12-draft"; // bump when the privacy notice changes

export const QUALIFICATIONS = ["Primary / FSLC", "Secondary (WAEC / NECO / GCE)", "OND / NCE", "HND", "Bachelor's degree", "Postgraduate degree", "Professional certification", "Other"] as const;

const phone = z.string().trim().transform((v) => v.replace(/[\s\-()]/g, "")).refine((v) => /^\+?\d{7,19}$/.test(v), "Enter a valid phone number");
const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => v || undefined);

export const applicationSchema = z.object({
  job: z.string().trim().min(1).max(200),
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(254),
  phone,
  location: z.string().trim().min(2, "Enter your state or location").max(120),
  highest_qualification: z.enum(QUALIFICATIONS, { message: "Choose your highest qualification" }),
  experience_summary: opt(4000),
  cover_note: opt(4000),
  consent: z.literal("on", { message: "You must agree to the privacy notice to apply" }),
  idempotency_key: z.string().trim().min(16).max(64).regex(/^[A-Za-z0-9-]+$/),
  website: z.string().max(0).optional(), // honeypot
});

/** Checks the real file signature, not just the name or browser-reported type. */
export function detectCv(bytes: Uint8Array): { ext: "pdf" | "doc" | "docx"; mime: string } | null {
  const b = (...v: number[]) => v.every((x, i) => bytes[i] === x);
  if (b(0x25, 0x50, 0x44, 0x46)) return { ext: "pdf", mime: "application/pdf" }; // %PDF
  if (b(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1)) return { ext: "doc", mime: "application/msword" };
  if (b(0x50, 0x4b, 0x03, 0x04)) return { ext: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
  return null;
}
