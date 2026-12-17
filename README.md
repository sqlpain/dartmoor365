# Dartmoor 365

Companion app (web, iOS, Android) for the book *Dartmoor 365*. One Expo (React Native) codebase, Supabase backend.

## Setup
<<<<<<< HEAD
1. Create a Supabase project, then run `supabase/migrations/0001_init.sql`, `0003_real_squares.sql` and `supabase/seed.sql`.
=======
1. The Supabase project `dartmoor365` (eu-west-2) already has the migrations and placeholder seed applied. For a fresh project, run `supabase/migrations/*.sql` then `supabase/seed.sql`.
>>>>>>> origin/claude/project-thread-1euop4
2. `cp .env.example .env` and fill in the project URL and publishable key.
3. `npm install && npx expo start` (press `w` for web).

## Squares data
- `data/site-refs.csv`: one public reference point per square (input).
- `scripts/build_squares.py` (needs `pyproj`): builds `data/squares.json`, `data/squares.geojson` and `supabase/seed.sql`.
- The one-mile grid origin is **fitted** from those points, not taken from the book, so edges are approximate. The layout (23 columns 1-23, rows A-X) and which cells exist were checked against Ian's map screenshots (`data/book-map-cells.json`): 366 grid squares plus bonus squares B18, K21, P1 outside the grid. The book says 365, so one square is still to be confirmed.
- Summaries in `squares.summary` are empty until the original summaries are loaded.

## Privacy
Photos live in a private bucket; row-level security shows public photos to everyone and private ones only to the owner. Images are served via signed URLs.
