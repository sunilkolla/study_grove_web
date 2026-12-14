-- Run after 001_initial_schema.sql if profiles stay empty after login.
-- SQL-created tables need grants for Supabase API roles (anon / authenticated).

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.tasks to authenticated;
grant select, insert, update, delete on table public.flashcard_reviews to authenticated;
grant select, insert, update, delete on table public.forest_trees to authenticated;
grant select, insert, update, delete on table public.academic_year_plans to authenticated;

-- Backfill profiles for existing auth users (e.g. signed in before migration or before grants).
insert into public.profiles (id, name, year_group, exam_board, school)
select
  u.id,
  coalesce(
    nullif(trim(u.raw_user_meta_data->>'name'), ''),
    nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
    split_part(coalesce(u.email, ''), '@', 1),
    ''
  ),
  coalesce(u.raw_user_meta_data->>'year_group', 'Year 10'),
  coalesce(u.raw_user_meta_data->>'exam_board', 'AQA'),
  coalesce(u.raw_user_meta_data->>'school', 'St. Dunstan Academy')
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);