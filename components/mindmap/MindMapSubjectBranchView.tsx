"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { MasteryRing } from "./MasteryRing";
import { getMasteryMeta, type MasteryBand } from "@/lib/mindmap/masteryBands";
import { SUBJECT_ACCENT } from "@/lib/mindmap/subjectAccent";
import type { SubjectSummary } from "@/lib/mindmap/buildSubjectSummaries";
import type { SelectedMindMapNode } from "./mindMapTypes";
import type { SyllabusSubjectCode } from "@/data/gcseSyllabus";

type BranchLine = {
  id: string;
  d: string;
  color: string;
  dashed: boolean;
  dimmed: boolean;
};

type MindMapSubjectBranchViewProps = {
  activeSubjectSummary: SubjectSummary;
  bandFilter: MasteryBand;
  selectedNode: SelectedMindMapNode | null;
  isPinned: (
    subject: SyllabusSubjectCode,
    topicId: string,
    subtopicId: string | null,
  ) => boolean;
  onBackToAll: () => void;
  onSelectNode: (node: SelectedMindMapNode) => void;
};

export function MindMapSubjectBranchView({
  activeSubjectSummary,
  bandFilter,
  selectedNode,
  isPinned,
  onBackToAll,
  onSelectNode,
}: MindMapSubjectBranchViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const rootNodeRef = useRef<HTMLDivElement | null>(null);
  const topicRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const subtopicRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [branchLines, setBranchLines] = useState<BranchLine[]>([]);

  const computeLines = useCallback(() => {
    if (!mapContainerRef.current || !rootNodeRef.current) {
      setBranchLines([]);
      return;
    }
    const containerRect = mapContainerRef.current.getBoundingClientRect();
    const rootRect = rootNodeRef.current.getBoundingClientRect();
    const startX = rootRect.right - containerRect.left;
    const startY = rootRect.top - containerRect.top + rootRect.height / 2;

    const lines: BranchLine[] = [];
    for (const topic of activeSubjectSummary.topics) {
      const topicEl = topicRefs.current[topic.id];
      if (!topicEl) continue;
      const tRect = topicEl.getBoundingClientRect();
      const tLeftX = tRect.left - containerRect.left;
      const tRightX = tRect.right - containerRect.left;
      const tMidY = tRect.top - containerRect.top + tRect.height / 2;
      const tMeta = getMasteryMeta(topic.masteryPercent);
      const topicMatchesBand =
        bandFilter === "all" ||
        tMeta.band === bandFilter ||
        topic.subtopics.some(
          (sub) => getMasteryMeta(sub.masteryPercent).band === bandFilter,
        );

      const cp1X = startX + (tLeftX - startX) * 0.48;
      lines.push({
        id: `root-${topic.id}`,
        d: `M ${startX} ${startY} C ${cp1X} ${startY}, ${cp1X} ${tMidY}, ${tLeftX} ${tMidY}`,
        color: tMeta.line,
        dashed: tMeta.dashed,
        dimmed: !topicMatchesBand,
      });

      for (const sub of topic.subtopics) {
        const subEl = subtopicRefs.current[sub.id];
        if (!subEl) continue;
        const sRect = subEl.getBoundingClientRect();
        const sLeftX = sRect.left - containerRect.left;
        const sMidY = sRect.top - containerRect.top + sRect.height / 2;
        const sMeta = getMasteryMeta(sub.masteryPercent);
        const subMatches = bandFilter === "all" || sMeta.band === bandFilter;
        const cp2X = tRightX + (sLeftX - tRightX) * 0.5;
        lines.push({
          id: `${topic.id}-${sub.id}`,
          d: `M ${tRightX} ${tMidY} C ${cp2X} ${tMidY}, ${cp2X} ${sMidY}, ${sLeftX} ${sMidY}`,
          color: sMeta.line,
          dashed: sMeta.dashed,
          dimmed: !subMatches,
        });
      }
    }
    setBranchLines(lines);
  }, [activeSubjectSummary, bandFilter]);

  useLayoutEffect(() => {
    computeLines();
    const raf = window.requestAnimationFrame(computeLines);
    return () => window.cancelAnimationFrame(raf);
  }, [computeLines, selectedNode]);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    const ro = new ResizeObserver(() => computeLines());
    ro.observe(mapContainerRef.current);
    window.addEventListener("resize", computeLines);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", computeLines);
    };
  }, [computeLines]);

  const accent = SUBJECT_ACCENT[activeSubjectSummary.id];

  return (
    <div className="space-y-6">
      <section className="hidden overflow-x-auto rounded-3xl border border-[#E3DBD0] bg-[#FAF7F1]/90 p-6 dark:border-[#2e4a73]/60 dark:bg-[#141d2e]/90 md:block">
        <div ref={mapContainerRef} className="relative min-w-[740px]">
          <svg
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            {branchLines.map((line) => (
              <path
                key={line.id}
                d={line.d}
                fill="none"
                stroke={line.color}
                strokeWidth={line.dashed ? 2.2 : 2}
                strokeDasharray={line.dashed ? "6 5" : undefined}
                strokeLinecap="round"
                opacity={line.dimmed ? 0.16 : 0.85}
                className="transition-opacity duration-200"
              />
            ))}
          </svg>

          <div className="relative z-10 grid grid-cols-[190px_220px_minmax(0,1fr)] items-center gap-12">
            <div
              ref={rootNodeRef}
              className="rounded-3xl border-2 bg-white p-5 text-center shadow-xs dark:bg-[#1a2437]"
              style={{ borderColor: accent.border }}
            >
              <div className="mx-auto flex justify-center">
                <MasteryRing
                  value={activeSubjectSummary.avgMastery}
                  color={accent.dot}
                  size={66}
                  strokeWidth={6}
                />
              </div>
              <h2 className="mt-3 font-display text-xl font-medium text-[#23201C] dark:text-[#f4f7fb]">
                {activeSubjectSummary.label}
              </h2>
              <div className="mt-1 text-xs text-[#6B6257] dark:text-[#a0b9d9]">
                {activeSubjectSummary.focusCount > 0 ? (
                  <span className="font-semibold text-[#8F353B] dark:text-rose-300">
                    {activeSubjectSummary.focusCount} need focus
                  </span>
                ) : (
                  <span className="font-semibold text-[#1D4838] dark:text-emerald-300">
                    All steady
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onBackToAll}
                className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#F4EFE6] px-3 py-1 text-[11px] font-semibold text-[#4F473E] transition-colors hover:bg-[#EAE3D7] dark:bg-[#273853] dark:text-[#cdd9ea]"
              >
                All subjects
              </button>
            </div>

            <div className="flex flex-col justify-center gap-6 py-2">
              {activeSubjectSummary.topics.map((topic) => {
                const tMeta = getMasteryMeta(topic.masteryPercent);
                const isSelected =
                  selectedNode?.topic.id === topic.id && selectedNode.subtopic === null;
                const matchesBand =
                  bandFilter === "all" ||
                  tMeta.band === bandFilter ||
                  topic.subtopics.some(
                    (sub) => getMasteryMeta(sub.masteryPercent).band === bandFilter,
                  );
                const topicPinned = isPinned(activeSubjectSummary.id, topic.id, null);

                return (
                  <button
                    key={topic.id}
                    ref={(el) => {
                      topicRefs.current[topic.id] = el;
                    }}
                    type="button"
                    onClick={() =>
                      onSelectNode({
                        subject: activeSubjectSummary.id,
                        topic,
                        subtopic: null,
                      })
                    }
                    className={`rounded-2xl border bg-white p-3.5 text-left transition-all dark:bg-[#1a2437] ${
                      matchesBand ? "opacity-100" : "opacity-30"
                    } ${
                      isSelected
                        ? "border-[#2F6B55] ring-2 ring-[#2F6B55]/20 shadow-xs"
                        : tMeta.band === "focus"
                          ? "border-[#E6C5C7] hover:border-[#C6535B]"
                          : "border-[#E3DBD0] hover:border-[#2F6B55]/50 dark:border-[#2e4a73]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-[#7A7063]">
                        Topic {topic.index}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${tMeta.badgeBg} ${tMeta.badgeText}`}
                      >
                        {topic.masteryPercent}%
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#23201C] dark:text-[#f4f7fb]">
                      {topic.title}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#6B6257] dark:text-[#a0b9d9]">
                      <span>{topic.subtopics.length} subtopics</span>
                      {topicPinned && (
                        <span className="inline-flex items-center gap-0.5 font-semibold text-[#1D4838] dark:text-emerald-300">
                          <Check className="h-3 w-3" />
                          Pinned
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-center gap-3.5 py-2">
              {activeSubjectSummary.topics.map((topic) => (
                <div key={topic.id} className="space-y-2.5">
                  {topic.subtopics.map((sub) => {
                    const sMeta = getMasteryMeta(sub.masteryPercent);
                    const isSelected = selectedNode?.subtopic?.id === sub.id;
                    const matchesBand = bandFilter === "all" || sMeta.band === bandFilter;
                    const subPinned = isPinned(activeSubjectSummary.id, topic.id, sub.id);

                    return (
                      <button
                        key={sub.id}
                        ref={(el) => {
                          subtopicRefs.current[sub.id] = el;
                        }}
                        type="button"
                        onClick={() =>
                          onSelectNode({
                            subject: activeSubjectSummary.id,
                            topic,
                            subtopic: sub,
                          })
                        }
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border bg-white px-4 py-3 text-left transition-all dark:bg-[#1a2437] ${
                          matchesBand ? "opacity-100" : "opacity-28"
                        } ${
                          isSelected
                            ? "border-[#2F6B55] ring-2 ring-[#2F6B55]/20 shadow-xs"
                            : sMeta.band === "focus"
                              ? "border-[#E6C5C7] hover:border-[#C6535B]"
                              : "border-[#E3DBD0] hover:border-[#2F6B55]/50 dark:border-[#2e4a73]"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: sMeta.dot }}
                            />
                            <span className="text-xs font-semibold text-[#7A7063] tabular-nums">
                              {sub.code}
                            </span>
                            <span className="truncate text-sm font-semibold text-[#23201C] dark:text-[#f4f7fb]">
                              {sub.name}
                            </span>
                            {subPinned && (
                              <span className="shrink-0 rounded-full bg-[#EAF2ED] px-2 py-0.5 text-[10px] font-semibold text-[#1D4838] dark:bg-emerald-950/50 dark:text-emerald-200">
                                Current
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EFEAE0] dark:bg-[#273853]">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${sub.masteryPercent}%`,
                                  backgroundColor: sMeta.dot,
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${sMeta.badgeBg} ${sMeta.badgeText}`}
                          >
                            {sub.masteryPercent}%
                          </span>
                          <span className="mt-0.5 text-[10px] text-[#7A7063]">{sMeta.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-[#E3DBD0] bg-[#FAF7F1]/90 p-4 dark:border-[#2e4a73]/60 dark:bg-[#141d2e]/90 md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-medium text-[#23201C] dark:text-[#f4f7fb]">
              {activeSubjectSummary.label}
            </h2>
            <div className="text-xs text-[#6B6257] dark:text-[#a0b9d9]">
              {activeSubjectSummary.focusCount} subtopics need focus
            </div>
          </div>
          <MasteryRing
            value={activeSubjectSummary.avgMastery}
            color={accent.dot}
            size={52}
          />
        </div>

        <button
          type="button"
          onClick={onBackToAll}
          className="text-xs font-semibold text-[#2F6B55] underline-offset-2 hover:underline"
        >
          All subjects
        </button>

        {activeSubjectSummary.topics.map((topic) => {
          const tMeta = getMasteryMeta(topic.masteryPercent);
          return (
            <div
              key={topic.id}
              className="space-y-2 rounded-2xl border border-[#E3DBD0] bg-white p-3.5 dark:border-[#2e4a73] dark:bg-[#1a2437]"
            >
              <button
                type="button"
                onClick={() =>
                  onSelectNode({
                    subject: activeSubjectSummary.id,
                    topic,
                    subtopic: null,
                  })
                }
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <span className="text-sm font-semibold text-[#23201C] dark:text-[#f4f7fb]">
                  {topic.index}: {topic.title}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${tMeta.badgeBg} ${tMeta.badgeText}`}
                >
                  {topic.masteryPercent}%
                </span>
              </button>

              <div className="space-y-2 border-l-2 border-dashed border-[#DED4C4] pl-3 dark:border-[#2e4a73]">
                {topic.subtopics.map((sub) => {
                  const sMeta = getMasteryMeta(sub.masteryPercent);
                  const matchesBand = bandFilter === "all" || sMeta.band === bandFilter;
                  if (!matchesBand) return null;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() =>
                        onSelectNode({
                          subject: activeSubjectSummary.id,
                          topic,
                          subtopic: sub,
                        })
                      }
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left ${
                        selectedNode?.subtopic?.id === sub.id
                          ? "border-[#2F6B55] bg-[#F2F7F4] dark:bg-emerald-950/30"
                          : "border-[#EBE4D8] bg-[#FAF8F4] dark:border-[#2e4a73] dark:bg-[#141d2e]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[#23201C] dark:text-[#f4f7fb]">
                          {sub.code} {sub.name}
                        </div>
                        <div className="text-[10px] text-[#6B6257]">{sMeta.label}</div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${sMeta.badgeBg} ${sMeta.badgeText}`}
                      >
                        {sub.masteryPercent}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}