import { Suspense } from "react";
import { connection } from "next/server";
import { MeditativeFlashcardsClient } from "@/components/flashcards/MeditativeFlashcardsClient";
import { fetchUserStats } from "@/services/userService.server";

export default async function FlashcardsPage() {
  await connection();
  const stats = await fetchUserStats();

  return (
    <Suspense
      fallback={
        <p className="text-sm text-[#6B6257] dark:text-[#a0b9d9]">Loading flashcards…</p>
      }
    >
      <MeditativeFlashcardsClient
        yearGroup={stats.yearGroup}
        examBoard={stats.examBoard}
      />
    </Suspense>
  );
}