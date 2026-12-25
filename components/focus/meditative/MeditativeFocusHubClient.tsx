"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SANCTUARIES } from "@/data/meditative/studyData";
import { forestTreesToGroveFooter } from "@/lib/meditative/forestTreeVisual";
import {
  DEFAULT_MEDITATIVE_PREFS,
  loadMeditativePrefs,
  saveMeditativePrefs,
} from "@/lib/meditative/prefs";
import { saveActiveSession } from "@/lib/meditative/sessionConfig";
import { requestOpenGroveModal } from "@/lib/shellEvents";
import type { ForestTree, UserStats } from "@/types";
import type {
  CompanionId,
  MeditativePrefs,
  MeditativeSubjectId,
  MeditativeUiState,
  SanctuaryId,
  SoundscapeId,
} from "@/types/meditative";
import { SanctuaryStartClient } from "./SanctuaryStartClient";

type MeditativeFocusHubClientProps = {
  trees: ForestTree[];
  stats: UserStats;
};

export function MeditativeFocusHubClient({
  trees,
  stats,
}: MeditativeFocusHubClientProps) {
  const router = useRouter();
  const [prefs, setPrefs] = useState<MeditativePrefs>(() =>
    typeof window !== "undefined"
      ? loadMeditativePrefs()
      : { ...DEFAULT_MEDITATIVE_PREFS },
  );

  const updatePrefs = useCallback((patch: Partial<MeditativePrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveMeditativePrefs(next);
      return next;
    });
  }, []);

  const uiState: MeditativeUiState = useMemo(
    () => ({
      ...prefs,
      studentName: stats.name,
      yearGroup: stats.yearGroup,
      curriculum: stats.examBoard ?? "AQA",
      streakDays: stats.dailyStreak,
      trees: forestTreesToGroveFooter(trees),
    }),
    [prefs, stats, trees],
  );

  const handleSelectSanctuary = (id: SanctuaryId) => {
    const sanctuary = SANCTUARIES.find((s) => s.id === id);
    updatePrefs({
      selectedSanctuary: id,
      selectedSound: sanctuary?.defaultSound ?? prefs.selectedSound,
    });
  };

  const handleBeginFocus = () => {
    saveActiveSession({
      ...prefs,
      startedAt: Date.now(),
    });
    router.push("/focus/session");
  };

  return (
    <div className="-m-4 min-h-[calc(100vh-4rem)] bg-[#f8f5ef] p-4 sm:-m-5 sm:p-5 xl:-m-6 xl:p-6">
      <SanctuaryStartClient
        state={uiState}
        onSelectSanctuary={handleSelectSanctuary}
        onSelectCompanion={(id: CompanionId) =>
          updatePrefs({ selectedCompanion: id })
        }
        onSelectDuration={(minutes: number) =>
          updatePrefs({ selectedMinutes: minutes })
        }
        onSelectSubject={(subject: MeditativeSubjectId) =>
          updatePrefs({ selectedSubject: subject })
        }
        onSelectSound={(sound: SoundscapeId) =>
          updatePrefs({ selectedSound: sound })
        }
        onOpenGrove={requestOpenGroveModal}
        onBeginFocus={handleBeginFocus}
      />
    </div>
  );
}