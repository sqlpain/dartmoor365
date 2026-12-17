-- Summary fields per square. Content is loaded by supabase/seed_summaries.sql.
alter table public.squares add column title text;
alter table public.squares add column confidence text check (confidence in ('verified', 'inferred', 'guess'));
alter table public.squares add column summary_status text check (summary_status in ('draft', 'reviewed'));
