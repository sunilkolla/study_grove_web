import { notFound } from "next/navigation";
import { connection } from "next/server";
import { QuestionAdminClient } from "@/components/admin/QuestionAdminClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMockAuthEnabled, isSupabaseConfigured } from "@/lib/supabase/env";
import {
  practiceQuestionRowToDomain,
  type PracticeQuestionRow,
} from "@/lib/supabase/mappers";

export default async function AdminQuestionsPage() {
  await connection();
  if (!isSupabaseConfigured() || isMockAuthEnabled()) {
    notFound();
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    notFound();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_content_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.is_content_admin) {
    notFound();
  }

  const { data: rows } = await supabase
    .from("practice_questions")
    .select("*")
    .order("updated_at", { ascending: false });

  const items = ((rows ?? []) as PracticeQuestionRow[]).map(
    practiceQuestionRowToDomain,
  );

  return <QuestionAdminClient initialQuestions={items} />;
}