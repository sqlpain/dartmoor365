-- Profiles (avatar, public display name), photo reporting/hiding, progress helper.

-- Profiles: display name + avatar are public (uploader names on public photos).
alter table public.profiles add column avatar_path text;
drop policy "own profile read" on public.profiles;
create policy "profiles readable by all" on public.profiles for select using (true);
alter table public.profiles add constraint display_name_len
  check (display_name is null or char_length(display_name) between 1 and 40);

-- Avatars live in a small public bucket, objects at <user_id>/avatar-<ts>.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('avatars', 'avatars', true, 1048576, array['image/jpeg','image/png','image/webp'])
  on conflict do nothing;
create policy "avatar owner insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatar owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Moderation: any signed-in user can report a public photo; 3 distinct reports auto-hide it.
alter table public.photos add column hidden boolean not null default false;
-- Owners may edit caption/visibility only; hidden is controlled by moderation.
revoke update on public.photos from authenticated;
grant update (caption, is_public) on public.photos to authenticated;

drop policy "public photos readable by all" on public.photos;
create policy "public photos readable by all" on public.photos for select using (is_public and not hidden);

drop policy "read own or public" on storage.objects;
create policy "read own or public" on storage.objects for select
  using (bucket_id = 'photos' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (select 1 from public.photos p where p.storage_path = name and p.is_public and not p.hidden)));

create table public.photo_reports (
  photo_id uuid not null references public.photos(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  primary key (photo_id, reporter_id)
);
alter table public.photo_reports enable row level security;
create policy "report as self" on public.photo_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy "see own reports" on public.photo_reports for select to authenticated
  using (reporter_id = (select auth.uid()));

create function public.auto_hide_reported() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.photo_reports where photo_id = new.photo_id) >= 3 then
    update public.photos set hidden = true where id = new.photo_id;
  end if;
  return new;
end $$;
revoke execute on function public.auto_hide_reported() from public, anon, authenticated;
create trigger on_photo_report after insert on public.photo_reports
  for each row execute function public.auto_hide_reported();
-- To unhide after review (dashboard/SQL): update public.photos set hidden=false where id=...;
