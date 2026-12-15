import "server-only";

import {
  practiceQuestionRowToDomain,
  type PracticeQuestionRow,
} from "@/lib/supabase/mappers";
import { getAuthenticatedSupabaseServer } from "@/lib/supabase/serverAuth";
import { useSupabaseDataLayer } from "@/lib/supabase/env";
import type { PracticeQuestion } from "@/types";

export async function loadReviewedQuestionsFromDb(): Promise<PracticeQuestion[] | null> {
  if (!useSupabaseDataLayer()) return null;
  const ctx = await getAuthenticatedSupabaseServer();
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
  const ctx = await getAuthenticatedSupabaseServer();
  if (!ctx) return null;
  if (!seenAtIso) return [];

  let query = ctx.supabase
    .from("practice_questions")
    .select("*")
    .eq("status", "reviewed")
    .eq("year_group", practiceYear)
    .eq("exam_board", examBoard)
    .gt("reviewed_at", seenAtIso);

  const { data, error } = await query;
  if (error) {
    console.error("loadNewReviewedQuestionsSince", error.message);
    return null;
  }
  if (!data?.length) return [];
  return (data as PracticeQuestionRow[]).map(practiceQuestionRowToDomain);
}

export async function loadProfileBankMeta(): Promise<{
  questions_bank_seen_at: string | null;
  is_content_admin: boolean;
} | null> {
  if (!useSupabaseDataLayer()) return null;
  const ctx = await getAuthenticatedSupabaseServer();
  if (!ctx) return null;

  const { data, error } = await ctx.supabase
    .from("profiles")
    .select("questions_bank_seen_at, is_content_admin")
    .eq("id", ctx.userId)
    .maybeSingle();

  if (error || !data) return null;
  return {
    questions_bank_seen_at: data.questions_bank_seen_at ?? null,
    is_content_admin: Boolean(data.is_content_admin),
  };
}

export async function setQuestionsBankSeenAtNow(): Promise<void> {
  if (!useSupabaseDataLayer()) return;
  const ctx = await getAuthenticatedSupabaseServer();
  if (!ctx) return;
  await ctx.supabase
    .from("profiles")
    .update({ questions_bank_seen_at: new Date().toISOString() })
    .eq("id", ctx.userId);
}

export async function ensureQuestionsBankSeenInitialized(): Promise<void> {
  if (!useSupabaseDataLayer()) return;
  const ctx = await getAuthenticatedSupabaseServer();
  if (!ctx) return;
  const { data } = await ctx.supabase
    .from("profiles")
    .select("questions_bank_seen_at")
    .eq("id", ctx.userId)
    .maybeSingle();
  if (data?.questions_bank_seen_at != null) return;
  await ctx.supabase
    .from("profiles")
    .update({ questions_bank_seen_at: new Date().toISOString() })
    .eq("id", ctx.userId);
}