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
5. If you already ran `001` before grants were added, also run `migrations/002_api_grants_and_profile_backfill.sql`.
6. Run `migrations/003_practice_questions.sql` for the live question bank + admin flags.
7. If seed fails with **permission denied for table practice_questions**, run `migrations/004_practice_questions_service_role_grant.sql`.

### Question bank (Postgres)

1. After `003`, set `profiles.is_content_admin = true` for your user.
2. Seed from the repo bank: `npm run seed:questions` (needs `SUPABASE_SERVICE_ROLE_KEY`).
3. Upload more via **`/admin/questions`** (JSON array → draft → Publish).
4. Students see **reviewed** items only; **New (N)** on Question Bank when you publish after their last visit.

## Auth flow

- Middleware refreshes the session on study routes.
- OAuth returns to `app/auth/callback/route.ts`.
- First login runs `ensureUserDataSeeded` (mock tasks, trees, flashcard reviews, academic plan).

## Data layer

When Supabase is configured, services persist via Postgres + RLS. Without it, `mockSessionStore` backs local demos.

## Troubleshooting

### Logged in but no `profiles` row

Common causes:

1. **Missing table grants** — Tables created only via SQL need `GRANT` for the `authenticated` role. Run `002_api_grants_and_profile_backfill.sql` (it also backfills profiles from `auth.users`).
2. **User existed before migration** — The `on_auth_user_created` trigger does not run for old accounts; `002` backfill fixes that.
3. **Confirm in dashboard** — **Authentication → Users** (copy UUID) → **Table Editor → profiles** (filter by `id`).

After running `002`, log out and log in again so `ensureUserDataSeeded` can set `data_seeded` and insert tasks/trees/reviews.