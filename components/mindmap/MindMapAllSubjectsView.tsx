"use client";

import { ArrowRight, Play, Sparkles, Target } from "lucide-react";
import { Check, MapPin } from "lucide-react";
import { MasteryRing } from "./MasteryRing";
import { getMasteryMeta, type MasteryBand } from "@/lib/mindmap/masteryBands";
import { SUBJECT_ACCENT } from "@/lib/mindmap/subjectAccent";
import type { SubjectSummary } from "@/lib/mindmap/buildSubjectSummaries";
import type { SelectedMindMapNode } from "./mindMapTypes";
import type { SyllabusSubjectCode } from "@/data/gcseSyllabus";

type MindMapAllSubjectsViewProps = {
  yearGroup: string;
  curriculumLabel: string;
  subjectSummaries: SubjectSummary[];
  bandFilter: MasteryBand;
  isPinned: (
    subject: SyllabusSubjectCode,
    topicId: string,
    subtopicId: string | null,
  ) => boolean;
  onOpenSubject: (subject: SyllabusSubjectCode) => void;
  onSelectNode: (node: SelectedMindMapNode) => void;
  onPracticeNow: (
    subject: SyllabusSubjectCode,
    topicId: string,
    subtopicId: string | null,
  ) => void;
  onPinTopic: (
    subject: SyllabusSubjectCode,
    topicId: string,
    subtopicId: string | null,
  ) => void;
};

