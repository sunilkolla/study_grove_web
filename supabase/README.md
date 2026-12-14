# Supabase (Phase 7)

## Environment variables

Copy into `.env.local` (never commit):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

Optional local fallback without a project:

```bash
STUDYGROVE_MOCK_AUTH=1
```

Uses the dev cookie gate instead of Supabase Auth.

## Database setup

1. Create a Supabase project.
2. Enable **Email** and **Google** auth providers.
3. Add redirect URL: `http://localhost:3000/auth/callback` (and production URL).
4. Run SQL in `migrations/001_initial_schema.sql` via the SQL editor or Supabase CLI.

## Auth flow

- Middleware refreshes the session on study routes.
- OAuth returns to `app/auth/callback/route.ts`.
- First login runs `ensureUserDataSeeded` (mock tasks, trees, flashcard reviews, academic plan).

## Data layer

When Supabase is configured, services persist via Postgres + RLS. Without it, `mockSessionStore` backs local demos.