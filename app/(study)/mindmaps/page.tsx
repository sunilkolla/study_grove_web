import { Suspense } from "react";
import { connection } from "next/server";
import { MindMapsPageClient } from "@/components/mindmap/MindMapsPageClient";
import { fetchUserStats } from "@/services/userService.server";

export default async function MindMapsPage() {
  await connection();
  const stats = await fetchUserStats();

  return (
    <Suspense
      fallback={
        <p className="text-sm text-[#6B6257] dark:text-[#a0b9d9]">Loading mind map…</p>
      }
    >
      <MindMapsPageClient yearGroup={stats.yearGroup} examBoard={stats.examBoard} />
    </Suspense>
  );
}