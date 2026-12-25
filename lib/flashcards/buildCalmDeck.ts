import { CALM_FLASHCARD_SEED } from "@/data/meditative/calmFlashcardSeed";
import { filterFlashcardsForProfile } from "@/lib/flashcards/filterFlashcards";
import type { FlashcardFilters } from "@/lib/flashcards/filterFlashcards";
import {
  type CalmFlashcard,
  flashcardToCalm,
  loadCustomCalmFlashcards,
} from "@/lib/flashcards/calmFlashcard";
import { mockFlashcards } from "@/data/mockFlashcards";

export function buildCalmFlashcardDeck(filters: FlashcardFilters): CalmFlashcard[] {
  const custom = loadCustomCalmFlashcards();
  const seedIds = new Set(CALM_FLASHCARD_SEED.map((c) => c.id));
  const fromMocks = filterFlashcardsForProfile(mockFlashcards, filters)
    .filter((c) => !seedIds.has(c.id))
    .map(flashcardToCalm);

  return [...custom, ...CALM_FLASHCARD_SEED, ...fromMocks];
}