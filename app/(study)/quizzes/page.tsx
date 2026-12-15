import { Suspense } from "react";
import { connection } from "next/server";
import { QuizzesPageClient } from "@/components/quiz/QuizzesPageClient";
import { fetchNewQuestionsSummaryServer } from "@/services/questionBankActivityService.server";
import { fetchPracticeQuestions } from "@/services/questionService.server";
import { fetchUserStats } from "@/services/userService.server";

export default async function QuizzesPage() {
  await connection();
  const stats = await fetchUserStats();
  const questions = await fetchPracticeQuestions({
    yearGroup: stats.yearGroup,
    examBoard: stats.examBoard,
  });
  const newSummary = await fetchNewQuestionsSummaryServer({
    yearGroup: stats.yearGroup,
    examBoard: stats.examBoard,
  });

  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading…</p>}>
      <QuizzesPageClient
        questions={questions}
        yearGroup={stats.yearGroup}
        examBoard={stats.examBoard}
        initialNewSummary={newSummary}
      />
    </Suspense>
  );
}