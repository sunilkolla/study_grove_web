import "server-only";

import { forestTreeRowToDomain } from "@/lib/supabase/mappers";
import { getAuthenticatedSupabaseServer } from "@/lib/supabase/serverAuth";
import type { ForestTree } from "@/types";
import { getSessionForestTrees } from "./mockSessionStore";

export async function loadForestTrees(): Promise<ForestTree[]> {
  const ctx = await getAuthenticatedSupabaseServer();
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