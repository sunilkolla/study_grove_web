import {
  flashcardReviewRowToDomain,
  flashcardReviewToRow,
} from "@/lib/supabase/mappers";
import { getAuthenticatedSupabase } from "@/lib/supabase/getClientForService";
import type { FlashcardReview } from "@/types";
import {
  getSessionFlashcardReview,
  getSessionFlashcardReviews,
  setSessionFlashcardReview,
} from "./mockSessionStore";

export async function loadFlashcardReviewsMap(): Promise<
  Record<string, FlashcardReview>
> {
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) {
    return getSessionFlashcardReviews();
  }
  const { data, error } = await ctx.supabase
    .from("flashcard_reviews")
    .select("*")
    .eq("user_id", ctx.userId);
  if (error || !data) {
    return {};
  }
  const map: Record<string, FlashcardReview> = {};
  for (const row of data) {
    const review = flashcardReviewRowToDomain(row);
    map[review.flashcardId] = review;
  }
  return map;
}

export async function loadFlashcardReview(
  flashcardId: string,
): Promise<FlashcardReview | undefined> {
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) {
    return getSessionFlashcardReview(flashcardId);
  }
  const map = await loadFlashcardReviewsMap();
  return map[flashcardId];
}

export async function saveFlashcardReview(
  review: FlashcardReview,
): Promise<void> {
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) {
    setSessionFlashcardReview(review);
    return;
  }
  const row = flashcardReviewToRow(review, ctx.userId);
  await ctx.supabase.from("flashcard_reviews").upsert(row);
}