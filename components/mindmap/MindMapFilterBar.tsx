"use client";

import type { MasteryBand } from "@/lib/mindmap/masteryBands";
import type { SubjectSummary } from "@/lib/mindmap/buildSubjectSummaries";
import type { TotalBandStats } from "@/lib/mindmap/buildSubjectSummaries";
import type { MindMapViewSubject } from "./mindMapTypes";
type MindMapFilterBarProps = {
  viewSubject: MindMapViewSubject;
  bandFilter: MasteryBand;
  subjectSummaries: SubjectSummary[];
  totalStats: TotalBandStats;
  onSelectSubject: (subject: MindMapViewSubject) => void;
  onSelectBand: (band: MasteryBand) => void;
};

export function MindMapFilterBar({
  viewSubject,
  bandFilter,
  subjectSummaries,
  totalStats,
  onSelectSubject,
  onSelectBand,
}: MindMapFilterBarProps) {
  return (
    <section className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onSelectSubject("all")}
          className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            viewSubject === "all"
              ? "border-[#2F6B55] bg-[#2F6B55] text-[#FBF8F2]"
              : "border-[#E2D9CB] bg-white/85 text-[#4F473E] hover:border-[#2F6B55]/60 dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea] dark:hover:border-emerald-700"
          }`}
        >
          All Subjects ({subjectSummaries.length})
        </button>

        {subjectSummaries.map((subj) => {
          const active = viewSubject === subj.id;
          return (
            <button
              key={subj.id}
              type="button"
              onClick={() => onSelectSubject(subj.id)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[#2F6B55] bg-[#2F6B55] text-[#FBF8F2]"
                  : "border-[#E2D9CB] bg-white/85 text-[#4F473E] hover:border-[#2F6B55]/60 dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea] dark:hover:border-emerald-700"
              }`}
            >
              <span>{subj.label}</span>
              {subj.focusCount > 0 && (
                <span
                  className={`h-2 w-2 rounded-full ${active ? "bg-[#F8C6C8]" : ""}`}
                  style={active ? undefined : { backgroundColor: "#C6535B" }}
                  title={`${subj.focusCount} topic(s) need focus`}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: "all" as const, label: `All (${totalStats.total})`, dot: "#9A9083" },
            { id: "focus" as const, label: `Needs focus (${totalStats.focus})`, dot: "#C6535B" },
            { id: "growing" as const, label: `Growing (${totalStats.growing})`, dot: "#D99636" },
            { id: "steady" as const, label: `Steady (${totalStats.steady})`, dot: "#2F6B55" },
          ] as const
        ).map((item) => {
          const active = bandFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectBand(item.id)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                active
                  ? "border-[#23201C] bg-[#23201C] text-[#FBF8F2] dark:border-[#cdd9ea] dark:bg-[#cdd9ea] dark:text-[#141c2b]"
                  : "border-[#E2D9CB] bg-[#FAF7F1] text-[#5C5349] hover:border-[#BEB4A6] dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#a0b9d9]"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.dot }}
                aria-hidden
              />
              <span className="tabular-nums">{item.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}