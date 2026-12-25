import type { FocusMode } from "@/lib/focusPreferences";
import type { SubjectCode, UserStats } from "@/types";
import type { SanctuaryId } from "@/types/meditative";
import {
  forestTreeFromFocusSession,
  forestTreeFromMeditativeSession,
  recordForestTree,
} from "./groveService";
import { loadUserStatsBase, persistUserStats } from "./profilePersistence";

export type FocusDuration = 5 | 15 | 25 | 40 | 50;

export type LegacyFocusDuration = 25 | 50;

export type MeditativeCompletionContext = {
  sanctuaryId: SanctuaryId;
  treeCountBefore: number;
};

export function treeLabelForDuration(durationMins: number): string {
  return durationMins >= 50 ? "Mature Tree" : "Sapling";
}

export function xpForFocusDuration(durationMins: number): number {
  if (durationMins >= 50) return 150;
  if (durationMins >= 40) return 120;
  if (durationMins >= 25) return 50;
  if (durationMins >= 15) return 35;
  return 25;
}

function legacyDuration(durationMins: FocusDuration): LegacyFocusDuration {
  return durationMins >= 40 ? 50 : 25;
}

/** Completed session: +1 tree, focus mins, XP. */
export async function completeFocusSession(
  durationMins: FocusDuration,
  mode: FocusMode,
  subject?: SubjectCode,
  meditative?: MeditativeCompletionContext,
): Promise<UserStats> {
  const current = await loadUserStatsBase();
  const next: UserStats = {
    ...current,
    totalXP: current.totalXP + xpForFocusDuration(durationMins),
    todayFocusMins: current.todayFocusMins + durationMins,
    forestTreesCount: current.forestTreesCount + 1,
  };
  await persistUserStats(next);
  const tree = meditative
    ? forestTreeFromMeditativeSession(
        durationMins,
        mode,
        subject,
        meditative.sanctuaryId,
        meditative.treeCountBefore,
      )
    : forestTreeFromFocusSession(legacyDuration(durationMins), mode, subject);
  await recordForestTree(tree);
  return next;
}