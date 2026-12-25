"use client";

import { GitBranch } from "lucide-react";
import { CompanionArtwork } from "@/components/meditative/CompanionArtwork";
import type { CompanionId } from "@/types/meditative";

type MindMapHeaderProps = {
  companionId: CompanionId;
  companionName: string;
  companionAuraColor: string;
  focusSubtopicCount: number;
};

export function MindMapHeader({
  companionId,
  companionName,
  companionAuraColor,
  focusSubtopicCount,
}: MindMapHeaderProps) {
  return (
    <section className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#E3DBD0] bg-white/85 p-5 dark:border-[#2e4a73]/60 dark:bg-[#1a2437]/90 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2F6B55] dark:text-emerald-400">
          <GitBranch className="h-3.5 w-3.5" />
          <span>Study Mind Map</span>
        </div>
        <h1 className="font-display text-2xl font-medium text-[#23201C] dark:text-[#f4f7fb] sm:text-3xl">
          Where your focus helps most
        </h1>
        <p className="max-w-xl text-sm text-[#6B6257] dark:text-[#a0b9d9]">
          Explore every subject as a gentle branch map. Dashed rose branches need your attention
          first — click any node to pin or practice it calmly.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-[#E3DBD0] bg-[#FAF7F1] px-4 py-3 dark:border-[#2e4a73]/60 dark:bg-[#141d2e]">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: `${companionAuraColor}55` }}
        >
          <CompanionArtwork companionId={companionId} mood="calm" size={44} />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#23201C] dark:text-[#f4f7fb]">
            {companionName}&apos;s whisper
          </div>
          <div className="text-xs text-[#6B6257] dark:text-[#a0b9d9]">
            {focusSubtopicCount} subtopics need gentle focus
          </div>
        </div>
      </div>
    </section>
  );
}