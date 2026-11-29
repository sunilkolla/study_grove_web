"use client";

import { ArrowLeftRight, Moon, Sparkles, TreePine, Zap } from "lucide-react";
import { SubjectIcon } from "@/components/common/SubjectIcon";
import type { TodayScheduleCard } from "@/data/mockSchedule";
import type { SubjectCode } from "@/types";

type TodayQueueProps = {
  cards: TodayScheduleCard[];
  onPrimaryAction: (card: TodayScheduleCard) => void;
  onSwap: (cardId: string) => void;
  onSnooze: (card: TodayScheduleCard) => void;
};

const ACCENT: Record<TodayScheduleCard["accent"], string> = {
  emerald:
    "border-emerald-200 bg-gradient-to-br from-emerald-50/90 to-white dark:border-emerald-800 dark:from-emerald-950/30 dark:to-[#1a2437]",
  amber:
    "border-amber-200 bg-gradient-to-br from-amber-50/90 to-white dark:border-amber-800 dark:from-amber-950/25 dark:to-[#1a2437]",
  sky: "border-sky-200 bg-gradient-to-br from-sky-50/90 to-white dark:border-sky-800 dark:from-sky-950/25 dark:to-[#1a2437]",
};

function iconFor(card: TodayScheduleCard) {
  if (card.type === "focus") {
    return <Zap className="h-5 w-5 text-sky-600" />;
  }
  return (
    <SubjectIcon
      subject={card.subjectCode as SubjectCode}
      size="sm"
    />
  );
}

export function TodayQueue({
  cards,
  onPrimaryAction,
  onSwap,
  onSnooze,
}: TodayQueueProps) {
  const remaining = cards.length;

  return (
    <section className="space-y-3" aria-labelledby="today-queue-heading">
      <div className="flex items-center justify-between">
        <h2
          id="today-queue-heading"
          className="text-base font-extrabold text-slate-900 dark:text-white"
        >
          Recommended for Today
        </h2>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
          {remaining} remaining
        </span>
      </div>

      <ul className="space-y-3">
        {cards.map((card) => (
          <li
            key={card.id}
            className={`rounded-2xl border p-4 shadow-sm sm:p-5 ${ACCENT[card.accent]}`}
          >
            <div className="flex flex-wrap items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-[#273853]">
                {iconFor(card)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {card.headline}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-slate-700 dark:bg-[#1a2437] dark:text-[#cdd9ea]">
                    {card.badge}
                  </span>
                  <span className="text-slate-500 dark:text-[#a0b9d9]">
                    {card.meta}
                  </span>
                </div>
                {card.description && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#a0b9d9]">
                    {card.description}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" />+{card.xp} XP
                  </span>
                  {card.secondaryReward && (
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-[#cdd9ea]">
                      {card.type === "focus" ? (
                        <TreePine className="h-3.5 w-3.5 text-emerald-600" />
                      ) : null}
                      {card.secondaryReward}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onPrimaryAction(card)}
                className={`w-full rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.98] sm:w-auto ${
                  card.type === "rescue"
                    ? "bg-slate-800 hover:bg-slate-700 dark:bg-slate-700"
                    : "bg-[#10B981] hover:bg-emerald-600"
                }`}
              >
                {card.ctaLabel} ↗
              </button>
              <div className="flex gap-3 text-xs font-semibold text-slate-600 dark:text-[#a0b9d9]">
                <button
                  type="button"
                  onClick={() => onSwap(card.id)}
                  className="inline-flex items-center gap-1 hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  Swap
                </button>
                <button
                  type="button"
                  onClick={() => onSnooze(card)}
                  className="inline-flex items-center gap-1 hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  <Moon className="h-3.5 w-3.5" />
                  Snooze to Tomorrow
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}