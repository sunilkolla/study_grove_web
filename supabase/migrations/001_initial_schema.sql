-- StudyGrove Phase 7: profiles, tasks, flashcard reviews, forest, academic plan

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  year_group text not null default 'Year 10',
  exam_board text not null default 'AQA',
  school text not null default '',
  avatar_url text,
  daily_streak int not null default 5,
  longest_streak int not null default 14,
  total_xp int not null default 0,
  level int not null default 1,
  xp_for_next_level int not null default 1000,
  current_level_xp int not null default 0,
  target_daily_focus_mins int not null default 45,
  today_focus_mins int not null default 0,
  today_questions_solved int not null default 0,
  target_daily_questions int not null default 20,
  accuracy_today int not null default 85,
  forest_trees_count int not null default 0,
  subscription_tier text not null default 'FREE'
    check (subscription_tier in ('FREE', 'PRO')),
  data_seeded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tasks (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null,
  due_date date not null,
  due_date_label text not null,
  is_completed boolean not null default false,
  priority text,
  source text not null default 'manual',
  kind text not null default 'custom',
  topic_node_id text,
  planned_minutes int,
  week_of date,
  term_id text,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.flashcard_reviews (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  flashcard_id text not null,
  box_number int not null default 1,
  ease_factor numeric not null default 2.5,
  interval_days int not null default 0,
  next_review_date date not null,
  primary key (user_id, flashcard_id)
);

create table public.forest_trees (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  species text not null,
  duration_minutes int not null,
  completed_at text not null,
  xp_earned int not null,
  subject text,
  grove_bucket text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.academic_year_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  year_label text not null,
  year_group text not null,
  exam_board text not null,
  term_goals jsonb not null default '[]',
  milestones jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.flashcard_reviews enable row level security;
alter table public.forest_trees enable row level security;
alter table public.academic_year_plans enable row level security;

create policy profiles_select_own on public.profiles
  for select using (auth.uid() = id);
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id);
create policy profiles_insert_own on public.profiles
  for insert with check (auth.uid() = id);

create policy tasks_all_own on public.tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy flashcard_reviews_all_own on public.flashcard_reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy forest_trees_all_own on public.forest_trees
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy academic_year_plans_all_own on public.academic_year_plans
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, year_group, exam_board, school)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'year_group', 'Year 10'),
    coalesce(new.raw_user_meta_data->>'exam_board', 'AQA'),
    coalesce(new.raw_user_meta_data->>'school', 'St. Dunstan Academy')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- API roles (required when creating tables via SQL; Table Editor adds these automatically)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.tasks to authenticated;
grant select, insert, update, delete on table public.flashcard_reviews to authenticated;
grant select, insert, update, delete on table public.forest_trees to authenticated;
grant select, insert, update, delete on table public.academic_year_plans to authenticated;