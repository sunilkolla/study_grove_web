import { forestTreeRowToDomain, forestTreeToRow } from "@/lib/supabase/mappers";
import { getAuthenticatedSupabase } from "@/lib/supabase/getClientForService";
import type { ForestTree } from "@/types";
import {
  getSessionForestTrees,
  prependSessionForestTree,
} from "./mockSessionStore";

export async function loadForestTrees(): Promise<ForestTree[]> {
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) {
    return getSessionForestTrees();
  }
  const { data, error } = await ctx.supabase
    .from("forest_trees")
    .select("*")
    .eq("user_id", ctx.userId)
    .order("created_at", { ascending: false });
  if (error || !data) {
    return [];
  }
  return data.map(forestTreeRowToDomain);
}

export async function insertForestTree(tree: ForestTree): Promise<void> {
  const ctx = await getAuthenticatedSupabase();
  if (!ctx) {
    prependSessionForestTree(tree);
    return;
  }
  await ctx.supabase.from("forest_trees").upsert(forestTreeToRow(tree, ctx.userId));
}