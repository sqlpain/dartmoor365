# Dartmoor 365

Companion app (web, iOS, Android) for the book *Dartmoor 365*. One Expo (React Native) codebase, Supabase backend.

## Setup
1. Create a Supabase project, then run `supabase/migrations/0001_init.sql` and `supabase/seed.sql` (SQL editor or `supabase db push`).
2. `cp .env.example .env` and fill in the project URL and publishable key.
3. `npm install && npx expo start` (press `w` for web).

## Notes
- `supabase/seed.sql` holds **placeholder** squares (a generated grid, not the book's real squares) and empty summaries. Replace with the real list and original summaries.
- Privacy: photos live in a private bucket; row-level security shows public photos to everyone and private ones only to the owner. Images are served via signed URLs.
