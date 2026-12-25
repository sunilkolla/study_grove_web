"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { SidebarNavContent, type SidebarNavContentProps } from "./SidebarNavContent";
import type { ExamBoard } from "@/types";

type MobileNavDrawerProps = SidebarNavContentProps & {
  open: boolean;
  onClose: () => void;
  forestTreesCount: number;
  examBoard: ExamBoard;
  newQuestionsCount?: number;
};

export function MobileNavDrawer({
  open,
  onClose,
  forestTreesCount,
  examBoard,
  studentName,
  dailyStreak,
  newQuestionsCount,
  onOpenGrove,
}: MobileNavDrawerProps) {
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
        aria-label="Close navigation menu"
        onClick={onClose}
      />
      <aside
        className="safe-area-top safe-area-bottom absolute left-0 top-0 flex h-full w-[min(100%,280px)] flex-col overflow-hidden border-r border-[#cdd9ea]/60 bg-white text-[#1a2437] shadow-xl dark:border-[#2e4a73]/60 dark:bg-[#1a2437] dark:text-[#f4f7fb]"
        aria-modal="true"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-end border-b border-[#e8edf6] p-2 dark:border-[#2e4a73]/60">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-[#a0b9d9] dark:hover:bg-[#273853]"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <SidebarNavContent
            forestTreesCount={forestTreesCount}
            examBoard={examBoard}
            studentName={studentName}
            dailyStreak={dailyStreak}
            newQuestionsCount={newQuestionsCount}
            onOpenGrove={onOpenGrove}
            onNavigate={onClose}
          />
        </div>
      </aside>
    </div>
  );
}