"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { meditativeSubjectToCode } from "@/lib/meditative/subjectBridge";
import { forestTreesToGroveFooter } from "@/lib/meditative/forestTreeVisual";
import {
  loadMeditativePrefs,
  saveMeditativePrefs,
} from "@/lib/meditative/prefs";
import {
  clearActiveSession,
  loadActiveSession,
  saveLastPlanted,
} from "@/lib/meditative/sessionConfig";
import { notifyShellDataChanged } from "@/lib/shellEvents";
import { completeFocusSession } from "@/services/focusService";
import { fetchForestTrees } from "@/services/groveService";
import { speciesToBotanical } from "@/lib/meditative/forestTreeVisual";
import type { ForestTree } from "@/types";
import type { MeditativeUiState } from "@/types/meditative";
import { soundEngine } from "@/lib/meditative/soundscapes";
import { FocusSanctuaryClient } from "./FocusSanctuaryClient";

type MeditativeSessionPageClientProps = {
  initialTrees: ForestTree[];
  forestTreesCount: number;
  studentName: string;
  yearGroup: string;
  curriculum: string;
  streakDays: number;
};

export function MeditativeSessionPageClient({
  initialTrees,
  forestTreesCount,
  studentName,
  yearGroup,
  curriculum,
  streakDays,
}: MeditativeSessionPageClientProps) {
  const router = useRouter();
  const [trees, setTrees] = useState(initialTrees);
  const [session, setSession] = useState(() => loadActiveSession());

  useEffect(() => {
    if (!session) {
      router.replace("/focus");
    }
  }, [session, router]);

  useEffect(() => {
    return () => {
      soundEngine.stop();
    };
  }, []);

  const uiState: MeditativeUiState | null = useMemo(() => {
    if (!session) return null;
    const prefs = loadMeditativePrefs();
    return {
      ...prefs,
      ...session,
      studentName,
      yearGroup,
      curriculum,
      streakDays,
      trees: forestTreesToGroveFooter(trees),
    };
  }, [session, studentName, yearGroup, curriculum, streakDays, trees]);

  const handleComplete = useCallback(
    async (summary: {
      minutes: number;
      questionsReflected: number;
      newlyMasteredIds: string[];
    }) => {
      if (!session) return;
      const subject = meditativeSubjectToCode(session.selectedSubject);
      const mode = subject ? ("subject" as const) : ("custom" as const);
      await completeFocusSession(
        summary.minutes as 5 | 15 | 25 | 40 | 50,
        mode,
        subject,
        {
          sanctuaryId: session.selectedSanctuary,
          treeCountBefore: forestTreesCount,
        },
      );

      const mergedMastered = [
        ...new Set([
          ...loadMeditativePrefs().masteredIds,
          ...summary.newlyMasteredIds,
        ]),
      ];
      const intimacy = Math.min(
        100,
        loadMeditativePrefs().companionIntimacy + 6,
      );
      saveMeditativePrefs({
        ...loadMeditativePrefs(),
        masteredIds: mergedMastered,
        companionIntimacy: intimacy,
      });

      const refreshed = await fetchForestTrees();
      setTrees(refreshed);
      const latest = refreshed[0];
      if (latest) {
        saveLastPlanted({
          species: speciesToBotanical(latest.species),
          minutes: summary.minutes,
          reflectedCount: summary.questionsReflected,
        });
      }

      clearActiveSession();
      soundEngine.stop();
      notifyShellDataChanged();
      router.push("/focus/break");
    },
    [session, forestTreesCount, router],
  );

  const handleExitEarly = useCallback(() => {
    clearActiveSession();
    soundEngine.stop();
    router.push("/focus");
  }, [router]);

  if (!uiState) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f5ef] text-sm text-[#6B6257] transition-colors duration-200 dark:bg-[#141c2b] dark:text-[#a0b9d9]">
        Preparing sanctuary…
      </div>
    );
  }

  return (
    <FocusSanctuaryClient
      state={uiState}
      onSelectSound={(sound) => {
        saveMeditativePrefs({ ...loadMeditativePrefs(), selectedSound: sound });
      }}
      onChangeVolume={(soundVolume) => {
        saveMeditativePrefs({ ...loadMeditativePrefs(), soundVolume });
      }}
      onCompleteSession={(summary) => void handleComplete(summary)}
      onExitEarly={handleExitEarly}
    />
  );
}