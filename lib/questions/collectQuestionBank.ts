import { mockQuestions } from "@/data/mockQuestions";
import { filterShippableQuestions } from "@/lib/questions/shippableQuestions";
import type { PracticeQuestion } from "@/types";

export function collectQuestionBank(): PracticeQuestion[] {
  return mockQuestions;
}

/** Bank used for student-facing validation counts (excludes drafts). */
export function collectShippableQuestionBank(): PracticeQuestion[] {
  return filterShippableQuestions(collectQuestionBank());
}