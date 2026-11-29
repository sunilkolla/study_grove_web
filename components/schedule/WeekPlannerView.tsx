"use client";

import { Check, Wand2 } from "lucide-react";
import { SubjectIcon } from "@/components/common/SubjectIcon";
import type { WeekRhythmDay } from "@/data/mockSchedule";
import { TASK_KIND_META } from "@/lib/taskDisplay";
import type { TaskItem } from "@/types";

type WeekPlannerViewProps = {
  days: WeekRhythmDay[];
  weekRows: { dayLabel: string; iso: string; task: TaskItem; isToday: boolean }[];
  weekDone: number;
  weekTotal: number;
  selectedDay: string | null;
  onSelectDay: (iso: string | null) => void;
  onPlanWeek: () => void;
  onToggleTask: (id: string) => void;
  onDoToday: (task: TaskItem) => void;
};

export function WeekPlannerView({
  days,
  weekRows,
  weekDone,
  weekTotal,
  selectedDay,
  onSelectDay,
  onPlanWeek,
  onToggleTask,
  onDoToday,
}: WeekPlannerViewProps) {
  const filteredRows = selectedDay
    ? weekRows.filter((r) => r.iso === selectedDay)
    : weekRows;

  return (
    <section className="space-y-5" aria-labelledby="week-planner-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="week-planner-heading"
              className="text-lg font-extrabold text-slate-900 dark:text-white"
            >
              This Week&apos;s Rhythm
            </h2>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
              {weekDone}/{weekTotal} done
            </span>
          </div>
          <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-[#a0b9d9]">
            Short 15–25 min micro-sessions spread calmly across the week — click
            any day to filter.
          </p>
        </div>
        <button
          type="button"
          onClick={onPlanWeek}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-600"
        >
          <Wand2 className="h-4 w-4" />
          Plan my week
        </button>
      </div>

      <WeekDayStrip
        days={days}
        selectedDay={selectedDay}
        onSelectDay={onSelectDay}
      />

      <ul className="space-y-2">
        {filteredRows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-[#2e4a73] dark:text-[#a0b9d9]">
            {selectedDay
              ? "No session planned for this day — try Plan my week."
              : "Generate a calm week with Plan my week."}
          </p>
        ) : (
          filteredRows.map(({ dayLabel, task, isToday }) => {
            const kind = TASK_KIND_META[task.kind];
            return (
              <li
                key={task.id}
                className={`flex flex-col gap-3 rounded-xl border bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:bg-[#273853] ${
                  isToday
                    ? "border-emerald-400 ring-1 ring-emerald-500/30"
                    : "border-slate-200 dark:border-[#2e4a73]"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="w-10 shrink-0 text-xs font-extrabold uppercase text-slate-500 dark:text-[#a0b9d9]">
                    {dayLabel}
                  </span>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 dark:bg-[#1a2437]">
                    <SubjectIcon subject={task.subject} size="sm" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-bold ${
                        task.isCompleted
                          ? "text-slate-400 line-through"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {kind.label} ({task.plannedMinutes ?? 15}m) — {task.title}
                    </p>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      +{task.isCompleted ? 0 : 25} XP
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  {task.isCompleted ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/50">
                      <Check className="h-3.5 w-3.5" />
                      Done
                    </span>
                  ) : isToday ? (
                    <button
                      type="button"
                      onClick={() => onDoToday(task)}
                      className="rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Do Today ↗
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-[#2e4a73]"
                    >
                      Mark done
                    </button>
                  )}
                </div>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}

function WeekDayStrip({
  days,
  selectedDay,
  onSelectDay,
}: {
  days: WeekRhythmDay[];
  selectedDay: string | null;
  onSelectDay: (iso: string | null) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {days.map((day) => {
        const selected = selectedDay === day.iso;
        const isActive = day.isToday;
        return (
          <button
            key={day.iso}
            type="button"
            onClick={() => onSelectDay(selected ? null : day.iso)}
            className={`flex min-w-[4.5rem] flex-col items-center rounded-xl border px-2 py-2 text-center transition ${
              isActive
                ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
                : selected
                  ? "border-slate-400 bg-white dark:bg-[#273853]"
                  : "border-slate-200 bg-white dark:border-[#2e4a73] dark:bg-[#1a2437]"
            }`}
          >
            <span className="text-[10px] font-bold text-slate-500 dark:text-[#a0b9d9]">
              {day.shortLabel}
            </span>
            <span className="text-lg font-extrabold text-slate-900 dark:text-white">
              {day.isRest ? "·" : day.dateNum}
            </span>
            {day.completed ? (
              <Check className="mt-1 h-4 w-4 text-emerald-600" />
            ) : day.isRest ? (
              <span className="mt-1 text-[10px] font-semibold text-slate-400">
                Rest
              </span>
            ) : (
              <span className="mt-1 text-[10px] font-bold text-slate-600 dark:text-[#cdd9ea]">
                {day.minutes}m
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}