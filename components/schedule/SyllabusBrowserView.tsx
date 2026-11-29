"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Play, Search } from "lucide-react";
import { SubjectIcon } from "@/components/common/SubjectIcon";
import {
  countMasteredSubtopics,
  formatSubtopicLabel,
  listMainTopics,
  masteryDisplayStatus,
  masteryStatusClass,
  SCHEDULE_PICKER_SUBJECTS,
  SYLLABUS_SUBJECTS,
  type SyllabusSubjectCode,
} from "@/data/mockCurriculum";
import type { SubjectCode } from "@/types";

type SyllabusBrowserViewProps = {
  pinnedSubtopicId?: string;
  onPractice: (subtopicId: string) => void;
  onPin: (subtopicId: string) => void;
};

export function SyllabusBrowserView({
  pinnedSubtopicId,
  onPractice,
  onPin,
}: SyllabusBrowserViewProps) {
  const [subject, setSubject] = useState<SyllabusSubjectCode>("PHYSICS");
  const [filter, setFilter] = useState("");
  const [openTopics, setOpenTopics] = useState<Set<string>>(
    () => new Set([listMainTopics("PHYSICS")[0]?.id ?? "phy-energy-matter"]),
  );

  const topics = listMainTopics(subject);
  const subjectMeta = SYLLABUS_SUBJECTS.find((s) => s.code === subject);
  const { mastered, total } = countMasteredSubtopics(subject);
  const masteryPct = total > 0 ? Math.round((mastered / total) * 100) : 0;

  const filteredTopics = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return topics;
    return topics
      .map((t) => ({
        ...t,
        subtopics: t.subtopics.filter(
          (st) =>
            st.name.toLowerCase().includes(q) ||
            st.code.includes(q) ||
            st.description.toLowerCase().includes(q),
        ),
      }))
      .filter((t) => t.subtopics.length > 0);
  }, [filter, topics]);

  const toggleTopic = (id: string) => {
    setOpenTopics((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section className="space-y-4" aria-labelledby="syllabus-browser-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {SCHEDULE_PICKER_SUBJECTS.map((code) => {
            const meta = SYLLABUS_SUBJECTS.find((s) => s.code === code);
            const active = subject === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setSubject(code);
                  const first = listMainTopics(code)[0];
                  if (first) setOpenTopics(new Set([first.id]));
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  active
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                    : "border-slate-200 bg-white text-slate-700 dark:border-[#2e4a73] dark:bg-[#273853] dark:text-[#cdd9ea]"
                }`}
              >
                {meta ? (
                  <SubjectIcon subject={meta.mapsTo as SubjectCode} size="sm" />
                ) : null}
                {meta?.label}
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={`Filter ${subjectMeta?.label ?? ""} subtopics…`}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-white"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-[#2e4a73] dark:bg-[#273853]/60">
        <p className="text-xs font-semibold text-slate-600 dark:text-[#a0b9d9]">
          {subjectMeta?.label} · GCSE — {mastered} of {total} subtopics mastered
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-[#1a2437]">
          <div
            className="h-full rounded-full bg-[#10B981]"
            style={{ width: `${masteryPct}%` }}
          />
        </div>
      </div>

      <ul className="space-y-2">
        {filteredTopics.map((topic) => {
          const open = openTopics.has(topic.id);
          const topicMastered = topic.subtopics.filter(
            (s) => s.masteryPercent >= 80,
          ).length;
          return (
            <li
              key={topic.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-[#2e4a73] dark:bg-[#1a2437]"
            >
              <button
                type="button"
                onClick={() => toggleTopic(topic.id)}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
              >
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Topic {topic.index} — {topic.title}
                </span>
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-[#a0b9d9]">
                  {topicMastered}/{topic.subtopics.length} mastered
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 dark:bg-[#273853]">
                    {topic.masteryPercent}%
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`}
                  />
                </span>
              </button>
              {open && (
                <ul className="border-t border-slate-100 dark:border-[#2e4a73]">
                  {topic.subtopics.map((st) => {
                    const status = masteryDisplayStatus(st.masteryPercent);
                    const pinned = pinnedSubtopicId === st.id;
                    return (
                      <li
                        key={st.id}
                        className="flex flex-col gap-2 border-b border-slate-50 px-3 py-2.5 last:border-0 sm:flex-row sm:items-center sm:justify-between dark:border-[#273853]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-800 dark:text-white">
                            {formatSubtopicLabel(st)}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-[#a0b9d9]">
                            5 questions · ~7 mins
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${masteryStatusClass(status)}`}
                          >
                            {status}
                            {st.masteryPercent > 0
                              ? ` · ${st.masteryPercent}%`
                              : ""}
                          </span>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPin(st.id)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold dark:border-[#2e4a73]"
                          >
                            {pinned ? "Pinned ✓" : "Set Current"}
                          </button>
                          <button
                            type="button"
                            onClick={() => onPractice(st.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#10B981] px-2.5 py-1.5 text-[11px] font-bold text-white"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            Practice
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}