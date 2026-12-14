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
import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeTask } from "@/lib/tasks/normalizeTask";

/**
 * One-time per user: copy mock seed data into Postgres (idempotent via data_seeded).
 */
export async function ensureUserDataSeeded(
  supabase: SupabaseClient,
  userId: string,
): Promise<void> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("data_seeded")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) {
    await supabase.from("profiles").insert({ id: userId });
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

  await supabase
    .from("profiles")
    .update({
      ...userStatsToProfilePatch(mockUserStats),
      data_seeded: true,
    })
    .eq("id", userId);
}