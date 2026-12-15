import { yearGroupProfiles } from "@/data/yearGroupProfiles";
import type {
  AcademicYearPlan,
  ExamBoard,
  FlashcardReview,
  ForestTree,
  PracticeQuestion,
  PracticeQuestionStatus,
  SubjectCode,
  TaskItem,
  UserStats,
  YearGroup,
} from "@/types";

export type ProfileRow = {
  id: string;
  name: string;
  year_group: string;
  exam_board: string;
  school: string;
  avatar_url: string | null;
  daily_streak: number;
  longest_streak: number;
  total_xp: number;
  level: number;
  xp_for_next_level: number;
  current_level_xp: number;
  target_daily_focus_mins: number;
  today_focus_mins: number;
  today_questions_solved: number;
  target_daily_questions: number;
  accuracy_today: number;
  forest_trees_count: number;
  subscription_tier: string;
  data_seeded?: boolean;
  is_content_admin?: boolean;
  questions_bank_seen_at?: string | null;
};

export function profileRowToUserStats(row: ProfileRow): UserStats {
  const yearGroup = row.year_group as YearGroup;
  const profile = yearGroupProfiles[yearGroup];
  return {
    name: row.name || "Student",
    yearGroup,
    examBoard: row.exam_board as ExamBoard,
    school: row.school || "",
    avatarUrl: row.avatar_url ?? undefined,
    dailyStreak: row.daily_streak,
    longestStreak: row.longest_streak,
    totalXP: row.total_xp,
    level: row.level,
    xpForNextLevel: row.xp_for_next_level,
    currentLevelXP: row.current_level_xp,
    targetDailyFocusMins:
      row.target_daily_focus_mins || profile?.targetFocusMins || 45,
    todayFocusMins: row.today_focus_mins,
    todayQuestionsSolved: row.today_questions_solved,
    targetDailyQuestions:
      row.target_daily_questions || profile?.targetQuestions || 20,
    accuracyToday: row.accuracy_today,
    forestTreesCount: row.forest_trees_count,
    subscriptionTier: row.subscription_tier === "PRO" ? "PRO" : "FREE",
  };
}

export function userStatsToProfilePatch(
  stats: Partial<UserStats>,
): Partial<ProfileRow> {
  const patch: Partial<ProfileRow> = {};
  if (stats.name !== undefined) patch.name = stats.name;
  if (stats.yearGroup !== undefined) patch.year_group = stats.yearGroup;
  if (stats.examBoard !== undefined) patch.exam_board = stats.examBoard;
  if (stats.school !== undefined) patch.school = stats.school;
  if (stats.avatarUrl !== undefined) patch.avatar_url = stats.avatarUrl ?? null;
  if (stats.dailyStreak !== undefined) patch.daily_streak = stats.dailyStreak;
  if (stats.longestStreak !== undefined) patch.longest_streak = stats.longestStreak;
  if (stats.totalXP !== undefined) patch.total_xp = stats.totalXP;
  if (stats.level !== undefined) patch.level = stats.level;
  if (stats.xpForNextLevel !== undefined) {
    patch.xp_for_next_level = stats.xpForNextLevel;
  }
  if (stats.currentLevelXP !== undefined) patch.current_level_xp = stats.currentLevelXP;
  if (stats.targetDailyFocusMins !== undefined) {
    patch.target_daily_focus_mins = stats.targetDailyFocusMins;
  }
  if (stats.todayFocusMins !== undefined) patch.today_focus_mins = stats.todayFocusMins;
  if (stats.todayQuestionsSolved !== undefined) {
    patch.today_questions_solved = stats.todayQuestionsSolved;
  }
  if (stats.targetDailyQuestions !== undefined) {
    patch.target_daily_questions = stats.targetDailyQuestions;
  }
  if (stats.accuracyToday !== undefined) patch.accuracy_today = stats.accuracyToday;
  if (stats.forestTreesCount !== undefined) {
    patch.forest_trees_count = stats.forestTreesCount;
  }
  if (stats.subscriptionTier !== undefined) {
    patch.subscription_tier = stats.subscriptionTier;
  }
  return patch;
}

export type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  subject: string;
  due_date: string;
  due_date_label: string;
  is_completed: boolean;
  priority: string | null;
  source: string;
  kind: string;
  topic_node_id: string | null;
  planned_minutes: number | null;
  week_of: string | null;
  term_id: string | null;
};

