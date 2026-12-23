import { beforeAll, describe, expect, it, vi } from "vitest";
import { applicationSchema, detectCv } from "@/lib/validation/application";
import { contactSchema, employerSchema } from "@/lib/validation/enquiry";
import { hit } from "@/lib/security/ratelimit";

describe("detectCv (real file signature, not name or MIME)", () => {
  it("accepts PDF, DOC and DOCX signatures", () => {
    expect(detectCv(Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d]))?.ext).toBe("pdf");
    expect(detectCv(Uint8Array.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))?.ext).toBe("doc");
    expect(detectCv(Uint8Array.from([0x50, 0x4b, 0x03, 0x04]))?.ext).toBe("docx");
  });
  it("rejects executables, scripts and empty files even if renamed to .pdf", () => {
    expect(detectCv(Uint8Array.from([0x4d, 0x5a, 0x90, 0x00]))).toBeNull(); // Windows .exe
    expect(detectCv(new TextEncoder().encode("<script>alert(1)</script>"))).toBeNull();
    expect(detectCv(new Uint8Array())).toBeNull();
  });
});

describe("signed status token", () => {
  beforeAll(() => { process.env.STATUS_LOOKUP_SIGNING_SECRET = "x".repeat(40); });
  it("round-trips a valid token", async () => {
    const { makeStatusToken, readStatusToken } = await import("@/lib/security/token");
    expect(readStatusToken(makeStatusToken("app-123"))).toBe("app-123");
  });
  it("rejects tampered, foreign-signed and expired tokens", async () => {
    const { makeStatusToken, readStatusToken } = await import("@/lib/security/token");
    const t = makeStatusToken("app-123");
    const [body, sig] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ a: "app-999", e: Date.now() + 1e6 })).toString("base64url");
    expect(readStatusToken(`${forged}.${sig}`)).toBeNull();
    expect(readStatusToken(`${body}.${sig.slice(0, -2)}AA`)).toBeNull();
    expect(readStatusToken("garbage")).toBeNull();
    vi.useFakeTimers();
    const short = makeStatusToken("app-123", 1000);
    vi.advanceTimersByTime(2000);
    expect(readStatusToken(short)).toBeNull();
    vi.useRealTimers();
  });
});

describe("application validation", () => {
  const ok = { job: "hr-officer", full_name: "Ada Obi", email: "ADA@Example.com ", phone: "+234 901 916 4441", location: "Ondo", highest_qualification: "HND", consent: "on", idempotency_key: "a".repeat(20) };
  it("normalises a good submission", () => {
    const r = applicationSchema.parse(ok);
    expect(r.email).toBe("ada@example.com");
    expect(r.phone).toBe("+2349019164441");
  });
  it("requires consent, valid email and a known qualification", () => {
    expect(applicationSchema.safeParse({ ...ok, consent: undefined }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...ok, email: "not-an-email" }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...ok, highest_qualification: "Wizard" }).success).toBe(false);
  });
  it("rejects a filled honeypot", () => {
    expect(applicationSchema.safeParse({ ...ok, website: "http://spam" }).success).toBe(false);
  });
});

describe("enquiry validation", () => {
  it("needs an email or a phone", () => {
    expect(contactSchema.safeParse({ enquiry_type: "general", name: "Ada", message: "Hello there, please call." }).success).toBe(false);
    expect(contactSchema.safeParse({ enquiry_type: "general", name: "Ada", phone: "08012345678", message: "Hello there, please call." }).success).toBe(true);
  });
  it("rejects negative staff counts", () => {
    expect(employerSchema.safeParse({ enquiry_type: "employer_request", name: "Ada", organisation_name: "Acme", email: "a@b.co", staff_count: "-3", message: "We need cashiers please." }).success).toBe(false);
  });
});

describe("rate limiter", () => {
  it("blocks after the limit and keys are independent", () => {
    for (let i = 0; i < 3; i++) expect(hit("k1", 3, 60_000)).toBe(true);
    expect(hit("k1", 3, 60_000)).toBe(false);
    expect(hit("k2", 3, 60_000)).toBe(true);
  });
});
