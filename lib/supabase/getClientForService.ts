import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "./client";
import { useSupabaseDataLayer } from "./env";

export type AuthenticatedSupabase = {
  supabase: SupabaseClient;
  userId: string;
};

/** Browser / client components only — do not import server auth here. */
export async function getAuthenticatedSupabase(): Promise<AuthenticatedSupabase | null> {
  if (!useSupabaseDataLayer()) return null;
  if (typeof window === "undefined") return null;

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { supabase, userId: user.id };
}