export function MindMapAllSubjectsView({
  yearGroup,
  curriculumLabel,
  subjectSummaries,
  bandFilter,
  isPinned,
  onOpenSubject,
  onSelectNode,
  onPracticeNow,
  onPinTopic,
}: MindMapAllSubjectsViewProps) {
  const focusQueuePerSubject = subjectSummaries
    .filter((s) => s.weakest !== null)
    .map((s) => ({
      subjectId: s.id,
      subjectLabel: s.label,
      topic: s.weakest!.topic,
      subtopic: s.weakest!.subtopic,
    }))
    .sort((a, b) => a.subtopic.masteryPercent - b.subtopic.masteryPercent);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#E3DBD0] bg-[#FAF7F1]/90 p-5 dark:border-[#2e4a73]/60 dark:bg-[#141d2e]/90 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#23201C] dark:text-[#f4f7fb]">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2F6B55] text-[#FBF8F2]">
              <Target className="h-4 w-4" />
            </span>
            <span>
              {yearGroup} · {curriculumLabel} Subject Map
            </span>
          </div>
          <span className="text-xs text-[#6B6257] dark:text-[#a0b9d9]">
            Click any subject branch to expand its full topic tree
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subjectSummaries.map((subj) => {
            const accent = SUBJECT_ACCENT[subj.id];
            const weakest = subj.weakest;
            const weakestMeta = weakest
              ? getMasteryMeta(weakest.subtopic.masteryPercent)
              : null;
            const matchesBand =
              bandFilter === "all" ||
              subj.allSubs.some(
                (item) =>
                  getMasteryMeta(item.subtopic.masteryPercent).band === bandFilter,
              );

            return (
              <div
                key={subj.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white/95 p-4 transition-all dark:bg-[#1a2437]/95 ${
                  matchesBand
                    ? "border-[#E3DBD0] hover:border-[#2F6B55]/50 hover:shadow-sm dark:border-[#2e4a73]/60"
                    : "border-[#EAE3D7] opacity-40 dark:border-[#2e4a73]/30"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenSubject(subj.id)}
                      className="group flex min-w-0 items-center gap-2.5 text-left"
                    >
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: accent.dot }}
                      />
                      <div className="min-w-0">
                        <div className="font-display text-lg font-medium text-[#23201C] group-hover:text-[#2F6B55] dark:text-[#f4f7fb] dark:group-hover:text-emerald-400">
                          {subj.label}
                        </div>
                        <div className="text-[11px] tabular-nums text-[#6B6257] dark:text-[#a0b9d9]">
                          {subj.topics.length} topics · {subj.allSubs.length} subtopics
                        </div>
                      </div>
                    </button>
                    <MasteryRing
                      value={subj.avgMastery}
                      color={accent.dot}
                      size={48}
                      strokeWidth={4.5}
                    />
                  </div>

                  <div
                    className="relative mt-4 space-y-2 border-l-2 border-dashed pl-3.5"
                    style={{ borderColor: accent.border }}
                  >
                    {subj.topics.map((topic) => {
                      const tMeta = getMasteryMeta(topic.masteryPercent);
                      const isDimmed =
                        bandFilter !== "all" &&
                        tMeta.band !== bandFilter &&
                        !topic.subtopics.some(
                          (sub) => getMasteryMeta(sub.masteryPercent).band === bandFilter,
                        );

                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => {
                            onOpenSubject(subj.id);
                            onSelectNode({ subject: subj.id, topic, subtopic: null });
                          }}
                          className={`relative flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                            isDimmed ? "opacity-45" : ""
                          } ${
                            tMeta.band === "focus"
                              ? "border-[#E6C5C7] bg-[#FDF7F7] hover:border-[#C6535B] dark:bg-rose-950/20"
                              : "border-[#EBE4D8] bg-[#FAF8F4] hover:border-[#2F6B55]/50 dark:border-[#2e4a73] dark:bg-[#141d2e]"
                          }`}
                        >
                          <span
                            aria-hidden
                            className="absolute -left-[21px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-white dark:border-[#1a2437]"
                            style={{ backgroundColor: tMeta.dot }}
                          />
                          <span className="truncate text-xs font-medium text-[#23201C] dark:text-[#f4f7fb]">
                            {topic.title}
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${tMeta.badgeBg} ${tMeta.badgeText}`}
                          >
                            {topic.masteryPercent}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2 border-t border-[#EFEAE0] pt-3 dark:border-[#2e4a73]/60">
                  {weakest && weakestMeta && (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF7F1] px-3 py-2 dark:bg-[#141d2e]">
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold uppercase tracking-wide text-[#7A7063]">
                          Work on first
                        </div>
                        <div className="truncate text-xs font-semibold text-[#23201C] dark:text-[#f4f7fb]">
                          {weakest.subtopic.name}{" "}
                          <span className={`font-semibold tabular-nums ${weakestMeta.badgeText}`}>
                            ({weakest.subtopic.masteryPercent}%)
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onPracticeNow(subj.id, weakest.topic.id, weakest.subtopic.id)
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#2F6B55] px-2.5 py-1.5 text-[11px] font-semibold text-[#FBF8F2] transition-colors hover:bg-[#245643]"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>Practice</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenSubject(subj.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DED4C4] py-2 text-xs font-semibold text-[#3C352D] transition-colors hover:border-[#2F6B55] hover:bg-[#F2F7F4] hover:text-[#1D4838] dark:border-[#2e4a73] dark:text-[#cdd9ea] dark:hover:border-emerald-700 dark:hover:bg-[#273853]"
                  >
                    <span>Open {subj.label} map</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E3DBD0] bg-white/85 p-5 dark:border-[#2e4a73]/60 dark:bg-[#1a2437]/90 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#C6535B]" />
            <h2 className="font-display text-lg font-medium text-[#23201C] dark:text-[#f4f7fb]">
              Priority topic per subject
            </h2>
          </div>
          <span className="text-xs text-[#6B6257] dark:text-[#a0b9d9]">
            Sorted gently from lowest mastery upward
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {focusQueuePerSubject.map((item) => {
            const meta = getMasteryMeta(item.subtopic.masteryPercent);
            const pinned = isPinned(item.subjectId, item.topic.id, item.subtopic.id);
            return (
              <div
                key={`${item.subjectId}-${item.subtopic.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[#E5DDD2] bg-[#FAF8F4] p-4 dark:border-[#2e4a73]/60 dark:bg-[#141d2e]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#6B6257] dark:text-[#a0b9d9]">
                      {item.subjectLabel} · Topic {item.topic.index}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${meta.badgeBg} ${meta.badgeText}`}
                    >
                      {item.subtopic.masteryPercent}% · {meta.label}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#23201C] dark:text-[#f4f7fb]">
                    {item.subtopic.name}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B6257] dark:text-[#a0b9d9]">
                    {item.subtopic.description}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onPracticeNow(item.subjectId, item.topic.id, item.subtopic.id)
                    }
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2F6B55] px-3 py-2 text-xs font-semibold text-[#FBF8F2] transition-colors hover:bg-[#245643]"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Practice now</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onPinTopic(item.subjectId, item.topic.id, item.subtopic.id)
                    }
                    className={`inline-flex items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      pinned
                        ? "border-[#2F6B55] bg-[#EAF2ED] text-[#1D4838] dark:bg-emerald-950/50 dark:text-emerald-200"
                        : "border-[#DED4C4] bg-white text-[#4F473E] hover:border-[#2F6B55] dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea]"
                    }`}
                  >
                    {pinned ? <Check className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                    <span>{pinned ? "Pinned" : "Pin"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}