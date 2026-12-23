-- Risrash HR Investment Ltd: core schema, RLS and storage.
-- Apply in the Supabase SQL editor or with `supabase db push`.
-- Public visitors never read applications, enquiries, notes or audit logs directly:
-- sensitive writes go through server code using the service-role key.

create extension if not exists pgcrypto;

-- ---------- helpers ----------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- ---------- admin_profiles ----------
create table public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  role text not null check (role in ('super_admin','recruitment_admin','content_admin','enquiry_admin','reviewer')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_admin_profiles_updated before update on public.admin_profiles for each row execute function public.set_updated_at();

-- role helpers (security definer so policies can use them without recursion)
create or replace function public.admin_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.admin_profiles where user_id = auth.uid() and is_active
$$;
create or replace function public.has_role(roles text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.admin_role() = any(roles), false)
$$;

-- ---------- job_categories ----------
create table public.job_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_job_categories_updated before update on public.job_categories for each row execute function public.set_updated_at();

-- ---------- jobs ----------
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.job_categories(id),
  title text not null check (char_length(title) between 3 and 160),
  slug text not null unique,
  location text not null,
  employment_type text check (employment_type in ('full-time','part-time','contract','temporary','internship')),
  work_mode text check (work_mode in ('on-site','hybrid','remote','not specified')),
  summary text not null,
  description text not null,
  responsibilities text[] not null default '{}',
  requirements text[] not null default '{}',
  qualifications text[] not null default '{}',
  application_instructions text,
  status text not null default 'draft' check (status in ('draft','published','paused','closed','archived')),
  published_at timestamptz,
  application_deadline timestamptz,
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jobs_status_published_idx on public.jobs (status, published_at desc);
create index jobs_category_status_idx on public.jobs (category_id, status);
create index jobs_deadline_idx on public.jobs (application_deadline);
create trigger trg_jobs_updated before update on public.jobs for each row execute function public.set_updated_at();

-- ---------- applications ----------
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id),
  reference_code text not null unique,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) between 7 and 20),
  location text,
  highest_qualification text,
  experience_summary text check (char_length(experience_summary) <= 4000),
  cover_note text check (char_length(cover_note) <= 4000),
  cv_storage_path text not null,
  cv_original_filename text,
  cv_mime_type text,
  cv_size_bytes bigint check (cv_size_bytes >= 0),
  status text not null default 'received' check (status in ('received','under_review','shortlisted','interview','assessment','offer','hired','not_selected','withdrawn')),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  consent_version text not null,
  consented_at timestamptz not null,
  idempotency_key text unique
);
create index applications_job_idx on public.applications (job_id, submitted_at desc);
create index applications_status_idx on public.applications (status, submitted_at desc);
create index applications_email_idx on public.applications (lower(email));
-- one active application per person per job
create unique index applications_one_active_per_job on public.applications (job_id, lower(email)) where status <> 'withdrawn';
create trigger trg_applications_updated before update on public.applications for each row execute function public.set_updated_at();

create table public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  old_status text,
  new_status text not null,
  changed_by uuid references auth.users(id),
  change_note text,
  created_at timestamptz not null default now()
);
create index status_history_app_idx on public.application_status_history (application_id, created_at desc);

create table public.application_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  author_id uuid not null references auth.users(id),
  note text not null check (char_length(note) between 1 and 4000),
  created_at timestamptz not null default now()
);

-- ---------- enquiries ----------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  enquiry_type text not null check (enquiry_type in ('general','employer_request','training','service')),
  name text not null check (char_length(name) between 2 and 120),
  organisation_name text check (char_length(organisation_name) <= 200),
  email text check (char_length(email) <= 254),
  phone text check (char_length(phone) <= 20),
  organisation_type text,
  service_requested text,
  staff_count integer check (staff_count is null or staff_count >= 0),
  roles_required text check (char_length(roles_required) <= 2000),
  location text,
  preferred_start_date date,
  message text not null check (char_length(message) between 10 and 4000),
  status text not null default 'new' check (status in ('new','in_progress','responded','closed')),
  assigned_to uuid references auth.users(id),
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (email is not null or phone is not null)
);
create index enquiries_status_idx on public.enquiries (status, created_at desc);
create index enquiries_type_idx on public.enquiries (enquiry_type, created_at desc);
create trigger trg_enquiries_updated before update on public.enquiries for each row execute function public.set_updated_at();

