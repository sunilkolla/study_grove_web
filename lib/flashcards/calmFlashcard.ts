import type { Flashcard, FlashcardReview, SubjectCode } from "@/types";
import { labelForTopicNodeId } from "@/lib/flashcards/topicLabels";

export type CalmFlashcard = {
  id: string;
  subject: SubjectCode;
  topic: string;
  front: string;
  back: string;
  hint?: string;
  isCustom?: boolean;
};

export type CalmCardStatus = "new" | "learning" | "known";

export const CALM_FLASHCARD_SUBJECTS: SubjectCode[] = [
  "BIOLOGY",
  "MATHS",
  "CHEMISTRY",
  "PHYSICS",
  "ENGLISH_LANGUAGE",
  "GEOGRAPHY",
  "COMPUTER_SCIENCE",
];

export const CALM_SUBJECT_BADGE: Record<SubjectCode, string> = {
  BIOLOGY: "bg-[#EAF2ED] text-[#1D4838] dark:bg-emerald-950/40 dark:text-emerald-200",
  CHEMISTRY: "bg-[#EBF3F5] text-[#244A59] dark:bg-sky-950/40 dark:text-sky-200",
  MATHS: "bg-[#F3EEF6] text-[#4E385B] dark:bg-violet-950/40 dark:text-violet-200",
  PHYSICS: "bg-[#EEF0F6] text-[#353F5E] dark:bg-slate-800/60 dark:text-slate-200",
  ENGLISH_LANGUAGE: "bg-[#F8EFEA] text-[#633D25] dark:bg-amber-950/40 dark:text-amber-200",
  ENGLISH_LITERATURE: "bg-[#F8EFEA] text-[#633D25]",
  GEOGRAPHY: "bg-[#ECF3EF] text-[#2B4B39] dark:bg-emerald-950/30 dark:text-emerald-200",
  COMPUTER_SCIENCE: "bg-[#EEF3FA] text-[#2A4466] dark:bg-blue-950/40 dark:text-blue-200",
  COMBINED_SCIENCE: "bg-[#EAF2ED] text-[#1D4838]",
  HISTORY: "bg-[#F3EEF6] text-[#4E385B]",
};

export const CALM_SUBJECT_LABEL: Partial<Record<SubjectCode, string>> = {
  BIOLOGY: "Biology",
  MATHS: "Maths",
  CHEMISTRY: "Chemistry",
  PHYSICS: "Physics",
  ENGLISH_LANGUAGE: "English",
  GEOGRAPHY: "Geography",
  COMPUTER_SCIENCE: "CS",
};

export function calmStatusFromReviewMap(
  cardId: string,
  reviews: Record<string, FlashcardReview>,
): CalmCardStatus {
  const rev = reviews[cardId];
  if (!rev) return "new";
  if (rev.boxNumber >= 5) return "known";
  return "learning";
}

export function flashcardToCalm(card: Flashcard): CalmFlashcard {
  return {
    id: card.id,
    subject: card.subject,
    topic: labelForTopicNodeId(card.topicNodeId),
    front: card.front,
    back: card.back,
    isCustom: false,
  };
}

export const CUSTOM_CALM_FLASHCARDS_KEY = "studygrove.calmCustomFlashcards";

export function loadCustomCalmFlashcards(): CalmFlashcard[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_CALM_FLASHCARDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CalmFlashcard[];
    return Array.isArray(parsed) ? parsed.filter((c) => c.id && c.front && c.back) : [];
  } catch {
    return [];
  }
}

export function saveCustomCalmFlashcards(cards: CalmFlashcard[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CUSTOM_CALM_FLASHCARDS_KEY, JSON.stringify(cards));
  } catch {
    /* ignore */
  }
}