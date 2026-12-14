import "server-only";

import { yearGroupProfiles } from "@/data/yearGroupProfiles";
import {
  profileRowToUserStats,
  userStatsToProfilePatch,
  type ProfileRow,
} from "@/lib/supabase/mappers";
import { getAuthenticatedSupabaseServer } from "@/lib/supabase/serverAuth";
import type { ExamBoard, UserStats, YearGroup } from "@/types";
import { getSessionUserStats, setSessionUserStats } from "./mockSessionStore";
import { ensureUserDataSeeded } from "./userBootstrap";

export async function loadUserStatsBaseServer(): Promise<UserStats> {
  const ctx = await getAuthenticatedSupabaseServer();
  if (!ctx) {
    return getSessionUserStats();
  }
  const {
    data: { user },
  } = await ctx.supabase.auth.getUser();
  await ensureUserDataSeeded(ctx.supabase, ctx.userId, user);
  const { data, error } = await ctx.supabase
    .from("profiles")
    .select("*")
    .eq("id", ctx.userId)
    .maybeSingle();
  if (error || !data) {
    return getSessionUserStats();
  }
  return profileRowToUserStats(data as ProfileRow);
}

export async function persistUserStatsServer(
  stats: UserStats,
): Promise<UserStats> {
  const ctx = await getAuthenticatedSupabaseServer();
  if (!ctx) {
    setSessionUserStats(stats);
    return stats;
  }
  const { error } = await ctx.supabase
    .from("profiles")
    .update(userStatsToProfilePatch(stats))
    .eq("id", ctx.userId);
  if (error) {
    console.error("persistUserStats", error.message);
  }
  return stats;
}

export async function applyProfileUpdateServer(
  yearGroup: YearGroup,
  examBoard: ExamBoard,
): Promise<UserStats> {
  const current = await loadUserStatsBaseServer();
  const profile = yearGroupProfiles[yearGroup];
  const merged: UserStats = {
    ...current,
    yearGroup,
    examBoard,
    targetDailyFocusMins:
      profile?.targetFocusMins ?? current.targetDailyFocusMins,
    targetDailyQuestions:
      profile?.targetQuestions ?? current.targetDailyQuestions,
  };
  return persistUserStatsServer(merged);
}