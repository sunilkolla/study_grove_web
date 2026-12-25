import type { SyllabusSubjectCode } from "@/data/gcseSyllabus";
import type { SubjectPin } from "@/lib/topic/subjectPin";

export type SanctuaryId =
  | "sakura-pavilion"
  | "lotus-pond"
  | "moonlit-peaks"
  | "aegean-steps"
  | "sea-grotto"
  | "emerald-canyon"
  | "cloud-peaks"
  | "harbor-terrace";

export type CompanionId =
  | "yuki"
  | "kiri"
  | "bramble"
  | "taro"
  | "sora"
  | "mochi"
  | "pip";

export type SoundscapeId =
  | "silence"
  | "brook"
  | "rain"
  | "waves"
  | "night"
  | "campfire";

export type MeditativeSubjectId =
  | "all"
  | "biology"
  | "maths"
  | "chemistry"
  | "physics"
  | "english"
  | "geography";

export type BotanicalSpecies =
  | "Sakura"
  | "Cedar"
  | "Lotus"
  | "Ginkgo"
  | "Maple"
  | "Bamboo";

export interface SanctuaryTheme {
  id: SanctuaryId;
  name: string;
  subtitle: string;
  atmosphere: string;
  imageUrl: string;
  imageClassName: string;
  isDark: boolean;
  defaultSound: SoundscapeId;
  accentHex: string;
  softRingColor: string;
  canvasBg: string;
  surfaceBg: string;
  surfaceBorder: string;
  textPrimary: string;
  textMuted: string;
  buttonBg: string;
  buttonText: string;
  scrimGradient: string;
}

export interface CompanionProfile {
  id: CompanionId;
  name: string;
  species: string;
  greeting: string;
  trait: string;
  auraColor: string;
}

export interface MeditativePracticeQuestion {
  id: string;
  subject: Exclude<MeditativeSubjectId, "all">;
  subjectLabel: string;
  curriculum: string;
  topic: string;
  tier: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  hint: string;
  explanation: string;
}

/** Visual grove footer slot (vector trees). */
export interface GroveFooterTree {
  id: string;
  species: BotanicalSpecies;
  subject: string;
  minutes: number;
  plantedAt: string;
  note?: string;
}

export interface MeditativePrefs {
  selectedSanctuary: SanctuaryId;
  selectedCompanion: CompanionId;
  selectedSubject: MeditativeSubjectId;
  selectedMinutes: number;
  selectedSound: SoundscapeId;
  soundVolume: number;
  companionIntimacy: number;
  masteredIds: string[];
}

export interface MeditativeSessionConfig extends MeditativePrefs {
  startedAt: number;
  syllabusSubject?: SyllabusSubjectCode;
  studyPin?: SubjectPin;
}

/** UI state for sanctuary screens (server stats + client prefs + grove). */
export interface MeditativeUiState extends MeditativePrefs {
  studentName: string;
  yearGroup: string;
  curriculum: string;
  streakDays: number;
  trees: GroveFooterTree[];
}