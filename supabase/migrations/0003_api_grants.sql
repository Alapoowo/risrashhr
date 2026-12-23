-- Explicit Data API grants, so the app works whether or not the project's
-- "Grant API access to new tables automatically" option is on.
-- Row Level Security (migration 0001) still decides which rows each role can see:
-- tables with no anon policy return nothing to anonymous visitors.

grant usage on schema public to anon, authenticated, service_role;

grant select on all tables in schema public to anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;

-- Same rules for tables added later by this role.
alter default privileges in schema public grant select on tables to anon, authenticated;
alter default privileges in schema public grant all on tables to service_role;
