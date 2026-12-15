import type { PracticeQuestion } from "@/types";

/** Student-facing bank: exclude drafts. */
export function filterShippableQuestions(
  questions: PracticeQuestion[],
): PracticeQuestion[] {
  return questions.filter((q) => q.status !== "draft");
}