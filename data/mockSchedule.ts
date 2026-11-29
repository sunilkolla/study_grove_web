import { addDaysIso, mondayOfWeekIso, todayIso } from "@/lib/revisionDates";
import type { SyllabusSubjectCode } from "@/data/gcseSyllabus";
import type { CreateTaskInput } from "@/services/taskService";
import type { RevisionTaskKind, SubjectCode, TaskItem } from "@/types";

export type ScheduleTab = "today" | "week" | "syllabus";

export type TodayCardType = "current" | "rescue" | "focus";

export type TodayScheduleCard = {
  id: string;
  type: TodayCardType;
  subject: SyllabusSubjectCode;
  subjectCode: SubjectCode;
  subtopicId?: string;
  headline: string;
  badge: string;
  meta: string;
  description?: string;
  xp: number;
  secondaryReward?: string;
  questionCount?: number;
  minutes?: number;
  ctaLabel: string;
  accent: "emerald" | "amber" | "sky";
};

export type ExamCountdownState = {
  label: string;
  daysRemaining: number;
  subject: SyllabusSubjectCode;
};

const STORAGE_EXAM = "studygrove.schedule.examCountdownDismissed";
const STORAGE_QUEUE = "studygrove.schedule.todayQueue";

export const DEFAULT_EXAM_COUNTDOWN: ExamCountdownState = {
  label: "Physics Mock",
  daysRemaining: 14,
  subject: "PHYSICS",
};

export function isExamCountdownDismissed(): boolean {
  try {
    return localStorage.getItem(STORAGE_EXAM) === "1";
  } catch {
    return false;
  }
}

export function dismissExamCountdown(): void {
  try {
    localStorage.setItem(STORAGE_EXAM, "1");
  } catch {
    /* ignore */
  }
}

export function buildDefaultTodayQueue(): TodayScheduleCard[] {
  return [
    {
      id: "today-current",
      type: "current",
      subject: "PHYSICS",
      subjectCode: "PHYSICS",
      subtopicId: "PHYSICS-2.5",
      headline: "Physics · 2.5 Weight & Gravity",
      badge: "Current Topic",
      meta: "5 questions · ~8 mins",
      xp: 30,
      secondaryReward: "+1 Sapling",
      questionCount: 5,
      minutes: 8,
      ctaLabel: "Start 5 Questions",
      accent: "emerald",
    },
    {
      id: "today-rescue",
      type: "rescue",
      subject: "PHYSICS",
      subjectCode: "PHYSICS",
      subtopicId: "PHYSICS-4.3",
      headline: "Physics · 4.3 Resistance",
      badge: "Quick Rescue",
      meta: "4 questions · ~6 mins",
      description:
        "Recent accuracy was 54%—a quick 4-question refresh locks it in.",
      xp: 25,
      secondaryReward: "+10 Water Drops",
      questionCount: 4,
      minutes: 6,
      ctaLabel: "Review 4 Questions",
      accent: "amber",
    },
    {
      id: "today-focus",
      type: "focus",
      subject: "PHYSICS",
      subjectCode: "PHYSICS",
      headline: "25m Deep Focus Sprint",
      badge: "Streak Booster",
      meta: "25 mins focus · ~25 mins",
      description:
        "Keep your study streak glowing and plant a new Scots Pine.",
      xp: 50,
      secondaryReward: "Grow 1 Tree",
      minutes: 25,
      ctaLabel: "Start 25m Focus",
      accent: "sky",
    },
  ];
}

const SWAP_POOL: TodayScheduleCard[] = [
  {
    id: "swap-bio",
    type: "current",
    subject: "BIOLOGY",
    subjectCode: "BIOLOGY",
    subtopicId: "BIOLOGY-4.1.3",
    headline: "Biology · Cell Transport",
    badge: "Current Topic",
    meta: "5 questions · ~8 mins",
    xp: 30,
      secondaryReward: "+1 Sapling",
    questionCount: 5,
    minutes: 8,
    ctaLabel: "Start 5 Questions",
    accent: "emerald",
  },
  {
    id: "swap-maths",
    type: "rescue",
    subject: "MATHS",
    subjectCode: "MATHS",
      subtopicId: "MATHS-1.1",
    headline: "Maths · Algebra refresh",
    badge: "Quick Rescue",
    meta: "4 questions · ~6 mins",
    xp: 25,
    secondaryReward: "+10 Water Drops",
    questionCount: 4,
    minutes: 6,
    ctaLabel: "Review 4 Questions",
    accent: "amber",
  },
];

