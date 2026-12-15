-- Practice question bank (live) + content admin + "new since" watermark

alter table public.profiles
  add column if not exists is_content_admin boolean not null default false;

alter table public.profiles
  add column if not exists questions_bank_seen_at timestamptz;

create table if not exists public.practice_questions (
  id text primary key,
  status text not null default 'draft'
    check (status in ('draft', 'reviewed')),
  year_group text not null,
  subject text not null,
  exam_board text not null,
  topic_code text not null,
  payload jsonb not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists practice_questions_reviewed_lookup
  on public.practice_questions (status, reviewed_at desc)
  where status = 'reviewed';

create index if not exists practice_questions_filters
  on public.practice_questions (year_group, exam_board, subject, status);

alter table public.practice_questions enable row level security;

drop policy if exists practice_questions_select_reviewed on public.practice_questions;
create policy practice_questions_select_reviewed on public.practice_questions
  for select to authenticated
  using (status = 'reviewed');

drop policy if exists practice_questions_admin_all on public.practice_questions;
create policy practice_questions_admin_all on public.practice_questions
  for all to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_content_admin = true
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_content_admin = true
    )
  );

grant select, insert, update, delete on table public.practice_questions to authenticated;
grant select, insert, update, delete on table public.practice_questions to service_role;