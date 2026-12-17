-- Suggested walks drawn from published sources. Content is loaded by supabase/seed_walks.sql.
-- Numbered after 0005 (profiles/moderation, PR #7).
create table public.walks (
  id text primary key,
  name text not null,
  summary text not null,
  source text not null,
  source_url text not null,
  distance_km numeric,
  difficulty text check (difficulty in ('easy', 'moderate', 'hard')),
  start_name text,
  start_ref text
);
create table public.walk_squares (
  walk_id text not null references public.walks(id) on delete cascade,
  square_number int not null references public.squares(number) on delete cascade,
  basis text not null check (basis in ('waypoint', 'line-between-waypoints')),
  primary key (walk_id, square_number)
);
create index walk_squares_square_idx on public.walk_squares (square_number);
alter table public.walks enable row level security;
alter table public.walk_squares enable row level security;
create policy "walks readable by all" on public.walks for select using (true);
create policy "walk squares readable by all" on public.walk_squares for select using (true);
