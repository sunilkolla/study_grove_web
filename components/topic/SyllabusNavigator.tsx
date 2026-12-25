"use client";

import { Pin, Play, X } from "lucide-react";
import { SubjectIcon } from "@/components/common/SubjectIcon";
import {
  masteryBadgeClasses,
  masteryDotClasses,
  masteryStatusFromPercent,
} from "@/lib/mastery/masteryStyles";
import {
  SYLLABUS_SUBJECTS,
  type SyllabusMainTopic,
  type SyllabusSubtopic,
  type SyllabusSubjectCode,
} from "@/data/gcseSyllabus";
import type { SubjectPin } from "@/lib/topic/subjectPin";
import type { MasteryStatus } from "@/types";

type SyllabusNavigatorProps = {
  syllabusSubject: SyllabusSubjectCode;
  onSubjectChange: (code: SyllabusSubjectCode) => void;
  mainTopics: SyllabusMainTopic[];
  selectedMainTopicId: string;
  onMainTopicSelect: (id: string) => void;
  activeMainTopic: SyllabusMainTopic;
  pinnedPin?: SubjectPin;
  onPracticeSubtopic: (id: string) => void;
  onPinSubtopic: (id: string) => void;
  onPinMainTopic: (mainTopicId: string) => void;
  onPracticeWholeTopic: () => void;
  /** Practice Hub: subject already chosen — hide subject picker, pin-weekly layout */
  subjectPinFlow?: boolean;
  /** With subjectPinFlow, still show Step 1 subject pills (focus sanctuary modal). */
  showSubjectPickerInPinFlow?: boolean;
  onClose?: () => void;
};

