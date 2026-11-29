"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DEFAULT_EXAM_COUNTDOWN,
  buildWeekRhythm,
  dismissExamCountdown,
  isExamCountdownDismissed,
  loadTodayQueue,
  planBalancedWeekTaskDrafts,
  quickBlocksMessage,
  saveTodayQueue,
  swapCard,
  type ScheduleTab,
  type TodayScheduleCard,
  weekTaskRows,
} from "@/data/mockSchedule";
import { FOCUS_PRESET, OPEN_FOCUS_TIMER } from "@/lib/focusEvents";
import { notifyTasksChanged, TASKS_CHANGED } from "@/lib/scheduleEvents";
import { requestPracticeForSubtopic } from "@/lib/practiceEvents";
import { addDaysIso, mondayOfWeekIso, todayIso } from "@/lib/revisionDates";
import { useStudyTopicSelection } from "@/hooks/useStudyTopicSelection";
import {
  createTask,
  fetchTasks,
  toggleTaskCompletion,
} from "@/services/taskService";
import type { TaskItem, UserStats } from "@/types";
import { StudyPageFrame } from "@/components/layout/StudyPageFrame";
import { ScheduleHeader } from "./ScheduleHeader";
import { SubjectTopicPicker } from "./SubjectTopicPicker";
import { SyllabusBrowserView } from "./SyllabusBrowserView";
import { TodayQueue } from "./TodayQueue";
import { WeekPlannerView } from "./WeekPlannerView";
import { QuickPracticeModal } from "./QuickPracticeModal";

type SchedulePageProps = {
  initialTasks: TaskItem[];
  initialWeekProgress: { completed: number; total: number };
  userStats: Pick<
    UserStats,
    "name" | "dailyStreak" | "examBoard" | "yearGroup"
  >;
};

const TAB_HINT: Record<ScheduleTab, string> = {
  today: "3 calm steps · No overdue clutter",
  week: "Balanced 15–25m micro-sessions",
  syllabus: "Full GCSE topic & subtopic checklist",
};