export function taskRowToItem(row: TaskRow): TaskItem {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject as TaskItem["subject"],
    dueDate: row.due_date,
    dueDateLabel: row.due_date_label,
    isCompleted: row.is_completed,
    priority: (row.priority as TaskItem["priority"]) ?? undefined,
    source: row.source as TaskItem["source"],
    kind: row.kind as TaskItem["kind"],
    topicNodeId: row.topic_node_id ?? undefined,
    plannedMinutes: row.planned_minutes ?? undefined,
    weekOf: row.week_of ?? undefined,
    termId: (row.term_id as TaskItem["termId"]) ?? undefined,
  };
}

export function taskItemToRow(task: TaskItem, userId: string): TaskRow {
  return {
    id: task.id,
    user_id: userId,
    title: task.title,
    subject: task.subject,
    due_date: task.dueDate,
    due_date_label: task.dueDateLabel,
    is_completed: task.isCompleted,
    priority: task.priority ?? null,
    source: task.source,
    kind: task.kind,
    topic_node_id: task.topicNodeId ?? null,
    planned_minutes: task.plannedMinutes ?? null,
    week_of: task.weekOf ?? null,
    term_id: task.termId ?? null,
  };
}

export function flashcardReviewRowToDomain(
  row: {
    id: string;
    user_id: string;
    flashcard_id: string;
    box_number: number;
    ease_factor: number;
    interval_days: number;
    next_review_date: string;
  },
): FlashcardReview {
  return {
    id: row.id,
    userId: row.user_id,
    flashcardId: row.flashcard_id,
    boxNumber: row.box_number,
    easeFactor: Number(row.ease_factor),
    intervalDays: row.interval_days,
    nextReviewDate: row.next_review_date,
  };
}

export function flashcardReviewToRow(
  review: FlashcardReview,
  userId: string,
): {
  id: string;
  user_id: string;
  flashcard_id: string;
  box_number: number;
  ease_factor: number;
  interval_days: number;
  next_review_date: string;
} {
  return {
    id: review.id,
    user_id: userId,
    flashcard_id: review.flashcardId,
    box_number: review.boxNumber,
    ease_factor: review.easeFactor,
    interval_days: review.intervalDays,
    next_review_date: review.nextReviewDate,
  };
}

export function forestTreeRowToDomain(
  row: {
    id: string;
    species: string;
    duration_minutes: number;
    completed_at: string;
    xp_earned: number;
    subject: string | null;
    grove_bucket: string;
  },
): ForestTree {
  return {
    id: row.id,
    species: row.species as ForestTree["species"],
    durationMinutes: row.duration_minutes,
    completedAt: row.completed_at,
    xpEarned: row.xp_earned,
    subject: (row.subject as ForestTree["subject"]) ?? undefined,
    groveBucket: row.grove_bucket as ForestTree["groveBucket"],
  };
}

export function forestTreeToRow(tree: ForestTree, userId: string) {
  return {
    id: tree.id,
    user_id: userId,
    species: tree.species,
    duration_minutes: tree.durationMinutes,
    completed_at: tree.completedAt,
    xp_earned: tree.xpEarned,
    subject: tree.subject ?? null,
    grove_bucket: tree.groveBucket,
  };
}

export function academicPlanRowToDomain(
  row: {
    year_label: string;
    year_group: string;
    exam_board: string;
    term_goals: unknown;
    milestones: unknown;
  },
): AcademicYearPlan {
  return {
    yearLabel: row.year_label,
    yearGroup: row.year_group as YearGroup,
    examBoard: row.exam_board as ExamBoard,
    termGoals: (row.term_goals ?? []) as AcademicYearPlan["termGoals"],
    milestones: (row.milestones ?? []) as AcademicYearPlan["milestones"],
  };
}

export type PracticeQuestionRow = {
  id: string;
  status: string;
  year_group: string;
  subject: string;
  exam_board: string;
  topic_code: string;
  payload: PracticeQuestion;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
};

export function practiceQuestionRowToDomain(row: PracticeQuestionRow): PracticeQuestion {
  const payload = row.payload as PracticeQuestion;
  return {
    ...payload,
    id: row.id,
    yearGroup: row.year_group as YearGroup,
    examBoard: row.exam_board as ExamBoard,
    subject: row.subject as SubjectCode,
    topicCode: row.topic_code,
    status: row.status as PracticeQuestionStatus,
  };
}

export function practiceQuestionToRow(
  question: PracticeQuestion,
  createdBy?: string,
): Omit<PracticeQuestionRow, "created_at" | "updated_at" | "reviewed_at"> & {
  reviewed_at?: string | null;
} {
  return {
    id: question.id,
    status: question.status ?? "draft",
    year_group: question.yearGroup,
    subject: question.subject,
    exam_board: question.examBoard,
    topic_code: question.topicCode,
    payload: question,
    created_by: createdBy ?? null,
    reviewed_at:
      question.status === "reviewed" ? new Date().toISOString() : null,
  };
}