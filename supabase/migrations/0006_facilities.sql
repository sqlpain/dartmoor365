-- Car parks, public toilets, pubs and cafes (OpenStreetMap, ODbL) and tors with what3words (from the community log book).
-- Public reference data: readable by everyone, written only with the service role.
create table public.facilities (
  osm_id text primary key,
  kind text not null check (kind in ('car_park', 'toilets', 'pub', 'cafe')),
  name text,
  lat double precision not null,
  lng double precision not null,
  fee text,
  capacity int,
  operator text,
  opening_hours text,
  wheelchair text,
  w3w text,          -- what3words address without the leading ///, filled via scripts/add_w3w.py
  updated_at timestamptz not null default now()
);
create index on public.facilities (kind);

create table public.tors (
  grid_ref text primary key,
  name text not null,
  lat double precision not null,
  lng double precision not null,
  w3w text
);

alter table public.facilities enable row level security;
alter table public.tors enable row level security;
create policy "facilities are public" on public.facilities for select using (true);
create policy "tors are public" on public.tors for select using (true);
