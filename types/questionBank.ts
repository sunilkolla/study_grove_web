import type { SubjectCode } from "@/types";

export type NewQuestionsSummary = {
  total: number;
  bySubject: Partial<Record<SubjectCode, number>>;
  byTopicCode: Record<string, number>;
  newQuestionIds: string[];
};

export const EMPTY_NEW_QUESTIONS_SUMMARY: NewQuestionsSummary = {
  total: 0,
  bySubject: {},
  byTopicCode: {},
  newQuestionIds: [],
};