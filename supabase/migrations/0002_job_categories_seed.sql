-- Starter job categories drawn from the roles named in the company profile. Editable by admins. No jobs are seeded.
insert into public.job_categories (name, slug, sort_order) values
  ('Education & Training', 'education-training', 1),
  ('Healthcare', 'healthcare', 2),
  ('Retail, Cashiers & Hospitality', 'retail-hospitality', 3),
  ('Administration & Secretarial', 'administration-secretarial', 4),
  ('Drivers & Logistics', 'drivers-logistics', 5),
  ('Security & Facility Support', 'security-facility', 6),
  ('Fuel Stations & Energy', 'fuel-energy', 7),
  ('Graduate & NYSC Opportunities', 'graduate-nysc', 8),
  ('Other', 'other', 99)
on conflict (slug) do nothing;
