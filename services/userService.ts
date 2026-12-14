import {
  persistUserProfileOnClient,
  readUserProfileFromClientStorage,
} from "@/lib/userProfilePersist";
import type { ExamBoard, ShellUserStats, UserStats, YearGroup } from "@/types";
import { yearGroupProfiles } from "@/data/yearGroupProfiles";
import {
  applyProfileUpdate,
  loadUserStatsBase,
  persistUserStats,
} from "./profilePersistence";

async function mergePersistedProfile(stats: UserStats): Promise<UserStats> {
  if (typeof window === "undefined") {
    return stats;
  }
  const persisted = readUserProfileFromClientStorage();
  if (persisted) {
    return applyProfileUpdate(persisted.yearGroup, persisted.examBoard);
  }
  return stats;
}

export function toShellStats(stats: UserStats): ShellUserStats {
  return {
    name: stats.name,
    yearGroup: stats.yearGroup,
    examBoard: stats.examBoard,
    school: stats.school,
    dailyStreak: stats.dailyStreak,
    totalXP: stats.totalXP,
    level: stats.level,
    currentLevelXP: stats.currentLevelXP,
    xpForNextLevel: stats.xpForNextLevel,
    todayQuestionsSolved: stats.todayQuestionsSolved,
    forestTreesCount: stats.forestTreesCount,
  };
}

export async function fetchUserStats(): Promise<UserStats> {
  const base = await loadUserStatsBase();
  return mergePersistedProfile(base);
}

export async function fetchShellUserStats(): Promise<ShellUserStats> {
  return toShellStats(await fetchUserStats());
}

export async function updateUserYearGroup(yearGroup: YearGroup): Promise<UserStats> {
  const current = await fetchUserStats();
  return applyProfileUpdate(yearGroup, current.examBoard);
}

export type UserProfileUpdate = {
  name: string;
  school: string;
  yearGroup: YearGroup;
  examBoard: ExamBoard;
};

export async function updateUserProfile(
  update: UserProfileUpdate,
): Promise<UserStats> {
  const current = await loadUserStatsBase();
  const profile = yearGroupProfiles[update.yearGroup];
  const name = update.name.trim();
  const merged: UserStats = {
    ...current,
    name: name.length > 0 ? name : current.name,
    school: update.school.trim(),
    yearGroup: update.yearGroup,
    examBoard: update.examBoard,
    targetDailyFocusMins:
      profile?.targetFocusMins ?? current.targetDailyFocusMins,
    targetDailyQuestions:
      profile?.targetQuestions ?? current.targetDailyQuestions,
  };
  const next = await persistUserStats(merged);
  if (typeof window !== "undefined") {
    persistUserProfileOnClient({
      yearGroup: update.yearGroup,
      examBoard: update.examBoard,
    });
  }
  return next;
}

export async function awardTaskCompletionXp(amount = 25): Promise<UserStats> {
  const current = await loadUserStatsBase();
  return persistUserStats({
    ...current,
    totalXP: current.totalXP + amount,
  });
}

export async function awardFlashcardReviewXp(amount: number): Promise<UserStats> {
  const current = await loadUserStatsBase();
  return persistUserStats({
    ...current,
    totalXP: current.totalXP + amount,
  });
}

export async function recordQuestionAnswered(
  isCorrect: boolean,
  xpAwarded: number,
): Promise<UserStats> {
  const current = await loadUserStatsBase();
  return persistUserStats({
    ...current,
    todayQuestionsSolved: current.todayQuestionsSolved + 1,
    totalXP: current.totalXP + xpAwarded,
    accuracyToday: isCorrect
      ? Math.min(100, Math.round(current.accuracyToday * 0.9 + 10))
      : Math.max(40, Math.round(current.accuracyToday * 0.9)),
  });
}