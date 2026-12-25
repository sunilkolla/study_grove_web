import { connection } from "next/server";
import { MeditativeBreakPageClient } from "@/components/focus/meditative/MeditativeBreakPageClient";
import { fetchUserStats } from "@/services/userService.server";

export default async function FocusBreakPage() {
  await connection();
  const stats = await fetchUserStats();

  return (
    <MeditativeBreakPageClient
      studentName={stats.name}
      yearGroup={stats.yearGroup}
      curriculum={stats.examBoard ?? "AQA"}
      streakDays={stats.dailyStreak}
      forestTreesCount={stats.forestTreesCount}
    />
  );
}