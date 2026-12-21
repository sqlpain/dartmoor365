# Dartmoor 365

Companion app (web, iOS, Android) for the book *Dartmoor 365*. One Expo (React Native) codebase, Supabase backend.

## Setup
1. The Supabase project `dartmoor365` (eu-west-2) has the scaffold migrations and the placeholder seed applied. Still to apply: `supabase/migrations/0003_real_squares.sql`, then the regenerated `supabase/seed.sql` (it overwrites the placeholders). For a fresh project, run `supabase/migrations/*.sql` then `supabase/seed.sql`.
2. `cp .env.example .env` and fill in the project URL and publishable key.
3. `npm install && npx expo start` (press `w` for web).

## Squares data
- `data/site-refs.csv`: one public reference point per square (input).
- `scripts/build_squares.py` (needs `pyproj`): builds `data/squares.json`, `data/squares.geojson` and `supabase/seed.sql`.
- The one-mile grid origin comes from the community "DARTMOOR 365 Reconciled v5" sheet (not the book's own grid), so edges are approximate. The layout (23 columns 1-23, rows A-X) and which cells exist were checked against Ian's map screenshots (`data/book-map-cells.json`): 366 grid squares plus bonus squares B18, K21, P1 outside the grid. The book says 365, so one square is still to be confirmed.
- Summaries in `squares.summary` are empty until the original summaries are loaded.

## Privacy
Photos live in a private bucket; row-level security shows public photos to everyone and private ones only to the owner. Images are served via signed URLs.

## Map
Set `EXPO_PUBLIC_MAPBOX_TOKEN` (a public `pk.` token) in `.env`. The map is Mapbox GL JS in an iframe (web) or WebView (iOS/Android) and draws `src/lib/squares-geo.json` (a copy of `data/squares.geojson`; keep in sync when rebuilding). Without a token the home screen falls back to a plain grid.

## Facilities (car parks, toilets, pubs, cafes, tors)
- `python3 scripts/fetch_facilities.py` pulls car parks, toilets, pubs and cafes from OpenStreetMap via Overpass and writes `data/facilities.json`, a bundled copy `src/lib/facilities.json` and `supabase/facilities_seed.sql`. Run it, commit the output, then apply migration `0007_facilities.sql` and the seed.
- `python3 scripts/build_tors.py "<Log Book xlsx>"` builds `data/tors.json` (315 tors with grid refs and what3words from the community log book sheet) plus `supabase/tors_seed.sql`.
- Each square page lists the 3 nearest of each facility kind (straight-line distance from the square centre, Directions link, what3words when known) and tors within about 1.2 km. The map shows car parks as blue dots.
- what3words for car parks is empty until a what3words API key is used to fill it; never commit the key.

## Mobile apps (iOS and Android)

The same Expo codebase builds the website and the native apps (bundle id / package `uk.co.dartmoor365.app`).
Build and submit with EAS: `npx eas-cli@latest build --platform all --profile production`, then
`npx eas-cli@latest submit --platform ios|android`. Set the real store URLs in `src/lib/app-links.ts`
and the Mapbox/Supabase `EXPO_PUBLIC_*` values as EAS environment variables.
