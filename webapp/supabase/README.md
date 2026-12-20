# Supabase

No live project exists yet. Once one is created:

1. `supabase link --project-ref <ref>` (or paste the SQL files below straight into the SQL Editor, in order).
2. `supabase db push` to apply `migrations/` in order.
3. Enable Email and Google sign-in under Authentication → Providers.
4. Copy the project URL + anon key into `webapp/.env.local` (see `.env.example`).

`profiles` holds every member's full record; `public_profiles` is a view exposing only
the fields that are safe to show to other members (first name, photo, computed age,
interests, languages, bio, etc.) — `dob`, `whatsapp`, `why_joined`, `hoping_to_meet`,
and `sensitive_answer` never leave a member's own row. See the comments in
`migrations/20270101000001_profiles.sql` for how that split is enforced.
