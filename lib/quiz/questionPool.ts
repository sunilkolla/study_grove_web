import type { SyllabusSubtopic } from "@/data/gcseSyllabus";
import {
  filterQuestionsForScope,
  type TopicPracticeScope,
} from "@/lib/topic/topicPractice";
import type { SubjectFilter } from "@/lib/quiz/subjectFilters";
import type { PracticeQuestion, SubjectCode } from "@/types";

export function scopeMatchesSubjectFilter(
  scope: TopicPracticeScope,
  subjectFilter: SubjectFilter,
  subtopicsById: Map<string, SyllabusSubtopic>,
): boolean {
  if (subjectFilter === "ALL") return false;
  if (scope.mode === "subtopic") {
    return scope.subtopic.subject === subjectFilter;
  }
  if (scope.mode === "mainTopic" && scope.subtopicIds.length > 0) {
    const st = subtopicsById.get(scope.subtopicIds[0]);
    return st?.subject === subjectFilter;
  }
  if (scope.mode === "subject") {
    return scope.subject === subjectFilter;
  }
  return false;
}

export function questionsForSubjectFilter(
  questions: PracticeQuestion[],
  scope: TopicPracticeScope,
  subjectFilter: SubjectFilter,
  subtopicsById: Map<string, SyllabusSubtopic>,
): PracticeQuestion[] {
  if (subjectFilter === "ALL") {
    return questions;
  }
  const bySubject = questions.filter((q) => q.subject === subjectFilter);
  if (scopeMatchesSubjectFilter(scope, subjectFilter, subtopicsById)) {
    return filterQuestionsForScope(bySubject, scope, subtopicsById);
  }
  return bySubject;
}

export function countBySubject(
  questions: PracticeQuestion[],
): Map<SubjectCode, number> {
  const counts = new Map<SubjectCode, number>();
  for (const q of questions) {
    counts.set(q.subject, (counts.get(q.subject) ?? 0) + 1);
  }
  return counts;
}

export function subjectQuestionCount(
  questions: PracticeQuestion[],
  filter: SubjectFilter,
): number {
  if (filter === "ALL") return questions.length;
  return questions.filter((q) => q.subject === filter).length;
}

export function subjectTabQuestionCount(
  questions: PracticeQuestion[],
  scope: TopicPracticeScope,
  filter: SubjectFilter,
  subtopicsById: Map<string, SyllabusSubtopic>,
): number {
  if (filter === "ALL") return questions.length;
  return questionsForSubjectFilter(
    questions,
    scope,
    filter,
    subtopicsById,
  ).length;
}