-- ---------- CMS ----------
create table public.cms_pages (
  id uuid primary key default gen_random_uuid(),
  title text not null, slug text not null unique,
  content jsonb not null default '{}',
  status text not null default 'draft' check (status in ('draft','published')),
  seo_title text, seo_description text,
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create trigger trg_cms_pages_updated before update on public.cms_pages for each row execute function public.set_updated_at();

create table public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null, slug text not null unique,
  short_description text not null,
  body jsonb not null default '{}',
  icon_key text, image_path text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  seo_title text, seo_description text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create trigger trg_services_updated before update on public.services for each row execute function public.set_updated_at();

create table public.cms_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null, slug text not null unique,
  excerpt text,
  body jsonb not null default '{}',
  featured_image_path text,
  author_id uuid references auth.users(id),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  seo_title text, seo_description text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index cms_posts_status_idx on public.cms_posts (status, published_at desc);
create trigger trg_cms_posts_updated before update on public.cms_posts for each row execute function public.set_updated_at();

-- ---------- settings, audit, email ----------
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  company_name text, tagline text, rc_number text,
  phone text, alternate_phone text, email text, address text, whatsapp_number text,
  social_links jsonb not null default '{}',
  brand_tokens jsonb not null default '{}',
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}', -- never include applicant PII or CV contents
  ip_hash text,
  created_at timestamptz not null default now()
);
create index audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);

