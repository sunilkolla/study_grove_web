import { mockQuestions } from "@/data/mockQuestions";
import { filterShippableQuestions } from "@/lib/questions/shippableQuestions";
import type { ExamBoard, PracticeQuestion, YearGroup } from "@/types";
import { loadReviewedQuestionsFromDb } from "./questionPersistence";
import {
  applyQuestionFilters,
  type QuestionFilters,
} from "./questionFilterLogic";

export type { QuestionFilters };

async function loadQuestionPool(): Promise<PracticeQuestion[]> {
  const fromDb = await loadReviewedQuestionsFromDb();
  if (fromDb !== null && fromDb.length > 0) {
    return fromDb;
  }
  return filterShippableQuestions(mockQuestions);
}

export async function fetchPracticeQuestions(
  filters: QuestionFilters = {},
): Promise<PracticeQuestion[]> {
  const pool = await loadQuestionPool();
  return applyQuestionFilters(pool, filters);
}

export async function fetchQuestionById(
  id: string,
): Promise<PracticeQuestion | undefined> {
  const pool = await loadQuestionPool();
  return pool.find((q) => q.id === id);
}

export async function fetchDailyQuizSet(
  yearGroup: YearGroup,
  limit = 5,
): Promise<PracticeQuestion[]> {
  const pool = await fetchPracticeQuestions({ yearGroup });
  return pool.slice(0, limit);
}