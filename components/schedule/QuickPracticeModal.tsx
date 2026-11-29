"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { getSubtopicById } from "@/data/mockCurriculum";
import { topicCodeMatchesSubtopic } from "@/lib/topic/topicPractice";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { fetchPracticeQuestions } from "@/services/questionService";
import { recordQuestionAnswered } from "@/services/userService";
import type { ExamBoard, PracticeQuestion, YearGroup } from "@/types";

type QuickPracticeModalProps = {
  open: boolean;
  onClose: () => void;
  subtopicId?: string;
  questionLimit?: number;
  title?: string;
  yearGroup: YearGroup;
  examBoard: ExamBoard;
  onComplete?: () => void;
};

export function QuickPracticeModal({
  open,
  onClose,
  subtopicId,
  questionLimit = 5,
  title,
  yearGroup,
  examBoard,
  onComplete,
}: QuickPracticeModalProps) {
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  useBodyScrollLock(open);

  const subtopic = subtopicId ? getSubtopicById(subtopicId) : undefined;
  const heading =
    title ??
    (subtopic
      ? `Quick practice · ${subtopic.code} ${subtopic.name}`
      : "Quick practice");

  useEffect(() => {
    if (!open) return;
    setIndex(0);
    setSelected(null);
    setShowFeedback(false);
    setCorrectCount(0);
    void (async () => {
      const pool = await fetchPracticeQuestions({ yearGroup, examBoard });
      let filtered = pool;
      if (subtopic) {
        filtered = pool.filter((q) =>
          topicCodeMatchesSubtopic(q.topicCode, subtopic),
        );
        if (filtered.length === 0) {
          filtered = pool.filter((q) => q.subject === subtopic.subject);
        }
      }
      setQuestions(filtered.slice(0, questionLimit));
    })();
  }, [open, subtopic, subtopicId, questionLimit, yearGroup, examBoard]);

  const active = questions[index];

  const handleAnswer = useCallback(
    async (optionIdx: number) => {
      if (!active || showFeedback) return;
      setSelected(optionIdx);
      setShowFeedback(true);
      const correct = optionIdx === active.correctAnswerIndex;
      if (correct) setCorrectCount((c) => c + 1);
      await recordQuestionAnswered(correct, correct ? active.xpReward : 5);
    },
    [active, showFeedback],
  );

  const handleNext = useCallback(() => {
    if (index >= questions.length - 1) {
      onComplete?.();
      onClose();
      return;
    }
    setSelected(null);
    setShowFeedback(false);
    setIndex((i) => i + 1);
  }, [index, onClose, onComplete, questions.length]);

  const progress = useMemo(() => {
    if (questions.length === 0) return 0;
    return Math.round(((index + (showFeedback ? 1 : 0)) / questions.length) * 100);
  }, [index, questions.length, showFeedback]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="presentation"
    >
      <div
        className="safe-area-bottom flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl dark:border-[#2e4a73] dark:bg-[#1a2437]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-practice-title"
      >
        <QuickPracticeHeader heading={heading} onClose={onClose} progress={progress} />

        <QuickPracticeBody
          active={active}
          questions={questions}
          index={index}
          selected={selected}
          showFeedback={showFeedback}
          onAnswer={handleAnswer}
          onNext={handleNext}
          correctCount={correctCount}
        />
      </div>
    </div>
  );
}

function QuickPracticeHeader({
  heading,
  onClose,
  progress,
}: {
  heading: string;
  onClose: () => void;
  progress: number;
}) {
  return (
    <div className="border-b border-slate-100 px-4 py-3 dark:border-[#2e4a73]">
      <div className="flex items-start justify-between gap-2">
        <h2
          id="quick-practice-title"
          className="text-sm font-extrabold text-slate-900 dark:text-white"
        >
          {heading}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-[#273853]"
          aria-label="Close quick practice"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-[#273853]">
        <div
          className="h-full rounded-full bg-[#10B981] transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function QuickPracticeBody({
  active,
  questions,
  index,
  selected,
  showFeedback,
  onAnswer,
  onNext,
  correctCount,
}: {
  active?: PracticeQuestion;
  questions: PracticeQuestion[];
  index: number;
  selected: number | null;
  showFeedback: boolean;
  onAnswer: (idx: number) => void;
  onNext: () => void;
  correctCount: number;
}) {
  if (questions.length === 0) {
    return (
      <p className="p-6 text-center text-sm text-slate-500 dark:text-[#a0b9d9]">
        No questions for this block yet. Try another subtopic.
      </p>
    );
  }

  if (!active) return null;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4">
      <p className="text-xs font-semibold text-slate-500 dark:text-[#a0b9d9]">
        Question {index + 1} of {questions.length}
      </p>
      <p className="mt-2 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
        {active.questionText}
      </p>
      <ul className="mt-4 space-y-2">
        {active.options.map((opt, i) => {
          const isCorrect = i === active.correctAnswerIndex;
          let border = "border-slate-200 dark:border-[#2e4a73]";
          if (showFeedback && selected === i) {
            border = isCorrect
              ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
              : "border-rose-400 bg-rose-50 dark:bg-rose-950/30";
          }
          return (
            <li key={i}>
              <button
                type="button"
                disabled={showFeedback}
                onClick={() => void onAnswer(i)}
                className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm font-medium text-slate-800 dark:text-[#cdd9ea] ${border}`}
              >
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            </li>
          );
        })}
      </ul>
      {showFeedback && (
        <p className="mt-3 text-xs text-slate-600 dark:text-[#a0b9d9]">
          {active.explanation}
        </p>
      )}
      <QuickPracticeFooter
        showFeedback={showFeedback}
        onNext={onNext}
        index={index}
        total={questions.length}
        correctCount={correctCount}
      />
    </div>
  );
}

function QuickPracticeFooter({
  showFeedback,
  onNext,
  index,
  total,
  correctCount,
}: {
  showFeedback: boolean;
  onNext: () => void;
  index: number;
  total: number;
  correctCount: number;
}) {
  return (
    <div className="mt-auto border-t border-slate-100 pt-4 dark:border-[#2e4a73]">
      {showFeedback && (
        <p className="mb-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
          {correctCount} correct so far
        </p>
      )}
      <button
        type="button"
        disabled={!showFeedback}
        onClick={onNext}
        className="w-full rounded-xl bg-[#10B981] py-2.5 text-sm font-bold text-white disabled:opacity-40"
      >
        {index >= total - 1 ? "Finish block" : "Next question"}
      </button>
    </div>
  );
}