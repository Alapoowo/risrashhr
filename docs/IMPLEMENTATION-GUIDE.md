# Implementation Guide

Risrash HR Investment Ltd website, recruitment portal and admin dashboard.
Stack: Next.js (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage) · Resend · Vercel.

## 1. Run it locally

```bash
cd risrash-web
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:3000
npm test                       # unit tests
npm run build                  # production build
```

Without Supabase variables the public pages still render using built-in copy; forms and the admin area show "not available".

## 2. Set up Supabase (one time)

1. Create a project at supabase.com (Development). Create a second one for Production later.
2. SQL editor: run `supabase/migrations/0001_schema.sql`, then `0002_job_categories_seed.sql`.
3. Project settings → API: copy the URL, the `anon` key and the `service_role` key into `.env.local`. **The service-role key is a secret.** Never put it in code, chat or a `NEXT_PUBLIC_` variable.
4. Authentication → Providers: keep Email enabled; **turn off "Allow new users to sign up"** so nobody can self-register.
5. Create the first Super Admin (see section 3).
6. Storage: confirm buckets `application-cvs` (private) and `site-media` (public) exist (the migration creates them).

## 3. Create the first Super Admin

Authentication → Users → *Add user* (set an email and strong password, tick auto-confirm). Copy the user's UUID, then in the SQL editor:

```sql
insert into public.admin_profiles (user_id, full_name, role)
values ('<the user uuid>', 'Full Name', 'super_admin');
```

Sign in at `/admin/login`. Further staff are added from **Admin → Users**.

## 4. Email (Resend)

1. Create a Resend account, add and verify the sending domain (DNS records) once the domain is chosen.
2. Set `RESEND_API_KEY`, `EMAIL_FROM` (an address on the verified domain) and `RECRUITMENT_NOTIFICATION_EMAIL` (the inbox that receives new applications and enquiries).
3. Until then, saves still work; emails are recorded as `failed` in `email_events` and nothing is lost.

## 5. Deploy on Vercel

1. Push `risrash-web` to a GitHub repository. If the repo root is the project folder `RISRASH`, set Vercel's **Root Directory** to `risrash-web`.
2. Import the repo in Vercel. Framework: Next.js (auto).
3. Add every variable from `.env.example` separately for **Preview** and **Production** (use the Development Supabase project for Preview).
4. `STATUS_LOOKUP_SIGNING_SECRET`: generate with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`.
5. Deploy. Check `/`, `/careers`, `/contact`, then `/admin/login`.

## 6. Connect the domain

Vercel → Project → Domains → add the domain → follow the DNS instructions at the registrar. Wait for HTTPS. Then set `NEXT_PUBLIC_SITE_URL` to the final `https://` address and redeploy (used for canonical URLs, the sitemap and status-link emails). Add the domain to Resend and Google Search Console.

## 7. Architecture notes

- **Public pages** are Server Components. Services, settings and articles are read through cached functions (`lib/content.ts`, `lib/posts.ts`) and refreshed when an admin saves.
- **Sensitive writes** (applications, enquiries, admin actions) go through server actions using the service-role client in `lib/supabase/admin.ts` (`server-only`). The browser never gets that key.
- **Who can do what** is defined once in `lib/permissions.ts` and enforced by `requireAdmin(permission)` at the top of every admin page, action and route handler. Hiding a menu item is not security.
- **Row Level Security** is on for every table as a second layer (see the migration).
- **Uploads:** CVs go to the private bucket under `applications/<uuid>/<random>.<ext>`; the file's real signature is checked. Admins open CVs only through `/admin/cv/<id>`, which checks the role, writes an audit entry, then issues a 60-second signed link.
- **Vercel body limit:** server actions are limited to about 4.5 MB, so CVs are capped at 4 MB. For 5 MB or larger, switch to direct browser-to-Supabase signed uploads.

## 8. Known limits (see TODO.md)

- The rate limiter is in memory (per server instance). Move to a shared store (for example Upstash Redis) and add CAPTCHA before launch.
- RLS policies are written but must be tested against a real Supabase project.
- Editable "Pages" (CMS) are not built; page copy lives in code.
- No malware scanning of CVs yet.
