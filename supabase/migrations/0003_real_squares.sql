-- Real square labels (letter+number, e.g. K17) and bonus squares; allow more than 365 rows.
alter table public.squares drop constraint squares_number_check;
alter table public.squares add column label text unique;
alter table public.squares add column bonus boolean not null default false;
