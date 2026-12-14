import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "./server";
import { useSupabaseDataLayer } from "./env";

export type AuthenticatedSupabase = {
  supabase: SupabaseClient;
  userId: string;
};

export async function getAuthenticatedSupabaseServer(): Promise<AuthenticatedSupabase | null> {
  if (!useSupabaseDataLayer()) return null;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { supabase, userId: user.id };
}