export function loadTodayQueue(): TodayScheduleCard[] {
  try {
    const raw = localStorage.getItem(STORAGE_QUEUE);
    if (raw) {
      const parsed = JSON.parse(raw) as TodayScheduleCard[];
      if (Array.isArray(parsed) && parsed.length === 3) return parsed;
    }
  } catch {
    /* ignore */
  }
  return buildDefaultTodayQueue();
}

export function saveTodayQueue(queue: TodayScheduleCard[]): void {
  try {
    localStorage.setItem(STORAGE_QUEUE, JSON.stringify(queue));
  } catch {
    /* ignore */
  }
}

export function swapCard(
  queue: TodayScheduleCard[],
  cardId: string,
): TodayScheduleCard[] {
  const idx = queue.findIndex((c) => c.id === cardId);
  if (idx < 0) return queue;
  const alt = SWAP_POOL.find((s) => s.type === queue[idx].type) ?? SWAP_POOL[0];
  const next = [...queue];
  next[idx] = { ...alt, id: queue[idx].id };
  return next;
}

export type WeekRhythmDay = {
  iso: string;
  shortLabel: string;
  dateNum: number;
  minutes: number | null;
  completed: boolean;
  isToday: boolean;
  isRest: boolean;
};

const WEEK_TEMPLATE = [20, 25, 20, 25, 15, 15, null] as const;

export function buildWeekRhythm(
  tasks: TaskItem[],
  anchorDate: string = todayIso(),
): WeekRhythmDay[] {
  const monday = mondayOfWeekIso(anchorDate);
  const today = todayIso();
  const labels = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  return labels.map((shortLabel, i) => {
    const iso = addDaysIso(monday, i);
    const dayTasks = tasks.filter((t) => t.dueDate === iso);
    const completed = dayTasks.length > 0 && dayTasks.every((t) => t.isCompleted);
    const mins = WEEK_TEMPLATE[i];
    return {
      iso,
      shortLabel,
      dateNum: parseInt(iso.slice(8, 10), 10),
      minutes: mins,
      completed,
      isToday: iso === today,
      isRest: mins === null,
    };
  });
}

export function weekTaskRows(
  tasks: TaskItem[],
  anchorDate: string = todayIso(),
): {
  dayLabel: string;
  iso: string;
  task: TaskItem;
  isToday: boolean;
}[] {
  const monday = mondayOfWeekIso(anchorDate);
  const today = todayIso();
  const labels = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const rows: {
    dayLabel: string;
    iso: string;
    task: TaskItem;
    isToday: boolean;
  }[] = [];
  for (let i = 0; i < 7; i++) {
    const iso = addDaysIso(monday, i);
    const dayTasks = tasks.filter((t) => t.dueDate === iso);
    const primary = dayTasks[0];
    if (primary) {
      rows.push({
        dayLabel: labels[i],
        iso,
        task: primary,
        isToday: iso === today,
      });
    }
  }
  return rows;
}

export function planBalancedWeekTaskDrafts(
  weekMonday: string,
): CreateTaskInput[] {
  const drafts: { title: string; subject: SubjectCode; kind: RevisionTaskKind }[] = [
    {
      title: "2.4 Forces & Movement (5 Qs)",
      subject: "PHYSICS",
      kind: "practice",
    },
    {
      title: "Algebraic Simplification Sprint",
      subject: "MATHS",
      kind: "practice",
    },
    {
      title: "Cell Transport Flashcards",
      subject: "BIOLOGY",
      kind: "flashcards",
    },
    {
      title: "2.5 Friction + 4.3 Rescue",
      subject: "PHYSICS",
      kind: "practice",
    },
    {
      title: "2.6 Air & Water Resistance",
      subject: "PHYSICS",
      kind: "practice",
    },
    {
      title: "Group 1 & Group 7 Recap",
      subject: "CHEMISTRY",
      kind: "practice",
    },
  ];
  const minutes = [20, 25, 20, 25, 15, 15];
  return drafts.map((d, i) => ({
    ...d,
    dueDate: addDaysIso(weekMonday, i),
    source: "suggested" as const,
    plannedMinutes: minutes[i],
  }));
}

export function quickBlocksMessage(
  streak: number,
  doneToday: number,
  target = 3,
): string {
  const remaining = Math.max(0, target - doneToday);
  if (remaining === 0) {
    return `Nice — you hit your ${target} blocks today. Keep the ${streak}-day streak alive tomorrow.`;
  }
  return `${remaining} quick block${remaining === 1 ? "" : "s"} to keep your ${streak}-day streak`;
}