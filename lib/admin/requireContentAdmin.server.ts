import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireContentAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_content_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.is_content_admin) {
    throw new Error("Forbidden");
  }
  return { supabase, user };
}