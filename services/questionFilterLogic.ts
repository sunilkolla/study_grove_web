import type { ExamBoard, PracticeQuestion, SubjectCode, YearGroup } from "@/types";

export const MIN_BOARD_MATCH = 3;

export type QuestionFilters = {
  yearGroup?: YearGroup;
  subject?: SubjectCode | "ALL";
  examBoard?: ExamBoard;
};

export function practiceYearForGroup(yearGroup: YearGroup): YearGroup {
  return yearGroup === "Year 8" ? "Year 9" : yearGroup;
}

export function applyQuestionFilters(
  questions: PracticeQuestion[],
  filters: QuestionFilters,
): PracticeQuestion[] {
  const { yearGroup, subject, examBoard } = filters;
  const practiceYear = yearGroup ? practiceYearForGroup(yearGroup) : undefined;
  const byYearAndSubject = questions.filter((q) => {
    if (practiceYear && q.yearGroup !== practiceYear) return false;
    if (subject && subject !== "ALL" && q.subject !== subject) return false;
    return true;
  });
  if (!examBoard) return byYearAndSubject;
  const byBoard = byYearAndSubject.filter((q) => q.examBoard === examBoard);
  return byBoard.length >= MIN_BOARD_MATCH ? byBoard : byYearAndSubject;
}