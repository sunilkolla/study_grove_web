import { connection } from "next/server";
import { MeditativeFocusHubClient } from "@/components/focus/meditative/MeditativeFocusHubClient";
import { fetchForestTrees } from "@/services/groveService.server";
import { fetchUserStats } from "@/services/userService.server";

export default async function FocusPage() {
  await connection();
  const [trees, stats] = await Promise.all([
    fetchForestTrees(),
    fetchUserStats(),
  ]);

  return <MeditativeFocusHubClient trees={trees} stats={stats} />;
}