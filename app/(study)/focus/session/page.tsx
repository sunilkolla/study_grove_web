import { connection } from "next/server";
import { MeditativeSessionPageClient } from "@/components/focus/meditative/MeditativeSessionPageClient";
import { fetchForestTrees } from "@/services/groveService.server";
import { fetchUserStats } from "@/services/userService.server";

export default async function FocusSessionPage() {
  await connection();
  const [trees, stats] = await Promise.all([
    fetchForestTrees(),
    fetchUserStats(),
  ]);

  return (
    <MeditativeSessionPageClient
      initialTrees={trees}
      forestTreesCount={stats.forestTreesCount}
      studentName={stats.name}
      yearGroup={stats.yearGroup}
      curriculum={stats.examBoard ?? "AQA"}
      streakDays={stats.dailyStreak}
    />
  );
}