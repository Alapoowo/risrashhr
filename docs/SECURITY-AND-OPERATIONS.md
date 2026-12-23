# Security and Operations

## Data handled
Applicant names, emails, phone numbers, locations, qualifications, CVs and cover notes; enquiry details; staff accounts; an audit log. CVs and applicant data are confidential.

## Controls in place
| Area | Control |
|---|---|
| Access | Supabase Auth for staff; no public registration; role from `admin_profiles`; central permission map; checked in every admin page, action and route |
| Database | Row Level Security on all tables; applications, enquiries, notes, audit logs have no public read |
| CVs | Private bucket; random object names; real file-signature check (PDF/DOC/DOCX); 4 MB cap; signed 60-second links issued only after a permission check and audit entry; orphan cleanup if the database write fails |
| Secrets | Service-role, Resend and signing keys are server-only (`server-only` import); never `NEXT_PUBLIC_` |
| Applicant status | Reference + email → emailed 30-minute HMAC-signed link; always the same reply (no enumeration); shows status and date only |
| Abuse | Honeypot field, per-IP rate limits on forms, login and status lookup (in memory today) |
| Input | Zod validation on the server for every form; filter strings sanitised before database queries; CSV export neutralises spreadsheet formulas |
| Output | No raw HTML rendering of user content; article bodies are plain text |
| Transport/headers | HSTS, `nosniff`, frame denial, referrer and permissions policies; admin responses `no-store` and `noindex` |
| Auditing | Sign-in, status changes, notes, CV views, exports, job/post/service/settings changes, user changes |
| Logging | Error logs carry codes only; no personal data or file contents |

## Before launch (open items)
1. Test every RLS policy against a real project (unauthenticated and each role). Verify an anonymous user cannot read `applications`, `enquiries`, `application_notes`, `audit_logs` or any `application-cvs` object.
2. Replace the in-memory rate limiter with a shared store and add CAPTCHA (for example Cloudflare Turnstile).
3. Enable MFA for Super Admins in Supabase Auth.
4. Add a Content-Security-Policy once the final asset domains are known.
5. Decide on malware scanning for uploaded CVs.
6. Get company/legal approval for the privacy notice and retention periods, and implement the agreed deletion process.
7. Set up error monitoring (for example Sentry or Vercel's monitoring) without capturing personal data.
8. Remove any test data.

## Retention and deletion (to be approved)
Define how long unsuccessful applications, hired-candidate records, enquiries and audit logs are kept. Deleting an application must remove the database row **and** the CV object (`applications/<id>/…`). Until an automated job exists, do this manually and record it.

## Backups and restore
- Enable Supabase backups on the chosen plan (daily backups on paid plans; consider point-in-time recovery).
- Document and test a restore into a scratch project before launch.
- Storage objects are not part of database backups; plan a periodic export of `application-cvs` if required.

## Access hygiene
Review the Users page monthly. Deactivate leavers immediately. Rotate keys if exposure is suspected: Supabase service-role key, Resend key, `STATUS_LOOKUP_SIGNING_SECRET` (rotating the last one invalidates outstanding status links only).

## Incident response
1. Contain: deactivate affected accounts; rotate keys.
2. Investigate with the audit log and Supabase logs.
3. Notify the company contact and, where required by law (for example the Nigeria Data Protection Act), the regulator and affected people within the required time. Confirm the exact obligations with a legal adviser.
4. Record what happened and what changed.

Company data-protection contact: **[to be named by the company]**.

## Environments
Development, Preview and Production each have their own Supabase project and Vercel variables. Never point Preview at production data.