export function SchedulePage({
  initialTasks,
  initialWeekProgress,
  userStats,
}: SchedulePageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const topic = useStudyTopicSelection();

  const tabFromUrl = (searchParams.get("tab") as ScheduleTab) || "today";
  const [tab, setTab] = useState<ScheduleTab>(
    tabFromUrl === "week" || tabFromUrl === "syllabus" ? tabFromUrl : "today",
  );
  const [tasks, setTasks] = useState(initialTasks);
  const [weekProgress, setWeekProgress] = useState(initialWeekProgress);
  const [todayQueue, setTodayQueue] = useState<TodayScheduleCard[]>([]);
  const [examVisible, setExamVisible] = useState(true);
  const [selectedWeekDay, setSelectedWeekDay] = useState<string | null>(null);
  const [practiceModal, setPracticeModal] = useState<{
    subtopicId?: string;
    limit: number;
    title?: string;
  } | null>(null);

  const weekMonday = useMemo(() => mondayOfWeekIso(todayIso()), []);
  const today = todayIso();

  const refreshTasks = useCallback(async () => {
    const next = await fetchTasks();
    setTasks(next);
    const done = next.filter(
      (t) => t.dueDate === today && t.isCompleted,
    ).length;
    const weekTotal = next.filter((t) => {
      const mon = weekMonday;
      const sun = addDaysIso(mon, 6);
      return t.dueDate >= mon && t.dueDate <= sun;
    }).length;
    const weekDone = next.filter((t) => {
      const mon = weekMonday;
      const sun = addDaysIso(mon, 6);
      return (
        t.dueDate >= mon && t.dueDate <= sun && t.isCompleted
      );
    }).length;
    setWeekProgress({
      completed: weekDone,
      total: Math.max(weekTotal, weekProgress.total),
    });
    void done;
  }, [today, weekMonday, weekProgress.total]);

  useEffect(() => {
    setTodayQueue(loadTodayQueue());
    setExamVisible(!isExamCountdownDismissed());
  }, []);

  useEffect(() => {
    void refreshTasks();
    const onTasks = () => void refreshTasks();
    window.addEventListener(TASKS_CHANGED, onTasks);
    return () => window.removeEventListener(TASKS_CHANGED, onTasks);
  }, [refreshTasks]);

  useEffect(() => {
    const current = searchParams.get("tab");
    if (current === tab) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.replace(`/schedule?${params.toString()}`, { scroll: false });
  }, [tab, router, searchParams]);

  const doneToday = tasks.filter(
    (t) => t.dueDate === today && t.isCompleted,
  ).length;

  const pinnedSubtopicId = topic.hydrated
    ? topic.currentBySubject[topic.focusSubject]
    : undefined;

  const handleTab = (next: ScheduleTab) => setTab(next);

  const handleDismissExam = () => {
    dismissExamCountdown();
    setExamVisible(false);
  };

  const openQuickPractice = (card: TodayScheduleCard) => {
    if (card.type === "focus") {
      window.dispatchEvent(new Event(OPEN_FOCUS_TIMER));
      window.dispatchEvent(
        new CustomEvent(FOCUS_PRESET, {
          detail: { subject: card.subjectCode, mode: "subject" },
        }),
      );
      router.push("/focus");
      return;
    }
    setPracticeModal({
      subtopicId: card.subtopicId,
      limit: card.questionCount ?? 5,
      title: card.headline,
    });
  };

  const handlePracticeSubtopic = (subtopicId: string) => {
    setPracticeModal({ subtopicId, limit: 5 });
  };

  const handlePracticeNav = (subtopicId: string) => {
    requestPracticeForSubtopic(subtopicId);
    router.push("/dashboard#practice-quiz");
  };

  const handlePin = (subtopicId: string) => {
    topic.pinAsCurrent(subtopicId);
  };

  const handleSwap = (cardId: string) => {
    const next = swapCard(todayQueue, cardId);
    setTodayQueue(next);
    saveTodayQueue(next);
  };

  const handleSnooze = async (card: TodayScheduleCard) => {
    await createTask({
      title: card.headline,
      subject: card.subjectCode,
      dueDate: addDaysIso(today, 1),
      kind: card.type === "focus" ? "focus" : "practice",
      source: "suggested",
      plannedMinutes: card.minutes,
    });
    notifyTasksChanged();
    const next = todayQueue.filter((c) => c.id !== card.id);
    setTodayQueue(next);
    saveTodayQueue(next);
  };

  const handlePlanWeek = async () => {
    const drafts = planBalancedWeekTaskDrafts(weekMonday);
    for (const d of drafts) {
      await createTask(d);
    }
    notifyTasksChanged();
    await refreshTasks();
    setTab("week");
  };

  const handleToggleTask = async (id: string) => {
    await toggleTaskCompletion(id);
    notifyTasksChanged();
    await refreshTasks();
  };

  const days = buildWeekRhythm(tasks);
  const rows = weekTaskRows(tasks);

  const streakMessage = quickBlocksMessage(
    userStats.dailyStreak,
    doneToday,
    3,
  );

  return (
    <StudyPageFrame as="section">
      <ScheduleHeader
        userName={userStats.name}
        streakMessage={streakMessage}
        doneToday={doneToday}
        tab={tab}
        onTabChange={handleTab}
        examCountdown={examVisible ? DEFAULT_EXAM_COUNTDOWN : null}
        onDismissExam={handleDismissExam}
        tabHint={TAB_HINT[tab]}
        todayQueueCount={todayQueue.length}
      />

      {tab === "today" && (
        <>
          <TodayQueue
            cards={todayQueue}
            onPrimaryAction={openQuickPractice}
            onSwap={handleSwap}
            onSnooze={(c) => void handleSnooze(c)}
          />
          {topic.hydrated && (
            <SubjectTopicPicker
              pinnedSubtopicId={pinnedSubtopicId}
              onPractice={handlePracticeSubtopic}
              onPin={handlePin}
            />
          )}
        </>
      )}

      {tab === "week" && (
        <WeekPlannerView
          days={days}
          weekRows={rows}
          weekDone={weekProgress.completed}
          weekTotal={Math.max(weekProgress.total, rows.length, 6)}
          selectedDay={selectedWeekDay}
          onSelectDay={setSelectedWeekDay}
          onPlanWeek={() => void handlePlanWeek()}
          onToggleTask={(id) => void handleToggleTask(id)}
          onDoToday={() => setTab("today")}
        />
      )}

      {tab === "syllabus" && topic.hydrated && (
        <SyllabusBrowserView
          pinnedSubtopicId={pinnedSubtopicId}
          onPractice={handlePracticeSubtopic}
          onPin={handlePin}
        />
      )}

      <QuickPracticeModal
        open={Boolean(practiceModal)}
        onClose={() => setPracticeModal(null)}
        subtopicId={practiceModal?.subtopicId}
        questionLimit={practiceModal?.limit ?? 5}
        title={practiceModal?.title}
        yearGroup={userStats.yearGroup}
        examBoard={userStats.examBoard ?? "AQA"}
        onComplete={() => {
          notifyTasksChanged();
          void refreshTasks();
        }}
      />

      <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs dark:border-[#2e4a73]">
        <button
          type="button"
          onClick={() => handlePracticeNav(pinnedSubtopicId ?? "PHYSICS-2.5")}
          className="font-semibold text-emerald-700 underline dark:text-emerald-400"
        >
          Open full practice hub →
        </button>
      </div>
    </StudyPageFrame>
  );
}