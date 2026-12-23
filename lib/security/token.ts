import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Short-lived signed token: base64url(payload).signature. Payload = { a: applicationId, e: expiryMs }.
const secret = () => {
  const s = process.env.STATUS_LOOKUP_SIGNING_SECRET;
  if (!s || s.length < 32) throw new Error("STATUS_LOOKUP_SIGNING_SECRET must be set (32+ chars)");
  return s;
};
const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

export function makeStatusToken(applicationId: string, ttlMs = 30 * 60_000): string {
  const body = Buffer.from(JSON.stringify({ a: applicationId, e: Date.now() + ttlMs })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readStatusToken(token: string): string | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { a, e } = JSON.parse(Buffer.from(body, "base64url").toString());
    return typeof a === "string" && typeof e === "number" && e > Date.now() ? a : null;
  } catch { return null; }
}
