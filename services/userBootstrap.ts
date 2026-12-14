import { buildInitialFlashcardReviews } from "@/data/mockFlashcardReviews";
import { mockForestTrees } from "@/data/mockForestTrees";
import { mockTasks } from "@/data/mockTasks";
import { mockUserStats } from "@/data/mockUserStats";
import {
  academicYearLabel,
  defaultMilestonesForYear,
} from "@/lib/academicYear";
import {
  flashcardReviewToRow,
  forestTreeToRow,
  taskItemToRow,
  userStatsToProfilePatch,
} from "@/lib/supabase/mappers";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { normalizeTask } from "@/lib/tasks/normalizeTask";

function profileFieldsFromAuthUser(user: User): {
  name: string;
  year_group: string;
  exam_board: string;
  school: string;
} {
  const meta = user.user_metadata ?? {};
  const name =
    (typeof meta.name === "string" && meta.name.trim()) ||
    (typeof meta.full_name === "string" && meta.full_name.trim()) ||
    user.email?.split("@")[0] ||
    "";
  return {
    name,
    year_group:
      (typeof meta.year_group === "string" && meta.year_group) || "Year 10",
    exam_board:
      (typeof meta.exam_board === "string" && meta.exam_board) || "AQA",
    school:
      (typeof meta.school === "string" && meta.school) || "St. Dunstan Academy",
  };
}

/**
 * One-time per user: copy mock seed data into Postgres (idempotent via data_seeded).
 */
export async function ensureUserDataSeeded(
  supabase: SupabaseClient,
  userId: string,
  authUser?: User | null,
): Promise<void> {
  const { data: profile, error: profileReadError } = await supabase
    .from("profiles")
    .select("data_seeded")
    .eq("id", userId)
    .maybeSingle();

  if (profileReadError) {
    console.error("ensureUserDataSeeded profile read", profileReadError.message);
  }

  if (!profile) {
    const fields = authUser ? profileFieldsFromAuthUser(authUser) : {};
    const { error: upsertError } = await supabase.from("profiles").upsert({
      id: userId,
      ...fields,
    });
    if (upsertError) {
      console.error("ensureUserDataSeeded profile upsert", upsertError.message);
      return;
    }
  }

  if (profile?.data_seeded) return;

  const tasks = mockTasks.map((t) =>
    taskItemToRow(normalizeTask(t), userId),
  );
  const trees = mockForestTrees.map((t) => forestTreeToRow(t, userId));
  const reviews = Object.values(buildInitialFlashcardReviews()).map((r) =>
    flashcardReviewToRow({ ...r, userId }, userId),
  );
  const yearLabel = academicYearLabel();
  const plan = {
    user_id: userId,
    year_label: yearLabel,
    year_group: mockUserStats.yearGroup,
    exam_board: mockUserStats.examBoard,
    term_goals: [],
    milestones: defaultMilestonesForYear(yearLabel),
    updated_at: new Date().toISOString(),
  };

  if (tasks.length > 0) {
    await supabase.from("tasks").upsert(tasks);
  }
  if (trees.length > 0) {
    await supabase.from("forest_trees").upsert(trees);
  }
  if (reviews.length > 0) {
    await supabase.from("flashcard_reviews").upsert(reviews);
  }
  await supabase.from("academic_year_plans").upsert(plan);

  const { error: seedMarkError } = await supabase
    .from("profiles")
    .update({
      ...userStatsToProfilePatch(mockUserStats),
      data_seeded: true,
    })
    .eq("id", userId);
  if (seedMarkError) {
    console.error("ensureUserDataSeeded data_seeded update", seedMarkError.message);
  }
}