create table public.email_events (
  id uuid primary key default gen_random_uuid(),
  related_entity_type text, related_entity_id uuid,
  recipient_hash text, template_key text, provider_message_id text,
  status text not null default 'queued' check (status in ('queued','sent','failed')),
  failure_reason text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create trigger trg_email_events_updated before update on public.email_events for each row execute function public.set_updated_at();

-- ---------- RLS ----------
alter table public.admin_profiles enable row level security;
alter table public.job_categories enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.application_status_history enable row level security;
alter table public.application_notes enable row level security;
alter table public.enquiries enable row level security;
alter table public.cms_pages enable row level security;
alter table public.services enable row level security;
alter table public.cms_posts enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.email_events enable row level security;

-- admin_profiles: read own row; only super_admin manages. (Role changes go through trusted server code.)
create policy admin_profiles_self_read on public.admin_profiles for select to authenticated using (user_id = auth.uid());
create policy admin_profiles_super_all on public.admin_profiles for all to authenticated
  using (public.has_role(array['super_admin'])) with check (public.has_role(array['super_admin']));

-- job_categories
create policy categories_public_read on public.job_categories for select to anon, authenticated using (is_active);
create policy categories_admin_write on public.job_categories for all to authenticated
  using (public.has_role(array['super_admin','recruitment_admin'])) with check (public.has_role(array['super_admin','recruitment_admin']));

-- jobs: public sees only open published jobs
create policy jobs_public_read on public.jobs for select to anon, authenticated
  using (status = 'published' and (application_deadline is null or application_deadline > now()));
create policy jobs_admin_read on public.jobs for select to authenticated using (public.has_role(array['super_admin','recruitment_admin','reviewer']));
create policy jobs_admin_write on public.jobs for all to authenticated
  using (public.has_role(array['super_admin','recruitment_admin'])) with check (public.has_role(array['super_admin','recruitment_admin']));

-- applications: no public access at all
create policy applications_admin_read on public.applications for select to authenticated using (public.has_role(array['super_admin','recruitment_admin']));
create policy applications_admin_update on public.applications for update to authenticated
  using (public.has_role(array['super_admin','recruitment_admin'])) with check (public.has_role(array['super_admin','recruitment_admin']));
create policy history_admin_read on public.application_status_history for select to authenticated using (public.has_role(array['super_admin','recruitment_admin']));
create policy notes_admin_read on public.application_notes for select to authenticated using (public.has_role(array['super_admin','recruitment_admin']));
create policy notes_admin_insert on public.application_notes for insert to authenticated
  with check (public.has_role(array['super_admin','recruitment_admin']) and author_id = auth.uid());

-- enquiries: no public access
create policy enquiries_admin_read on public.enquiries for select to authenticated using (public.has_role(array['super_admin','enquiry_admin','recruitment_admin']));
create policy enquiries_admin_update on public.enquiries for update to authenticated
  using (public.has_role(array['super_admin','enquiry_admin'])) with check (public.has_role(array['super_admin','enquiry_admin']));

-- CMS: public reads published content only
create policy pages_public_read on public.cms_pages for select to anon, authenticated using (status = 'published');
create policy pages_admin_all on public.cms_pages for all to authenticated
  using (public.has_role(array['super_admin','content_admin'])) with check (public.has_role(array['super_admin','content_admin']));
create policy services_public_read on public.services for select to anon, authenticated using (is_published);
create policy services_admin_all on public.services for all to authenticated
  using (public.has_role(array['super_admin','content_admin'])) with check (public.has_role(array['super_admin','content_admin']));
create policy posts_public_read on public.cms_posts for select to anon, authenticated using (status = 'published' and published_at <= now());
create policy posts_admin_all on public.cms_posts for all to authenticated
  using (public.has_role(array['super_admin','content_admin'])) with check (public.has_role(array['super_admin','content_admin']));

-- site_settings holds only public-safe values; super_admin writes
create policy settings_public_read on public.site_settings for select to anon, authenticated using (true);
create policy settings_super_write on public.site_settings for all to authenticated
  using (public.has_role(array['super_admin'])) with check (public.has_role(array['super_admin']));

-- audit + email events: super_admin read; inserts only via service role (bypasses RLS)
create policy audit_super_read on public.audit_logs for select to authenticated using (public.has_role(array['super_admin']));
create policy email_events_super_read on public.email_events for select to authenticated using (public.has_role(array['super_admin']));

-- ---------- storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('application-cvs', 'application-cvs', false, 5242880,
   array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('site-media', 'site-media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
-- application-cvs: no policies = no client access. Server uses the service role and issues short-lived signed URLs after a role check.
create policy site_media_public_read on storage.objects for select to anon, authenticated using (bucket_id = 'site-media');
create policy site_media_content_write on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and public.has_role(array['super_admin','content_admin']));
create policy site_media_content_delete on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and public.has_role(array['super_admin','content_admin']));

-- ---------- seed (verified company facts; no fake jobs/applications) ----------
insert into public.site_settings (id, company_name, tagline, rc_number, phone, alternate_phone, email, address)
values (1, 'Risrash HR Investment Ltd', 'Your Growth Is Our Business.', '10021500', '+234 901 916 4441', '09019174441',
        'risrashhrinvestment@gmail.com', 'Ikare-Akoko, Akoko North East LGA, Ondo State, Nigeria')
on conflict (id) do nothing;

insert into public.services (title, slug, short_description, icon_key, sort_order) values
 ('Staffing & Recruitment','staffing-recruitment','We source, screen, interview, verify and place qualified staff for organisations.','UserSearch',1),
 ('Human Capital Development','human-capital-development','We help organisations develop their staff and plan for the future.','TrendingUp',2),
 ('Training & Capacity Building','training-capacity-building','Training that improves staff performance, delivered to fit your organisation.','GraduationCap',3),
 ('HR Consultancy & Outsourcing','hr-consultancy-outsourcing','We set up your HR function and can manage staff on your behalf.','ClipboardList',4),
 ('Online HR Solutions','online-hr-solutions','HR support for organisations and individuals anywhere in Nigeria and beyond.','Laptop',5),
 ('Concession & General Contract','concession-general-contract','Concession services and general contracts for government-owned and private establishments, companies and industries.','Handshake',6),
 ('Business Advisory & Consultancy','business-advisory-consultancy','Advice for business owners on how to structure, manage and grow for long-term success.','Lightbulb',7),
 ('Graduate & NYSC Placement Support','graduate-nysc-placement-support','Support for fresh graduates and Corps Members to get job-ready and placed.','Compass',8)
on conflict (slug) do nothing;
