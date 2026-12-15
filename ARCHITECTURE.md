# StudyGrove architecture notes

## Study route content width

Signed-in pages render inside `AppShellClient` `<main>` (full flexible column). Use [`StudyPageFrame`](components/layout/StudyPageFrame.tsx) / `STUDY_PAGE_CLASS` (`w-full space-y-6`) on hub roots so `/dashboard`, `/focus`, `/schedule`, `/flashcards`, and `/quizzes` share the same edges.

Do **not** put `max-w-*` + `mx-auto` on whole-page wrappers. Local caps (`max-w-sm` on modals, `max-w-xl` on hero subtitles) are fine. **Profile** (`/profile`) uses full-width frame with an inner `max-w-2xl` column for the form only.

## Schedule (`/schedule`)

Behavior-driven revision UI — defaults to **Today** so students are not dropped into dense year grids.

| Component | Role |
|-----------|------|
| `SchedulePage.tsx` | Client orchestrator: tab state (`?tab=today\|week\|syllabus`), tasks sync, pin/practice wiring |
| `ScheduleHeader.tsx` | Emerald banner, streak copy, optional exam countdown pill, segmented tabs |
| `TodayQueue.tsx` | Max 3 bite-sized cards (current, rescue, focus) with swap / snooze |
| `SubjectTopicPicker.tsx` | Subject → topic → subtopic on Today tab |
| `WeekPlannerView.tsx` | 7-day rhythm strip + week task list; **Plan my week** seeds balanced tasks |
| `SyllabusBrowserView.tsx` | Searchable mastery checklist under Syllabus tab |
| `QuickPracticeModal.tsx` | In-flow mini-quiz from cards, picker, or syllabus |

**Data**

- `data/gcseSyllabus.ts` — canonical curriculum (Physics topics 1–4, other subjects).
- `data/mockCurriculum.ts` — schedule-facing helpers (mastery labels, counts).
- `data/mockSchedule.ts` — today queue defaults, swap pool, week rhythm, plan-my-week drafts, exam countdown persistence.

**Integration**

- Tasks: `services/taskService.ts` (`createTask`, `toggleTaskCompletion`).
- Pin / practice hub: `hooks/useStudyTopicSelection`, `lib/practiceEvents.ts`.
- Focus booster card: `lib/focusEvents.ts` → `/focus`.
- Exam board labels: profile `UserStats.examBoard` + `SYLLABUS_SUBJECTS[].examBoardLabel` (AQA / Edexcel / OCR per subject).

Legacy day/week/year hub (`ScheduleHubClient`) is superseded by this flow; term/year spreading remains in `services/scheduleService.ts` for future Syllabus deep links.

## Question bank

Year 9 Chemistry **Particles & Matter** items live in `data/questions/year9/chemistryMatter.ts` (source notes in `_reference/chemistry_year9_atom.txt`) and are merged in `chemistry.ts` for `mockQuestions` / Practice Hub.

## Auth & backend (Phase 7)

- **Supabase Auth** (email + Google) replaces the dev cookie when `NEXT_PUBLIC_SUPABASE_*` env vars are set. See [`supabase/README.md`](supabase/README.md).
- **Postgres** tables: `profiles`, `tasks`, `flashcard_reviews`, `forest_trees`, `academic_year_plans` (`supabase/migrations/001_initial_schema.sql`).
- **Services** read/write through persistence helpers (`profilePersistence`, `taskPersistence`, …). `mockSessionStore` remains only for `STUDYGROVE_MOCK_AUTH=1` or missing Supabase config.
- Practice **questions**: live bank in Supabase `practice_questions` (reviewed only for students). Author in `data/questions/` + `npm run validate:questions`; seed with `npm run seed:questions` or **`/admin/questions`** (JSON upload). `profiles.questions_bank_seen_at` drives the low-clutter **New (N)** chip on Question Bank.