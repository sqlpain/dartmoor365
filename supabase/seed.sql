-- PLACEHOLDER seed: a generated 1-mile grid (23x21) around Dartmoor's centre, keeping the 365 cells
-- nearest the middle. NOT the book's actual squares; replace with real squares and summaries.
insert into public.squares (number, name, col, row, lat, lng, summary)
select row_number() over (order by r, c), 'Square ' || row_number() over (order by r, c), c, r,
  round((50.57 + (10 - r) * 0.01449)::numeric, 5), round((-3.95 + (c - 11) * 0.01449 / cos(radians(50.57)))::numeric, 5), ''
from (
  select c, r from generate_series(0, 22) c, generate_series(0, 20) r
  order by sqrt(power((c - 11) / 11.5, 2) + power((r - 10) / 10.5, 2)), r, c
  limit 365
) k
on conflict (number) do nothing;
