import { academicPlanRowToDomain } from "@/lib/supabase/mappers";
import { getAuthenticatedSupabase } from "@/lib/supabase/getClientForService";
import type { AcademicYearPlan } from "@/types";
import {
  getSessionAcademicYearPlan,
  setSessionAcademicYearPlan,
} from "./mockSessionStore";

export async function loadAcademicYearPlan(): Promise<AcademicYearPlan> {
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) {
    return getSessionAcademicYearPlan();
  }
  const { data, error } = await ctx.supabase
    .from("academic_year_plans")
    .select("*")
    .eq("user_id", ctx.userId)
    .maybeSingle();
  if (error || !data) {
    return getSessionAcademicYearPlan();
  }
  return academicPlanRowToDomain(data);
}

export async function saveAcademicYearPlan(
  plan: AcademicYearPlan,
): Promise<AcademicYearPlan> {
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) {
    setSessionAcademicYearPlan(plan);
    return plan;
  }
  await ctx.supabase.from("academic_year_plans").upsert({
    user_id: ctx.userId,
    year_label: plan.yearLabel,
    year_group: plan.yearGroup,
    exam_board: plan.examBoard,
    term_goals: plan.termGoals,
    milestones: plan.milestones,
    updated_at: new Date().toISOString(),
  });
  return plan;
}