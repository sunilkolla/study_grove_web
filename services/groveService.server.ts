import "server-only";

import type { ForestTree } from "@/types";
import { loadForestTrees } from "./forestPersistence.server";

export async function fetchForestTrees(): Promise<ForestTree[]> {
  return loadForestTrees();
}