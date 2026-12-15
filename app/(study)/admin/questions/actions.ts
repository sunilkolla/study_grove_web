"use server";

import { revalidatePath } from "next/cache";
import { practiceQuestionToRow } from "@/lib/supabase/mappers";
import { requireContentAdmin } from "@/lib/admin/requireContentAdmin.server";
import {
  validatePracticeQuestion,
  validateQuestionBank,
} from "@/lib/questions/validatePracticeQuestion";
import type { PracticeQuestion } from "@/types";

export type AdminActionResult =
  | { ok: true }
  | { ok: false; errors: string[] };

function formatIssues(issues: { id: string; rule: string; message: string }[]) {
  return issues.map((i) => `[${i.id}] ${i.rule}: ${i.message}`);
}

export async function importQuestionsDraft(
  json: string,
): Promise<AdminActionResult> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, errors: ["Invalid JSON"] };
  }
  if (!Array.isArray(parsed)) {
    return { ok: false, errors: ["Expected a JSON array of questions"] };
  }

  const questions = parsed as PracticeQuestion[];
  const bankIssues = validateQuestionBank(
    questions.map((q) => ({ ...q, status: "draft" as const })),
  );
  if (bankIssues.length > 0) {
    return { ok: false, errors: formatIssues(bankIssues) };
  }

  try {
    const { supabase, user } = await requireContentAdmin();
    const rows = questions.map((q) => {
      const draft: PracticeQuestion = { ...q, status: "draft" };
      const row = practiceQuestionToRow(draft, user.id);
      return { ...row, status: "draft", reviewed_at: null };
    });
    const { error } = await supabase.from("practice_questions").upsert(rows);
    if (error) {
      return { ok: false, errors: [error.message] };
    }
    revalidatePath("/admin/questions");
    revalidatePath("/quizzes");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      errors: [e instanceof Error ? e.message : "Import failed"],
    };
  }
}

export async function publishQuestion(id: string): Promise<AdminActionResult> {
  try {
    const { supabase } = await requireContentAdmin();
    const { data, error: fetchError } = await supabase
      .from("practice_questions")
      .select("payload")
      .eq("id", id)
      .maybeSingle();
    if (fetchError || !data) {
      return { ok: false, errors: ["Question not found"] };
    }
    const q = { ...(data.payload as PracticeQuestion), status: "reviewed" as const };
    const issues = validatePracticeQuestion(q);
    if (issues.length > 0) {
      return { ok: false, errors: formatIssues(issues) };
    }
    const now = new Date().toISOString();
    const { error } = await supabase
      .from("practice_questions")
      .update({
        status: "reviewed",
        reviewed_at: now,
        updated_at: now,
        payload: q,
      })
      .eq("id", id);
    if (error) {
      return { ok: false, errors: [error.message] };
    }
    revalidatePath("/admin/questions");
    revalidatePath("/quizzes");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      errors: [e instanceof Error ? e.message : "Publish failed"],
    };
  }
}

export async function deleteQuestion(id: string): Promise<AdminActionResult> {
  try {
    const { supabase } = await requireContentAdmin();
    const { error } = await supabase
      .from("practice_questions")
      .delete()
      .eq("id", id);
    if (error) {
      return { ok: false, errors: [error.message] };
    }
    revalidatePath("/admin/questions");
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      errors: [e instanceof Error ? e.message : "Delete failed"],
    };
  }
}