import "server-only";

import { addDaysIso, mondayOfWeekIso, todayIso } from "@/lib/revisionDates";
import { normalizeAllTasks } from "@/lib/tasks/normalizeTask";
import type { TaskItem } from "@/types";
import { loadAllTasks } from "./taskPersistence.server";

export async function fetchTasks(): Promise<TaskItem[]> {
  const tasks = await loadAllTasks();
  return normalizeAllTasks(tasks);
}

async function fetchTasksForWeek(weekMonday: string): Promise<TaskItem[]> {
  const end = addDaysIso(weekMonday, 6);
  const tasks = await fetchTasks();
  return tasks.filter((t) => t.dueDate >= weekMonday && t.dueDate <= end);
}

export async function getWeekProgress(): Promise<{
  completed: number;
  total: number;
}> {
  const monday = mondayOfWeekIso(todayIso());
  const weekTasks = await fetchTasksForWeek(monday);
  return {
    completed: weekTasks.filter((t) => t.isCompleted).length,
    total: weekTasks.length,
  };
}