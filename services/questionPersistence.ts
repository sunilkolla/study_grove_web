import {
  practiceQuestionRowToDomain,
  type PracticeQuestionRow,
} from "@/lib/supabase/mappers";
import { getAuthenticatedSupabase } from "@/lib/supabase/getClientForService";
import { useSupabaseDataLayer } from "@/lib/supabase/env";
import type { PracticeQuestion } from "@/types";

export async function loadReviewedQuestionsFromDb(): Promise<PracticeQuestion[] | null> {
  if (!useSupabaseDataLayer()) return null;
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) return null;

  const { data, error } = await ctx.supabase
    .from("practice_questions")
    .select("*")
    .eq("status", "reviewed")
    .order("id");

  if (error) {
    console.error("loadReviewedQuestionsFromDb", error.message);
    return null;
  }
  if (!data?.length) return [];
  return (data as PracticeQuestionRow[]).map(practiceQuestionRowToDomain);
}

export async function loadNewReviewedQuestionsSince(
  seenAtIso: string | null,
  practiceYear: string,
  examBoard: string,
): Promise<PracticeQuestion[] | null> {
  if (!useSupabaseDataLayer()) return null;
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) return null;
  if (!seenAtIso) return [];

  const { data, error } = await ctx.supabase
    .from("practice_questions")
    .select("*")
    .eq("status", "reviewed")
    .eq("year_group", practiceYear)
    .eq("exam_board", examBoard)
    .gt("reviewed_at", seenAtIso);

  if (error) {
    console.error("loadNewReviewedQuestionsSince", error.message);
    return null;
  }
  if (!data?.length) return [];
  return (data as PracticeQuestionRow[]).map(practiceQuestionRowToDomain);
}

export async function loadProfileBankMeta(): Promise<{
  questions_bank_seen_at: string | null;
} | null> {
  if (!useSupabaseDataLayer()) return null;
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) return null;

  const { data, error } = await ctx.supabase
    .from("profiles")
    .select("questions_bank_seen_at")
    .eq("id", ctx.userId)
    .maybeSingle();

  if (error || !data) return null;
  return { questions_bank_seen_at: data.questions_bank_seen_at ?? null };
}

export async function setQuestionsBankSeenAtNow(): Promise<void> {
  if (!useSupabaseDataLayer()) return;
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) return;
  await ctx.supabase
    .from("profiles")
    .update({ questions_bank_seen_at: new Date().toISOString() })
    .eq("id", ctx.userId);
}