"use client";

import type { ExamBoard } from "@/types/index";
import { SidebarNavContent } from "./SidebarNavContent";

type SidebarNavProps = {
  forestTreesCount: number;
  examBoard: ExamBoard;
  studentName: string;
  dailyStreak: number;
  newQuestionsCount?: number;
  onOpenGrove?: () => void;
};

export function SidebarNav({
  forestTreesCount,
  examBoard,
  studentName,
  dailyStreak,
  newQuestionsCount,
  onOpenGrove,
}: SidebarNavProps) {
  return (
    <aside
      className="sticky top-0 z-30 hidden h-screen w-[240px] shrink-0 select-none flex-col border-r border-[#cdd9ea]/60 bg-white text-[#1a2437] transition-colors duration-200 dark:border-[#2e4a73]/60 dark:bg-[#1a2437] dark:text-[#f4f7fb] lg:flex"
      aria-label="Main navigation"
    >
      <div className="flex h-full min-h-0 flex-col">
      <SidebarNavContent
        forestTreesCount={forestTreesCount}
        examBoard={examBoard}
        studentName={studentName}
        dailyStreak={dailyStreak}
        newQuestionsCount={newQuestionsCount}
        onOpenGrove={onOpenGrove}
      />
      </div>
    </aside>
  );
}