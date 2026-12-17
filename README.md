# Dartmoor 365

Companion app (web, iOS, Android) for the book *Dartmoor 365*. One Expo (React Native) codebase, Supabase backend.

## Setup
1. The Supabase project `dartmoor365` (eu-west-2) already has the migrations and placeholder seed applied. For a fresh project, run `supabase/migrations/*.sql` then `supabase/seed.sql`.
2. `cp .env.example .env` and fill in the project URL and publishable key.
3. `npm install && npx expo start` (press `w` for web).

## Notes
- `supabase/seed.sql` holds **placeholder** squares (a generated grid, not the book's real squares) and empty summaries. Replace with the real list and original summaries.
- Privacy: photos live in a private bucket; row-level security shows public photos to everyone and private ones only to the owner. Images are served via signed URLs.
