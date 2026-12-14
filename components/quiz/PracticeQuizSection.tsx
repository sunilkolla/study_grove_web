"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import type { PracticeQuestion, YearGroup } from "@/types";
import type { TopicPracticeScope } from "@/lib/topic/topicPractice";
import {
  getSubtopicById,
  SUBTOPICS_BY_ID,
  SYLLABUS_SUBJECTS,
  type SyllabusSubjectCode,
} from "@/data/gcseSyllabus";
import {
  findMainTopic,
  pinForSubject,
  practiceScopeFromPin,
  type PinsBySubject,
} from "@/lib/topic/subjectPin";
import { CurrentlyStudyingBanner } from "@/components/topic/CurrentlyStudyingBanner";
import {
  QUIZ_SUBJECT_FILTERS,
  subjectFilterLabel,
  subjectFilterToSyllabusCode,
  type SubjectFilter,
} from "@/lib/quiz/subjectFilters";
import {
  questionsForSubjectFilter,
  subjectQuestionCount,
  subjectTabQuestionCount,
} from "@/lib/quiz/questionPool";
import { QuizCard } from "./QuizCard";

type PracticeQuizSectionProps = {
  questions: PracticeQuestion[];
  yearGroup: YearGroup;
  practiceScope: TopicPracticeScope;
  topicMasteryPercent?: number;
  onQuestionAnswered: (isCorrect: boolean, xp: number) => void;
  pinsBySubject?: PinsBySubject;
  onPinTopic?: (syllabusSubject: SyllabusSubjectCode) => void;
  /** Keep syllabus pin panel aligned with the active subject tab */
  onSyllabusSubjectSync?: (syllabusSubject: SyllabusSubjectCode) => void;
  syllabusPanel?: ReactNode;
};

