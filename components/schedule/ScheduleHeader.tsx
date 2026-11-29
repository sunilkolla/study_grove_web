"use client";

import { Calendar, Flame, X } from "lucide-react";
import type { ScheduleTab } from "@/data/mockSchedule";
import type { ExamCountdownState } from "@/data/mockSchedule";

type ScheduleHeaderProps = {
  userName: string;
  streakMessage: string;
  doneToday: number;
  tab: ScheduleTab;
  onTabChange: (tab: ScheduleTab) => void;
  examCountdown: ExamCountdownState | null;
  onDismissExam: () => void;
  tabHint: string;
  todayQueueCount?: number;
};

const TABS: { id: ScheduleTab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "Week" },
  { id: "syllabus", label: "Syllabus" },
];

export function ScheduleHeader({
  userName,
  streakMessage,
  doneToday,
  tab,
  onTabChange,
  examCountdown,
  onDismissExam,
  tabHint,
  todayQueueCount = 3,
}: ScheduleHeaderProps) {
  return (
    <div className="space-y-4">
      <header className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f5132] via-[#0d4730] to-[#1e293b] px-4 py-5 text-white shadow-md sm:px-6 sm:py-6">
        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-200/90">
          Your study plan
        </p>
        <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
          Today&apos;s Focus, {userName.split(" ")[0]}
        </h1>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-emerald-50/95">
          <Flame className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
          {streakMessage}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {examCountdown && (
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-100">
              <Calendar className="h-3.5 w-3.5" aria-hidden />
              {examCountdown.daysRemaining} days to {examCountdown.label}
              <button
                type="button"
                onClick={onDismissExam}
                className="rounded-full p-0.5 hover:bg-white/20"
                aria-label="Dismiss exam countdown"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          <span className="rounded-full bg-black/25 px-3 py-1 text-xs font-bold">
            {doneToday} done today
          </span>
        </div>
      </header>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-full max-w-md rounded-xl bg-slate-100 p-0.5 text-xs font-bold dark:bg-[#273853] sm:w-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 transition sm:flex-initial ${
                tab === t.id
                  ? "bg-[#10B981] text-white shadow-sm"
                  : "text-slate-600 dark:text-[#a0b9d9]"
              }`}
            >
              {t.label}
              {t.id === "today" && (
                <span
                  className={`rounded-full px-1.5 py-px text-[10px] ${
                    tab === "today"
                      ? "bg-white/20"
                      : "bg-slate-200 dark:bg-[#1a2437]"
                  }`}
                >
                  {todayQueueCount}
                </span>
              )}
            </button>
          ))}
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-[#a0b9d9]">
          {tabHint}
        </p>
      </div>
    </div>
  );
}