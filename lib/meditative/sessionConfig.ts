import type { MeditativeSessionConfig } from "@/types/meditative";
import type { BotanicalSpecies } from "@/types";

const SESSION_KEY = "studygrove.meditative.activeSession";
const LAST_TREE_KEY = "studygrove.meditative.lastPlanted";

export type LastPlantedSummary = {
  species: BotanicalSpecies;
  minutes: number;
  reflectedCount: number;
};

export function saveActiveSession(config: MeditativeSessionConfig): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(config));
}

export function loadActiveSession(): MeditativeSessionConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as MeditativeSessionConfig;
  } catch {
    return null;
  }
}

export function clearActiveSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export function saveLastPlanted(summary: LastPlantedSummary): void {
  sessionStorage.setItem(LAST_TREE_KEY, JSON.stringify(summary));
}

export function loadLastPlanted(): LastPlantedSummary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(LAST_TREE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LastPlantedSummary;
  } catch {
    return null;
  }
}

export function clearLastPlanted(): void {
  sessionStorage.removeItem(LAST_TREE_KEY);
}