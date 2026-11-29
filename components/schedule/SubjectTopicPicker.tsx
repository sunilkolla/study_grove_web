"use client";

import { Check, Pin, Play } from "lucide-react";
import { useMemo, useState } from "react";
import {
  formatSubtopicLabel,
  getSubtopicById,
  listMainTopics,
  SCHEDULE_PICKER_SUBJECTS,
  SYLLABUS_SUBJECTS,
  type SyllabusSubjectCode,
} from "@/data/mockCurriculum";

type SubjectTopicPickerProps = {
  pinnedSubtopicId?: string;
  onPractice: (subtopicId: string) => void;
  onPin: (subtopicId: string) => void;
};

export function SubjectTopicPicker({
  pinnedSubtopicId,
  onPractice,
  onPin,
}: SubjectTopicPickerProps) {
  const [subject, setSubject] = useState<SyllabusSubjectCode>("PHYSICS");
  const topics = listMainTopics(subject);
  const [mainTopicId, setMainTopicId] = useState(topics[1]?.id ?? topics[0]?.id ?? "");
  const main = topics.find((t) => t.id === mainTopicId) ?? topics[0];
  const [subtopicId, setSubtopicId] = useState(
    main?.subtopics.find((s) => s.code === "2.5")?.id ??
      main?.subtopics[0]?.id ??
      "",
  );

  const subtopic = getSubtopicById(subtopicId);
  const subjectMeta = SYLLABUS_SUBJECTS.find((s) => s.code === subject);
  const isPinned = pinnedSubtopicId === subtopicId;
  const mastery = subtopic?.masteryPercent ?? 0;

  const selectSubject = (code: SyllabusSubjectCode) => {
    setSubject(code);
    const nextTopics = listMainTopics(code);
    const first = nextTopics[0];
    if (first) {
      setMainTopicId(first.id);
      setSubtopicId(first.subtopics[0]?.id ?? "");
    }
  };

  const estimatedMins = useMemo(() => Math.max(5, Math.round(8 - mastery / 20)), [mastery]);

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2e4a73] dark:bg-[#1a2437] sm:p-5"
      aria-labelledby="picker-heading"
    >
      <h2
        id="picker-heading"
        className="text-base font-extrabold text-slate-900 dark:text-white"
      >
        Pick Any Topic to Practice
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="block text-xs font-bold text-slate-500 dark:text-[#a0b9d9]">
          Subject
          <select
            value={subject}
            onChange={(e) => selectSubject(e.target.value as SyllabusSubjectCode)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-sm font-semibold dark:border-[#2e4a73] dark:bg-[#273853] dark:text-white"
          >
            {SCHEDULE_PICKER_SUBJECTS.map((code) => {
              const meta = SYLLABUS_SUBJECTS.find((s) => s.code === code);
              return (
                <option key={code} value={code}>
                  {meta?.label ?? code} · GCSE
                </option>
              );
            })}
          </select>
        </label>
        <label className="block text-xs font-bold text-slate-500 dark:text-[#a0b9d9]">
          Topic
          <select
            value={mainTopicId}
            onChange={(e) => {
              setMainTopicId(e.target.value);
              const t = topics.find((x) => x.id === e.target.value);
              if (t?.subtopics[0]) setSubtopicId(t.subtopics[0].id);
            }}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-sm font-semibold dark:border-[#2e4a73] dark:bg-[#273853] dark:text-white"
          >
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                Topic {t.index} — {t.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-bold text-slate-500 dark:text-[#a0b9d9]">
          Subtopic
          <select
            value={subtopicId}
            onChange={(e) => setSubtopicId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-sm font-semibold dark:border-[#2e4a73] dark:bg-[#273853] dark:text-white"
          >
            {main?.subtopics.map((st) => (
              <option key={st.id} value={st.id}>
                {st.code} — {st.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {subtopic && (
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-[#2e4a73] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-[#a0b9d9]">
              {subjectMeta?.examBoardLabel} · 5 questions · ~{estimatedMins} mins
            </p>
            <p className="mt-1 text-sm font-bold text-slate-800 dark:text-white">
              Selected:{" "}
              {subjectMeta?.label} · {formatSubtopicLabel(subtopic)}
            </p>
            <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-200 dark:bg-[#273853]">
              <div
                className="h-full rounded-full bg-[#10B981]"
                style={{ width: `${mastery}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-[#a0b9d9]">
              In progress ({mastery}%)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isPinned}
              onClick={() => onPin(subtopicId)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                isPinned
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2e4a73] dark:bg-[#273853] dark:text-[#cdd9ea]"
              }`}
            >
              {isPinned ? <Check className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
              {isPinned ? "Pinned to Today" : "Set as Current Topic"}
            </button>
            <button
              type="button"
              onClick={() => onPractice(subtopicId)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-600"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Practice Now
            </button>
          </div>
        </div>
      )}
    </section>
  );
}