import "server-only";

import type { ExamBoard, YearGroup } from "@/types";
import {
  EMPTY_NEW_QUESTIONS_SUMMARY,
  type NewQuestionsSummary,
} from "@/types/questionBank";
import {
  ensureQuestionsBankSeenInitialized,
  loadNewReviewedQuestionsSince,
  loadProfileBankMeta,
  setQuestionsBankSeenAtNow,
} from "./questionPersistence.server";
import { practiceYearForGroup } from "./questionFilterLogic";
import type { SubjectCode } from "@/types";

function summaryFromQuestions(questions: { id: string; subject: SubjectCode; topicCode: string }[]): NewQuestionsSummary {
  const bySubject: Partial<Record<SubjectCode, number>> = {};
  const byTopicCode: Record<string, number> = {};
  const newQuestionIds: string[] = [];

  for (const q of questions) {
    newQuestionIds.push(q.id);
    bySubject[q.subject] = (bySubject[q.subject] ?? 0) + 1;
    byTopicCode[q.topicCode] = (byTopicCode[q.topicCode] ?? 0) + 1;
  }

  return {
    total: questions.length,
    bySubject,
    byTopicCode,
    newQuestionIds,
  };
}

export async function fetchNewQuestionsSummaryServer(filters: {
  yearGroup: YearGroup;
  examBoard: ExamBoard;
}): Promise<NewQuestionsSummary> {
  await ensureQuestionsBankSeenInitialized();
  const meta = await loadProfileBankMeta();
  if (!meta?.questions_bank_seen_at) {
    return EMPTY_NEW_QUESTIONS_SUMMARY;
  }

  const practiceYear = practiceYearForGroup(filters.yearGroup);
  const fresh = await loadNewReviewedQuestionsSince(
    meta.questions_bank_seen_at,
    practiceYear,
    filters.examBoard,
  );
  if (fresh === null) return EMPTY_NEW_QUESTIONS_SUMMARY;
  return summaryFromQuestions(fresh);
}

export async function markQuestionsBankSeenServer(): Promise<void> {
  await setQuestionsBankSeenAtNow();
}