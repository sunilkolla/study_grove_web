"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { QuizTopicCardGrid } from "@/components/quiz/QuizTopicCardGrid";
import { notifyShellDataChanged, SHELL_DATA_CHANGED } from "@/lib/shellEvents";
import {
  buildTopicCardsForAll,
  buildTopicCardsForSubject,
} from "@/lib/quiz/quizTopicCards";
import { fetchPracticeQuestions } from "@/services/questionService";
import {
  fetchNewQuestionsSummary,
  markQuestionsBankSeen,
} from "@/services/questionBankActivityService";
import { fetchUserStats } from "@/services/userService";
import type { ExamBoard, PracticeQuestion, SubjectCode, YearGroup } from "@/types";
import {
  EMPTY_NEW_QUESTIONS_SUMMARY,
  type NewQuestionsSummary,
} from "@/types/questionBank";
import {
  QUIZ_SUBJECT_FILTERS,
  subjectFilterLabel,
  type SubjectFilter,
} from "@/lib/quiz/subjectFilters";
import { subjectQuestionCount } from "@/lib/quiz/questionPool";

type QuizzesPageClientProps = {
  questions: PracticeQuestion[];
  yearGroup: YearGroup;
  examBoard: ExamBoard;
  initialSubject?: SubjectFilter;
  initialNewSummary?: NewQuestionsSummary;
};

