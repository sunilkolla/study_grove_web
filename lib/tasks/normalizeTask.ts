import {
  formatDueDateLabel,
  mondayOfWeekIso,
  parseLegacyDueLabel,
} from "@/lib/revisionDates";
import type { TaskItem } from "@/types";

export function normalizeTask(raw: TaskItem): TaskItem {
  const dueDate =
    raw.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(raw.dueDate)
      ? raw.dueDate
      : parseLegacyDueLabel(raw.dueDateLabel ?? "by Today");
  return {
    ...raw,
    dueDate,
    dueDateLabel: formatDueDateLabel(dueDate),
    source: raw.source ?? "manual",
    kind: raw.kind ?? "custom",
    weekOf: raw.weekOf ?? mondayOfWeekIso(dueDate),
  };
}

export function normalizeAllTasks(tasks: TaskItem[]): TaskItem[] {
  return tasks.map(normalizeTask);
}