function SubtopicRow({
  subtopic,
  isCurrent,
  compact,
  lightSurface,
  onPractice,
  onPin,
}: {
  subtopic: SyllabusSubtopic;
  isCurrent: boolean;
  compact?: boolean;
  lightSurface?: boolean;
  onPractice: () => void;
  onPin: () => void;
}) {
  const status = masteryStatusFromPercent(subtopic.masteryPercent);

  if (compact) {
    return (
      <article
        className={`flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5 shadow-sm ${
          isCurrent
            ? "border-[#10B981] ring-1 ring-emerald-500/30"
            : "border-slate-200"
        } ${lightSurface ? "" : isCurrent ? " dark:border-emerald-500 dark:bg-[#273853]" : " dark:border-[#2e4a73] dark:bg-[#273853]"}`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4
              className={`text-xs font-bold leading-snug text-slate-900 sm:text-sm ${lightSurface ? "" : "dark:text-white"}`}
            >
              {subtopic.code} {subtopic.name}
            </h4>
            {isCurrent && (
              <span className="inline-flex items-center gap-0.5 rounded bg-[#0d3d32] px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white">
                <Pin className="h-2.5 w-2.5" aria-hidden />
                Current
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${masteryBadgeClasses(status)}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${masteryDotClasses(status)}`}
                aria-hidden
              />
              {subtopic.masteryPercent}%
            </span>
          </div>
          <p
            className={`mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500 ${lightSurface ? "" : "dark:text-[#a0b9d9]"}`}
          >
            {subtopic.description}
          </p>
        </div>
        <div className="flex shrink-0 flex-row flex-wrap items-center justify-end gap-1.5 self-center">
          <button
            type="button"
            onClick={onPractice}
            className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-[#10B981] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm transition active:scale-[0.98]"
          >
            <Play className="h-3 w-3 fill-current" aria-hidden />
            Practice now
          </button>
          <button
            type="button"
            onClick={onPin}
            disabled={isCurrent}
            className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
              isCurrent
                ? `border-emerald-200 bg-emerald-50 text-emerald-800${lightSurface ? "" : " dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"}`
                : `border-slate-200 bg-white text-slate-700 hover:bg-slate-50${lightSurface ? "" : " dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea]"}`
            }`}
          >
            {!isCurrent && <Pin className="h-3 w-3" aria-hidden />}
            {isCurrent ? "Pinned ✓" : "Set current"}
          </button>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-sm sm:p-5 ${
        isCurrent
          ? "border-[#10B981] ring-2 ring-emerald-500/25 dark:border-emerald-500 dark:bg-[#273853]"
          : "border-slate-200 dark:border-[#2e4a73] dark:bg-[#273853]"
      }`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
            {subtopic.code} {subtopic.name}
          </h4>
          {isCurrent && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#0d3d32] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              <Pin className="h-3 w-3" aria-hidden />
              Current
            </span>
          )}
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${masteryBadgeClasses(status)}`}
        >
          <span
            className={`h-2 w-2 rounded-full ${masteryDotClasses(status)}`}
            aria-hidden
          />
          {subtopic.masteryPercent}%
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-[#a0b9d9] sm:text-sm">
        {subtopic.description}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onPractice}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition active:scale-[0.98] sm:text-sm"
        >
          <Play className="h-3 w-3 fill-current" aria-hidden />
          Practice Now
        </button>
        <button
          type="button"
          onClick={onPin}
          disabled={isCurrent}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
            isCurrent
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea]"
          }`}
        >
          {isCurrent ? "Pinned ✓" : "Set Current"}
        </button>
      </div>
    </article>
  );
}

function subtopicIsPinned(
  pin: SubjectPin | undefined,
  subtopicId: string,
): boolean {
  return pin?.kind === "subtopic" && pin.subtopicId === subtopicId;
}

function MainTopicRow({
  topic,
  status,
  selected,
  isPinnedMain,
  compact,
  lightSurface,
  onSelect,
  onPin,
}: {
  topic: SyllabusMainTopic;
  status: MasteryStatus;
  selected: boolean;
  isPinnedMain: boolean;
  compact?: boolean;
  lightSurface?: boolean;
  onSelect: () => void;
  onPin: () => void;
}) {
  if (!compact) {
    return (
      <button
        type="button"
        onClick={onSelect}
        className={`w-full rounded-2xl border bg-white p-4 text-left transition ${
          selected
            ? "border-[#10B981] bg-white shadow-sm ring-1 ring-[#10B981]/30 dark:bg-[#273853]"
            : "border-slate-200 bg-white hover:border-slate-300 dark:border-[#2e4a73] dark:bg-[#273853]/60"
        } ${isPinnedMain ? "ring-2 ring-emerald-500/25" : ""}`}
      >
        <ProcessRow
          topic={topic}
          status={status}
          compact={false}
          isPinnedMain={isPinnedMain}
        />
      </button>
    );
  }

  return (
    <div
      className={`flex items-stretch gap-1.5 rounded-xl border bg-white shadow-sm ${
        selected
          ? `border-[#10B981] ring-1 ring-emerald-500/30${lightSurface ? "" : " dark:border-emerald-500 dark:bg-[#273853]"}`
          : `border-slate-200${lightSurface ? "" : " dark:border-[#2e4a73] dark:bg-[#273853]"}`
      } ${isPinnedMain ? "ring-2 ring-emerald-500/20" : ""}`}
    >
      <button
        type="button"
        onClick={onSelect}
        className={`min-w-0 flex-1 rounded-l-xl p-2.5 text-left transition hover:bg-slate-50/80${lightSurface ? "" : " dark:hover:bg-[#1a2437]/40"}`}
      >
        <ProcessRow
          topic={topic}
          status={status}
          compact
          lightSurface={lightSurface}
          isPinnedMain={isPinnedMain}
        />
      </button>
      <button
        type="button"
        onClick={onPin}
        disabled={isPinnedMain}
        className={`m-1.5 inline-flex shrink-0 items-center justify-center gap-1 self-center rounded-lg border px-2 py-1.5 text-[10px] font-semibold transition ${
          isPinnedMain
            ? `border-emerald-200 bg-emerald-50 text-emerald-800${lightSurface ? "" : " dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"}`
            : `border-slate-200 bg-white text-slate-700 hover:bg-slate-50${lightSurface ? "" : " dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea]"}`
        }`}
      >
        {!isPinnedMain && <Pin className="h-3 w-3" aria-hidden />}
        {isPinnedMain ? "Pinned ✓" : "Set current"}
      </button>
    </div>
  );
}

export function SyllabusNavigator({
  syllabusSubject,
  onSubjectChange,
  mainTopics,
  selectedMainTopicId,
  onMainTopicSelect,
  activeMainTopic,
  pinnedPin,
  onPracticeSubtopic,
  onPinSubtopic,
  onPinMainTopic,
  onPracticeWholeTopic,
  subjectPinFlow = false,
  showSubjectPickerInPinFlow = false,
  onClose,
}: SyllabusNavigatorProps) {
  const subjectMeta = SYLLABUS_SUBJECTS.find((s) => s.code === syllabusSubject);
  const showSubjectStep = !subjectPinFlow || showSubjectPickerInPinFlow;
  const focusSanctuaryModal = subjectPinFlow && showSubjectPickerInPinFlow;

  const subjectButtons = (
    <div
      className={`flex flex-wrap ${focusSanctuaryModal ? "gap-1.5" : "gap-2"}`}
    >
      {SYLLABUS_SUBJECTS.map((sub) => {
        const selected = syllabusSubject === sub.code;
        return (
          <button
            key={sub.code}
            type="button"
            onClick={() => onSubjectChange(sub.code)}
            className={
              focusSanctuaryModal
                ? `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition active:scale-[0.98] ${
                    selected
                      ? "border-[#2F6B55] bg-[#2F6B55] text-white"
                      : "border-[#E3DBD0] bg-white text-[#23201C] hover:border-[#2F6B55]/40 hover:bg-[#F8F5EF]"
                  }`
                : `inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-[0.98] sm:text-sm ${
                    selected
                      ? "border-[#10B981] bg-[#10B981] text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-[#2e4a73] dark:bg-[#273853] dark:text-[#cdd9ea]"
                  }`
            }
          >
            <SubjectIcon
              subject={sub.mapsTo}
              size={focusSanctuaryModal ? "sm" : "sm"}
            />
            {sub.label}
          </button>
        );
      })}
    </div>
  );

  const pinWeeklyHeading = subjectPinFlow && subjectMeta && (
    <div className="min-w-0">
      <h3
        id="syllabus-navigator-heading"
        className={`flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 ${focusSanctuaryModal ? "" : "dark:text-white"}`}
      >
        <SubjectIcon subject={subjectMeta.mapsTo} size="sm" />
        {`${subjectMeta.label} · Pin weekly topic`}
      </h3>
      <p
        className={`mt-1 text-xs leading-relaxed text-slate-500 ${focusSanctuaryModal ? "" : "dark:text-[#a0b9d9]"}`}
      >
        {`Pin a main topic or a subtopic from your ${subjectMeta.examBoardLabel} syllabus for this week's practice.`}
      </p>
    </div>
  );

  const defaultHeading = !subjectPinFlow && (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1">
        <h3
          id="syllabus-navigator-heading"
          className="text-base font-extrabold text-slate-900 dark:text-white"
        >
          Syllabus Navigator
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-[#a0b9d9]">
          Step 1 — Select GCSE subject → Step 2 — Main topic → Step 3 — Subtopic
        </p>
      </div>
      <div className="hidden flex-wrap gap-3 text-[10px] font-semibold text-slate-500 dark:text-[#a0b9d9] sm:flex">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden />
          &lt;50% Needs work
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden />
          50–79% Growing
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
          80%+ Mastered
        </span>
      </div>
    </div>
  );

  const legacyPinHeading = subjectPinFlow && !focusSanctuaryModal && (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      {pinWeeklyHeading}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-[#2e4a73] dark:bg-[#273853] dark:text-[#cdd9ea]"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
          Close
        </button>
      )}
    </div>
  );

  return (
    <section
      className={
        focusSanctuaryModal
          ? "space-y-4 border-0 bg-transparent p-0 shadow-none"
          : `rounded-2xl border bg-white shadow-sm ${
              subjectPinFlow
                ? "space-y-3 border-emerald-300/80 p-3 dark:border-emerald-800/60 dark:bg-[#1a2437] sm:p-4"
                : "space-y-4 border-slate-200 bg-slate-50/80 p-4 dark:border-[#2e4a73] dark:bg-[#1a2437]/50 sm:p-5"
            }`
      }
      aria-labelledby="syllabus-navigator-heading"
    >
      {focusSanctuaryModal ? (
        <>
          {showSubjectStep && subjectButtons}
          <div className="border-t border-[#E3DBD0]" aria-hidden />
          {pinWeeklyHeading}
        </>
      ) : (
        <>
          {defaultHeading}
          {legacyPinHeading}
          {showSubjectStep && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-[#a0b9d9]">
                {subjectPinFlow ? "Subject" : "Step 1 · Select GCSE subject"}
              </p>
              {subjectButtons}
            </div>
          )}
        </>
      )}

      <div
        className={`grid grid-cols-1 gap-3 ${
          subjectPinFlow
            ? "lg:grid-cols-[minmax(0,240px)_1fr]"
            : "lg:grid-cols-[minmax(0,280px)_1fr]"
        }`}
      >
        <div>
          <p
            className={`mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 ${focusSanctuaryModal ? "" : "dark:text-[#a0b9d9]"}`}
          >
            {subjectPinFlow ? "Topics" : "Step 2 · Select main topic"}
          </p>
          <ul className={subjectPinFlow ? "space-y-1.5" : "space-y-2"}>
            {mainTopics.map((topic) => {
              const selected = topic.id === selectedMainTopicId;
              const status = masteryStatusFromPercent(topic.masteryPercent);
              const isPinnedMain =
                pinnedPin?.kind === "mainTopic" &&
                pinnedPin.mainTopicId === topic.id;
              return (
                <li key={topic.id}>
                  {subjectPinFlow ? (
                    <MainTopicRow
                      topic={topic}
                      status={status}
                      selected={selected}
                      isPinnedMain={isPinnedMain}
                      compact
                      lightSurface={focusSanctuaryModal}
                      onSelect={() => onMainTopicSelect(topic.id)}
                      onPin={() => onPinMainTopic(topic.id)}
                    />
                  ) : (
                    <MainTopicRow
                      topic={topic}
                      status={status}
                      selected={selected}
                      isPinnedMain={isPinnedMain}
                      onSelect={() => onMainTopicSelect(topic.id)}
                      onPin={() => onPinMainTopic(topic.id)}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p
              className={`text-xs font-bold uppercase tracking-wide text-slate-500 ${focusSanctuaryModal ? "" : "dark:text-[#a0b9d9]"}`}
            >
              {subjectPinFlow
                ? `Subtopics · ${activeMainTopic.title}`
                : `Step 3 · Subtopics — ${activeMainTopic.title}`}
            </p>
            <button
              type="button"
              onClick={onPracticeWholeTopic}
              className={`rounded-xl border border-[#10B981] bg-white px-3 py-1.5 text-xs font-bold text-[#0F5132] transition hover:bg-emerald-50 ${focusSanctuaryModal ? "" : "dark:border-emerald-600 dark:bg-[#1a2437] dark:text-emerald-400"}`}
            >
              {subjectPinFlow ? "Practice whole topic" : "Practice Whole Topic"}
            </button>
          </div>
          <ul
            className={`overflow-y-auto pr-1 ${
              subjectPinFlow
                ? "max-h-[min(420px,50vh)] space-y-1.5"
                : "max-h-[520px] space-y-3"
            }`}
          >
            {activeMainTopic.subtopics.map((st) => (
              <li key={st.id}>
                <SubtopicRow
                  subtopic={st}
                  isCurrent={subtopicIsPinned(pinnedPin, st.id)}
                  compact={subjectPinFlow}
                  lightSurface={focusSanctuaryModal}
                  onPractice={() => onPracticeSubtopic(st.id)}
                  onPin={() => onPinSubtopic(st.id)}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ProcessRow({
  topic,
  status,
  compact,
  lightSurface,
  isPinnedMain,
}: {
  topic: SyllabusMainTopic;
  status: MasteryStatus;
  compact?: boolean;
  lightSurface?: boolean;
  isPinnedMain?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p
          className={`font-bold leading-snug text-slate-900 ${lightSurface ? "" : "dark:text-white"} ${
            compact ? "text-xs sm:text-[13px]" : "text-sm"
          }`}
        >
          {compact ? (
            <>
              <span
                className={`text-slate-500 ${lightSurface ? "" : "dark:text-[#a0b9d9]"}`}
              >
                Topic {topic.index}:
              </span>{" "}
              {topic.title}
            </>
          ) : (
            <>Topic {topic.index}: {topic.title}</>
          )}
          {isPinnedMain && (
            <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-[#0d3d32] px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white">
              <Pin className="h-2.5 w-2.5" aria-hidden />
              Current
            </span>
          )}
        </p>
        <p
          className={`text-slate-500 ${lightSurface ? "" : "dark:text-[#a0b9d9]"} ${
            compact ? "mt-0.5 text-[10px]" : "mt-0.5 text-xs"
          }`}
        >
          {topic.subtopics.length} subtopics
        </p>
      </div>
      <span
        className={`shrink-0 rounded-full font-bold ring-1 ${masteryBadgeClasses(status)} ${
          compact ? "px-1.5 py-px text-[10px]" : "px-2 py-0.5 text-[11px]"
        }`}
      >
        {topic.masteryPercent}%
      </span>
    </div>
  );
}