export function QuizzesPageClient({
  questions: initialQuestions,
  yearGroup: initialYearGroup,
  examBoard: initialExamBoard,
  initialSubject = "ALL",
  initialNewSummary = EMPTY_NEW_QUESTIONS_SUMMARY,
}: QuizzesPageClientProps) {
  const searchParams = useSearchParams();
  const subjectFromUrl = searchParams.get("subject");
  const wantNewFromUrl = searchParams.get("new") === "1";
  const parsedInitial: SubjectFilter =
    subjectFromUrl && QUIZ_SUBJECT_FILTERS.includes(subjectFromUrl as SubjectFilter)
      ? (subjectFromUrl as SubjectFilter)
      : initialSubject;

  const [questions, setQuestions] = useState(initialQuestions);
  const [yearGroup, setYearGroup] = useState(initialYearGroup);
  const [examBoard, setExamBoard] = useState(initialExamBoard);
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>(parsedInitial);
  const [newSummary, setNewSummary] = useState(initialNewSummary);
  const [showNewOnly, setShowNewOnly] = useState(
    wantNewFromUrl && initialNewSummary.total > 0,
  );

  const newIdSet = useMemo(
    () => new Set(newSummary.newQuestionIds),
    [newSummary.newQuestionIds],
  );

  const reloadPool = useCallback(async () => {
    const stats = await fetchUserStats();
    const [next, summary] = await Promise.all([
      fetchPracticeQuestions({
        yearGroup: stats.yearGroup,
        examBoard: stats.examBoard ?? "AQA",
      }),
      fetchNewQuestionsSummary({
        yearGroup: stats.yearGroup,
        examBoard: stats.examBoard ?? "AQA",
      }),
    ]);
    setQuestions(next);
    setYearGroup(stats.yearGroup);
    setExamBoard(stats.examBoard ?? "AQA");
    setNewSummary(summary);
  }, []);

  useEffect(() => {
    setQuestions(initialQuestions);
    setYearGroup(initialYearGroup);
    setExamBoard(initialExamBoard);
    setNewSummary(initialNewSummary);
  }, [initialQuestions, initialYearGroup, initialExamBoard, initialNewSummary]);

  useEffect(() => {
    setSubjectFilter(parsedInitial);
  }, [parsedInitial]);

  useEffect(() => {
    if (wantNewFromUrl && newSummary.total > 0) {
      setShowNewOnly(true);
    }
  }, [wantNewFromUrl, newSummary.total]);

  useEffect(() => {
    void reloadPool();
    const onShell = () => void reloadPool();
    window.addEventListener(SHELL_DATA_CHANGED, onShell);
    return () => window.removeEventListener(SHELL_DATA_CHANGED, onShell);
  }, [reloadPool]);

  const poolForCards = useMemo(() => {
    if (!showNewOnly) return questions;
    return questions.filter((q) => newIdSet.has(q.id));
  }, [questions, showNewOnly, newIdSet]);

  const visibleSubjectFilters = useMemo(() => {
    return QUIZ_SUBJECT_FILTERS.filter((f) => {
      if (f === "ALL") return true;
      if (f === "COMPUTER_SCIENCE") {
        return subjectQuestionCount(questions, f) > 0;
      }
      return true;
    });
  }, [questions]);

  const filteredCount = useMemo(() => {
    if (subjectFilter === "ALL") return poolForCards.length;
    return subjectQuestionCount(poolForCards, subjectFilter);
  }, [poolForCards, subjectFilter]);

  const topicCards = useMemo(() => {
    const ids = newIdSet.size > 0 ? newIdSet : undefined;
    if (subjectFilter === "ALL") {
      return buildTopicCardsForAll(poolForCards, yearGroup, ids);
    }
    return buildTopicCardsForSubject(
      subjectFilter as SubjectCode,
      poolForCards,
      yearGroup,
      ids,
    );
  }, [poolForCards, subjectFilter, yearGroup, newIdSet]);

  const handleMarkSeen = async () => {
    await markQuestionsBankSeen();
    setNewSummary(EMPTY_NEW_QUESTIONS_SUMMARY);
    setShowNewOnly(false);
    notifyShellDataChanged();
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-slate-800 dark:text-[#f4f7fb]">
            Question Bank
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-[#a0b9d9]">
            {showNewOnly && newSummary.total > 0 ? (
              <>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {newSummary.total} new
                </span>{" "}
                since your last visit · pick a topic below
              </>
            ) : (
              <>
                <span className="font-semibold text-slate-700 dark:text-[#cdd9ea]">
                  {filteredCount}
                </span>
                {subjectFilter === "ALL"
                  ? ` of ${questions.length} questions`
                  : ` ${subjectFilterLabel(subjectFilter)} questions`}{" "}
                · {yearGroup} · {examBoard}. Pick a topic to practise.
              </>
            )}
          </p>
        </div>
        {newSummary.total > 0 && (
          <button
            type="button"
            onClick={() => void handleMarkSeen()}
            className="text-xs font-semibold text-slate-500 underline hover:text-slate-800 dark:text-[#a0b9d9] dark:hover:text-white"
          >
            Mark all as seen
          </button>
        )}
      </header>

      <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {newSummary.total > 0 && (
          <button
            type="button"
            onClick={() => setShowNewOnly((v) => !v)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-semibold transition-all ${
              showNewOnly
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-amber-50 text-amber-900 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-200"
            }`}
          >
            New ({newSummary.total})
          </button>
        )}
        {visibleSubjectFilters.map((sub) => {
          const count =
            sub === "ALL" ? questions.length : subjectQuestionCount(questions, sub);
          const disabled = sub !== "ALL" && count === 0;
          return (
            <button
              key={sub}
              type="button"
              disabled={disabled}
              title={
                disabled
                  ? "No questions for your year and exam board yet"
                  : undefined
              }
              onClick={() => {
                setShowNewOnly(false);
                setSubjectFilter(sub);
              }}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-semibold transition-all active:scale-95 ${
                disabled
                  ? "cursor-not-allowed opacity-40"
                  : !showNewOnly && subjectFilter === sub
                    ? "bg-[#10B981] text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-[#1a2437] dark:text-[#a0b9d9] dark:hover:bg-[#273853]"
              }`}
            >
              {subjectFilterLabel(sub)}
              {` (${count})`}
            </button>
          );
        })}
      </div>

      <QuizTopicCardGrid
        cards={topicCards}
        showSubject={subjectFilter === "ALL"}
      />
    </div>
  );
}