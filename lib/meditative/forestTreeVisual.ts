import { subjectCodeToLabel } from "@/lib/studyFocusBridge";
import type { ForestTree, BotanicalSpecies, ForestSpecies } from "@/types";
import type { GroveFooterTree } from "@/types/meditative";

const LEGACY_TO_BOTANICAL: Partial<Record<ForestSpecies, BotanicalSpecies>> = {
  "Scots Pine": "Cedar",
  "Silver Birch": "Ginkgo",
  "Rowan Sapling": "Bamboo",
  "English Oak": "Maple",
};

const BOTANICAL_SET = new Set<BotanicalSpecies>([
  "Sakura",
  "Cedar",
  "Lotus",
  "Ginkgo",
  "Maple",
  "Bamboo",
]);

export function speciesToBotanical(species: ForestSpecies): BotanicalSpecies {
  if (BOTANICAL_SET.has(species as BotanicalSpecies)) {
    return species as BotanicalSpecies;
  }
  return LEGACY_TO_BOTANICAL[species] ?? "Bamboo";
}

export function forestTreeToGroveFooter(tree: ForestTree): GroveFooterTree {
  const subject =
    tree.groveBucket === "CUSTOM"
      ? "Custom"
      : tree.subject
        ? subjectCodeToLabel(tree.subject)
        : "Mixed";
  return {
    id: tree.id,
    species: speciesToBotanical(tree.species),
    subject,
    minutes: tree.durationMinutes,
    plantedAt: tree.completedAt,
    note: tree.subject ? undefined : "Quiet focus",
  };
}

export function forestTreesToGroveFooter(trees: ForestTree[]): GroveFooterTree[] {
  return trees.map(forestTreeToGroveFooter);
}