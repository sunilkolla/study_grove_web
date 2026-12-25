"use client";

import { Check, MapPin, Play } from "lucide-react";
import { getMasteryMeta } from "@/lib/mindmap/masteryBands";
import type { SubjectSummary } from "@/lib/mindmap/buildSubjectSummaries";
import type { SelectedMindMapNode } from "./mindMapTypes";

type MindMapSelectedNodePanelProps = {
  activeSubjectSummary: SubjectSummary;
  selectedNode: SelectedMindMapNode;
  nodePinned: boolean;
  onPin: () => void;
  onPractice: () => void;
};

export function MindMapSelectedNodePanel({
  activeSubjectSummary,
  selectedNode,
  nodePinned,
  onPin,
  onPractice,
}: MindMapSelectedNodePanelProps) {
  const mastery = selectedNode.subtopic
    ? selectedNode.subtopic.masteryPercent
    : selectedNode.topic.masteryPercent;
  const meta = getMasteryMeta(mastery);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-[#E3DBD0] bg-white/95 p-5 dark:border-[#2e4a73]/60 dark:bg-[#1a2437]/95 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#7A7063] dark:text-[#a0b9d9]">
            {activeSubjectSummary.label} · {selectedNode.topic.title}
            {selectedNode.subtopic ? ` · ${selectedNode.subtopic.code}` : ""}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${meta.badgeBg} ${meta.badgeText}`}
          >
            {mastery}% · {meta.label}
          </span>
        </div>

        <h3 className="font-display text-xl font-medium text-[#23201C] dark:text-[#f4f7fb]">
          {selectedNode.subtopic ? selectedNode.subtopic.name : selectedNode.topic.title}
        </h3>

        <p className="max-w-2xl text-sm text-[#6B6257] dark:text-[#a0b9d9]">
          {selectedNode.subtopic
            ? selectedNode.subtopic.description
            : `Covers ${selectedNode.topic.subtopics.map((s) => s.name).join(", ")}.`}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onPin}
          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
            nodePinned
              ? "border-[#2F6B55] bg-[#EAF2ED] text-[#1D4838] dark:bg-emerald-950/50 dark:text-emerald-200"
              : "border-[#DED4C4] bg-white text-[#3C352D] hover:border-[#2F6B55] dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#cdd9ea]"
          }`}
        >
          {nodePinned ? <Check className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
          <span>{nodePinned ? "Pinned as current" : "Pin as current"}</span>
        </button>

        <button
          type="button"
          onClick={onPractice}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#2F6B55] px-5 py-2 text-xs font-semibold text-[#FBF8F2] transition-colors hover:bg-[#245643]"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>
            {selectedNode.subtopic ? "Practice this subtopic" : "Practice whole topic"}
          </span>
        </button>
      </div>
    </section>
  );
}