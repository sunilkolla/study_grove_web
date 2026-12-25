import type { MeditativePrefs } from "@/types/meditative";

const STORAGE_KEY = "studygrove_meditative_v1";

export const DEFAULT_MEDITATIVE_PREFS: MeditativePrefs = {
  selectedSanctuary: "sakura-pavilion",
  selectedCompanion: "taro",
  selectedSubject: "biology",
  selectedMinutes: 25,
  selectedSound: "brook",
  soundVolume: 0.45,
  companionIntimacy: 48,
  masteredIds: [],
};

export function loadMeditativePrefs(): MeditativePrefs {
  if (typeof window === "undefined") return { ...DEFAULT_MEDITATIVE_PREFS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_MEDITATIVE_PREFS };
    const parsed = JSON.parse(raw) as Partial<MeditativePrefs>;
    return {
      ...DEFAULT_MEDITATIVE_PREFS,
      ...parsed,
      masteredIds: Array.isArray(parsed.masteredIds)
        ? parsed.masteredIds
        : DEFAULT_MEDITATIVE_PREFS.masteredIds,
    };
  } catch {
    return { ...DEFAULT_MEDITATIVE_PREFS };
  }
}

export const MEDITATIVE_PREFS_CHANGED = "studygrove_meditative_prefs_changed";

export function saveMeditativePrefs(prefs: MeditativePrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new Event(MEDITATIVE_PREFS_CHANGED));
  } catch {
    /* ignore */
  }
}