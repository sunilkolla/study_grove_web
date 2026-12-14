import { connection } from "next/server";
import { Suspense } from "react";
import { SchedulePage as SchedulePageClient } from "@/components/schedule/SchedulePage";
import { fetchTasks, getWeekProgress } from "@/services/taskService.server";
import { fetchUserStats } from "@/services/userService.server";

export default async function ScheduleRoutePage() {
  await connection();
  const [tasks, weekProgress, user] = await Promise.all([
    fetchTasks(),
    getWeekProgress(),
    fetchUserStats(),
  ]);

  return (
    <Suspense fallback={<p className="p-6 text-sm text-slate-500">Loading schedule…</p>}>
      <SchedulePageClient
        initialTasks={tasks}
        initialWeekProgress={weekProgress}
        userStats={{
          name: user.name,
          dailyStreak: user.dailyStreak,
          examBoard: user.examBoard ?? "AQA",
          yearGroup: user.yearGroup,
        }}
      />
    </Suspense>
  );
}