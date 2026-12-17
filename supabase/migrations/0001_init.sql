-- Dartmoor 365 initial schema

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table public.squares (
  number int primary key check (number between 1 and 365),
  name text not null,
  grid_ref text,
  col int not null,
  row int not null,
  lat double precision not null,
  lng double precision not null,
  summary text not null default ''   -- original summary written for this app, not book text
);

create table public.visits (
  user_id uuid not null references auth.users(id) on delete cascade,
  square_number int not null references public.squares(number),
  visited_on date not null default current_date,
  created_at timestamptz not null default now(),
  primary key (user_id, square_number)
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  square_number int not null references public.squares(number),
  storage_path text not null,
  caption text,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.photos (square_number) where is_public;
create index on public.photos (user_id);

-- create a profile on signup
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row level security
alter table public.profiles enable row level security;
alter table public.squares enable row level security;
alter table public.visits enable row level security;
alter table public.photos enable row level security;

create policy "squares readable by all" on public.squares for select using (true);

create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own visits" on public.visits for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "public photos readable by all" on public.photos for select using (is_public);
create policy "own photos read" on public.photos for select to authenticated using (user_id = (select auth.uid()));
create policy "own photos insert" on public.photos for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own photos update" on public.photos for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own photos delete" on public.photos for delete to authenticated using (user_id = (select auth.uid()));

-- Storage: one private bucket; objects stored at <user_id>/<file>.
-- Public photos are served via signed URLs, which the app requests only for rows RLS lets it see.
insert into storage.buckets (id, name, public) values ('photos', 'photos', false) on conflict do nothing;

create policy "owner uploads" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- read: owner, or any object whose photos row is public
create policy "read own or public" on storage.objects for select
  using (bucket_id = 'photos' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (select 1 from public.photos p where p.storage_path = name and p.is_public)));
