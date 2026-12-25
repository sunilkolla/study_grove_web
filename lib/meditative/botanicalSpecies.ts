import type { BotanicalSpecies } from "@/types";
import type { SanctuaryId } from "@/types/meditative";

const SPECIES_BY_SANCTUARY: Record<SanctuaryId, BotanicalSpecies[]> = {
  "sakura-pavilion": ["Sakura", "Bamboo", "Ginkgo"],
  "lotus-pond": ["Lotus", "Ginkgo", "Bamboo"],
  "moonlit-peaks": ["Cedar", "Maple", "Ginkgo"],
  "aegean-steps": ["Ginkgo", "Sakura", "Maple"],
  "sea-grotto": ["Lotus", "Bamboo", "Cedar"],
  "emerald-canyon": ["Bamboo", "Cedar", "Lotus"],
  "cloud-peaks": ["Cedar", "Ginkgo", "Bamboo"],
  "harbor-terrace": ["Sakura", "Lotus", "Ginkgo"],
};

export function botanicalSpeciesForMeditativeSession(
  sanctuaryId: SanctuaryId,
  existingTreeCount: number,
): BotanicalSpecies {
  const pool = SPECIES_BY_SANCTUARY[sanctuaryId];
  return pool[existingTreeCount % pool.length];
}