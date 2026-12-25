"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { loadMeditativePrefs } from "@/lib/meditative/prefs";
import {
  clearLastPlanted,
  loadLastPlanted,
} from "@/lib/meditative/sessionConfig";
import type { MeditativeUiState } from "@/types/meditative";
import { MindfulBreakClient } from "./MindfulBreakClient";

type MeditativeBreakPageClientProps = {
  studentName: string;
  yearGroup: string;
  curriculum: string;
  streakDays: number;
  forestTreesCount: number;
};

export function MeditativeBreakPageClient({
  studentName,
  yearGroup,
  curriculum,
  streakDays,
  forestTreesCount,
}: MeditativeBreakPageClientProps) {
  const router = useRouter();
  const prefs = loadMeditativePrefs();
  const lastPlanted = loadLastPlanted();

  const uiState: MeditativeUiState = useMemo(
    () => ({
      ...prefs,
      studentName,
      yearGroup,
      curriculum,
      streakDays,
      trees: [],
    }),
    [prefs, studentName, yearGroup, curriculum, streakDays],
  );

  const lastTree = lastPlanted
    ? {
        id: "last-planted",
        species: lastPlanted.species,
        subject: "Focus",
        minutes: lastPlanted.minutes,
        plantedAt: "Just now",
        note: `${lastPlanted.reflectedCount} quiet reflections`,
      }
    : null;

  useEffect(() => {
    if (!lastTree) router.replace("/focus");
  }, [lastTree, router]);

  if (!lastTree) return null;

  return (
    <MindfulBreakClient
      state={uiState}
      lastPlantedTree={lastTree}
      lastReflectedCount={lastPlanted?.reflectedCount ?? 0}
      treeCount={forestTreesCount}
      onStartBreakOrNext={() => {
        clearLastPlanted();
        router.push("/focus");
      }}
      onReturnHome={() => {
        clearLastPlanted();
        router.push("/focus");
      }}
    />
  );
}