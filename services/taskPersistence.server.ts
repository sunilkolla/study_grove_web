import "server-only";

import { normalizeTask } from "@/lib/tasks/normalizeTask";
import { taskItemToRow, taskRowToItem } from "@/lib/supabase/mappers";
import { getAuthenticatedSupabaseServer } from "@/lib/supabase/serverAuth";
import type { TaskItem } from "@/types";
import { getSessionTasks, setSessionTasks } from "./mockSessionStore";

export async function loadAllTasks(): Promise<TaskItem[]> {
  const ctx = await getAuthenticatedSupabaseServer();
  if (!ctx) {
    return getSessionTasks();
  }
  const { data, error } = await ctx.supabase
    .from("tasks")
    .select("*")
    .eq("user_id", ctx.userId)
    .order("due_date", { ascending: true });
  if (error || !data) {
    return [];
  }
  return data.map((row) => normalizeTask(taskRowToItem(row)));
}

export async function saveAllTasks(tasks: TaskItem[]): Promise<TaskItem[]> {
  const normalized = tasks.map(normalizeTask);
  const ctx = await getAuthenticatedSupabaseServer();
  if (!ctx) {
    setSessionTasks(normalized);
    return getSessionTasks();
  }
  const rows = normalized.map((t) => taskItemToRow(t, ctx.userId));
  const { error: delError } = await ctx.supabase
    .from("tasks")
    .delete()
    .eq("user_id", ctx.userId);
  if (delError) {
    console.error("saveAllTasks delete", delError.message);
  }
  if (rows.length > 0) {
    const { error: insError } = await ctx.supabase.from("tasks").insert(rows);
    if (insError) {
      console.error("saveAllTasks insert", insError.message);
    }
  }
  return normalized;
}