export function PracticeQuizSection({
  questions,
  yearGroup,
  practiceScope,
  topicMasteryPercent,
  onQuestionAnswered,
  pinsBySubject,
  onPinTopic,
  onSyllabusSubjectSync,
  syllabusPanel,
}: PracticeQuizSectionProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>("ALL");
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [floatingXp, setFloatingXp] = useState<number | null>(null);
  const [questionResults, setQuestionResults] = useState<Array<boolean | null>>(
    [],
  );

  const scopeForSubjectTab = useCallback(
    (filter: SubjectFilter) => {
      const syllabus = subjectFilterToSyllabusCode(filter);
      if (syllabus) {
        const fromPin = practiceScopeFromPin(
          pinForSubject(pinsBySubject, syllabus),
          syllabus,
        );
        if (fromPin) return fromPin;
      }
      return practiceScope;
    },
    [pinsBySubject, practiceScope],
  );

  const effectiveScope = useMemo(
    () => scopeForSubjectTab(subjectFilter),
    [scopeForSubjectTab, subjectFilter],
  );

  const filteredQuestions = useMemo(
    () =>
      questionsForSubjectFilter(
        questions,
        effectiveScope,
        subjectFilter,
        SUBTOPICS_BY_ID,
      ),
    [questions, effectiveScope, subjectFilter],
  );

  const visibleSubjectFilters = useMemo(() => {
    return QUIZ_SUBJECT_FILTERS.filter((f) => {
      if (f === "ALL") return true;
      if (f === "COMPUTER_SCIENCE") {
        return subjectQuestionCount(questions, f) > 0;
      }
      return true;
    });
  }, [questions]);

  const activeQuestion = filteredQuestions[activeIndex] ?? filteredQuestions[0];

  const filteredQuestionsIdentity = useMemo(
    () => filteredQuestions.map((q) => q.id).join("\0"),
    [filteredQuestions],
  );

  useEffect(() => {
    setQuestionResults(filteredQuestions.map(() => null));
    setActiveIndex(0);
    setSelectedOption(null);
    setShowFeedback(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- ignore referential churn when parent re-fetches
  }, [filteredQuestionsIdentity]);

  const resetQuestionState = useCallback(() => {
    setSelectedOption(null);
    setShowFeedback(false);
  }, []);

  const handleSelectOption = useCallback(
    (idx: number) => {
      if (showFeedback || !activeQuestion) return;
      setSelectedOption(idx);
      setShowFeedback(true);
      const isCorrect = idx === activeQuestion.correctAnswerIndex;
      const xp = isCorrect ? activeQuestion.xpReward : 5;
      setQuestionResults((prev) => {
        const next =
          prev.length === filteredQuestions.length
            ? [...prev]
            : filteredQuestions.map(() => null);
        next[activeIndex] = isCorrect;
        return next;
      });
      if (isCorrect) {
        setFloatingXp(xp);
        window.setTimeout(() => setFloatingXp(null), 1400);
      }
      onQuestionAnswered(isCorrect, xp);
    },
    [activeIndex, activeQuestion, filteredQuestions, onQuestionAnswered, showFeedback],
  );

  const handleNextOrSkip = useCallback(() => {
    resetQuestionState();
    if (filteredQuestions.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % filteredQuestions.length);
  }, [filteredQuestions.length, resetQuestionState]);

  const handlePrevious = useCallback(() => {
    resetQuestionState();
    if (filteredQuestions.length === 0) return;
    setActiveIndex((prev) =>
      prev === 0 ? filteredQuestions.length - 1 : prev - 1,
    );
  }, [filteredQuestions.length, resetQuestionState]);

  const handleGoToQuestion = useCallback(
    (index: number) => {
      resetQuestionState();
      if (filteredQuestions.length === 0) return;
      setActiveIndex(
        Math.max(0, Math.min(index, filteredQuestions.length - 1)),
      );
    },
    [filteredQuestions.length, resetQuestionState],
  );

  const handleSubjectChange = (filter: SubjectFilter) => {
    setSubjectFilter(filter);
    setActiveIndex(0);
    resetQuestionState();
    const syllabusCode = subjectFilterToSyllabusCode(filter);
    if (syllabusCode) {
      onSyllabusSubjectSync?.(syllabusCode);
    }
  };

  useEffect(() => {
    if (practiceScope.mode === "subtopic") {
      setSubjectFilter(practiceScope.subtopic.subject);
    } else if (practiceScope.mode === "mainTopic") {
      const st = getSubtopicById(practiceScope.subtopicIds[0] ?? "");
      setSubjectFilter(
        st && QUIZ_SUBJECT_FILTERS.includes(st.subject)
          ? st.subject
          : "ALL",
      );
    } else if (practiceScope.mode === "subject") {
      const code = practiceScope.subject as SubjectFilter;
      setSubjectFilter(
        QUIZ_SUBJECT_FILTERS.includes(code) ? code : "ALL",
      );
    } else {
      setSubjectFilter("ALL");
    }
    setActiveIndex(0);
    resetQuestionState();
  }, [yearGroup, practiceScope, resetQuestionState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (!activeQuestion) return;

      if (!showFeedback) {
        if (e.key === "1" || e.key.toLowerCase() === "a") handleSelectOption(0);
        if (e.key === "2" || e.key.toLowerCase() === "b") handleSelectOption(1);
        if (e.key === "3" || e.key.toLowerCase() === "c") handleSelectOption(2);
        if (e.key === "4" || e.key.toLowerCase() === "d") handleSelectOption(3);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleNextOrSkip();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeQuestion, handleNextOrSkip, handleSelectOption, showFeedback]);

  const activeSyllabusSubject = subjectFilterToSyllabusCode(subjectFilter);
  const syllabusMeta = activeSyllabusSubject
    ? SYLLABUS_SUBJECTS.find((s) => s.code === activeSyllabusSubject)
    : null;
  const activePin = activeSyllabusSubject
    ? pinForSubject(pinsBySubject, activeSyllabusSubject)
    : undefined;
  const pinnedSubtopic =
    activePin?.kind === "subtopic"
      ? getSubtopicById(activePin.subtopicId)
      : undefined;
  const pinnedMainTitle =
    activePin?.kind === "mainTopic" && activeSyllabusSubject
      ? findMainTopic(activeSyllabusSubject, activePin.mainTopicId)?.title
      : undefined;

  const showPinnedBar = Boolean(activeSyllabusSubject && onPinTopic);

  const mainTopicScopeTitle =
    practiceScope.mode === "mainTopic" && activeSyllabusSubject
      ? findMainTopic(activeSyllabusSubject, practiceScope.mainTopicId)?.title
      : undefined;

  const scopeHint =
    subjectFilter !== "ALL" &&
    !showPinnedBar &&
    (practiceScope.mode === "subtopic"
      ? `Practising ${practiceScope.subtopic.code} ${practiceScope.subtopic.name}`
      : practiceScope.mode === "mainTopic" && mainTopicScopeTitle
        ? `Practising ${mainTopicScopeTitle} (all subtopics)`
        : null);

  return (
    <section
      id="practice-quiz"
      className="scroll-mt-4 space-y-4"
      aria-labelledby="practice-center-heading"
    >
      {scopeHint && (
        <p className="text-xs font-semibold text-[#0F5132] dark:text-emerald-400">
          {scopeHint}
        </p>
      )}

      <div className="flex flex-col items-stretch gap-2 pb-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-y-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 overflow-x-auto text-xs">
        {visibleSubjectFilters.map((sub) => {
          const count = subjectTabQuestionCount(
            questions,
            scopeForSubjectTab(sub),
            sub,
            SUBTOPICS_BY_ID,
          );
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
              onClick={() => handleSubjectChange(sub)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-semibold transition-all active:scale-95 ${
                disabled
                  ? "cursor-not-allowed opacity-40"
                  : subjectFilter === sub
                    ? "bg-[#10B981] text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-[#1a2437] dark:text-[#a0b9d9] dark:hover:bg-[#273853]"
              }`}
            >
              {subjectFilterLabel(sub)}
              {sub !== "ALL" ? ` (${count})` : ` (${count})`}
            </button>
          );
        })}
        </div>
        {showPinnedBar && activeSyllabusSubject && onPinTopic && (
          <CurrentlyStudyingBanner
            subjectLabel={syllabusMeta?.label ?? subjectFilterLabel(subjectFilter)}
            pin={activePin}
            subtopicCode={pinnedSubtopic?.code}
            subtopicName={pinnedSubtopic?.name}
            mainTopicTitle={pinnedMainTitle}
            onPinTopic={() => onPinTopic(activeSyllabusSubject)}
          />
        )}
      </div>

      {syllabusPanel}

      {activeQuestion && filteredQuestions.length > 0 ? (
        <QuizCard
          question={activeQuestion}
          questionIndex={activeIndex}
          questionTotal={filteredQuestions.length}
          selectedOption={selectedOption}
          showFeedback={showFeedback}
          soundEnabled={soundEnabled}
          floatingXp={floatingXp}
          topicMasteryPercent={topicMasteryPercent}
          onToggleSound={() => setSoundEnabled((v) => !v)}
          onSelectOption={handleSelectOption}
          onSkip={handleNextOrSkip}
          onNext={handleNextOrSkip}
          onPrevious={handlePrevious}
          onGoToQuestion={handleGoToQuestion}
          questionResults={questionResults}
        />
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white/80 p-8 text-center text-sm text-slate-500 dark:border-[#2e4a73] dark:bg-[#1a2437]/80 dark:text-[#a0b9d9]">
          {subjectFilter === "ALL"
            ? "No questions for this topic yet. Pin another topic or subtopic, or browse by subject."
            : `No ${subjectFilterLabel(subjectFilter)} questions for your year and exam board. Try another subject or open the question bank.`}
        </p>
      )}

      <p className="text-right text-xs">
        <Link
          href="/quizzes"
          className="font-semibold text-[#0F5132] hover:underline dark:text-[#10B981]"
        >
          Open full question bank →
        </Link>
      </p>
    </section>
  );
}