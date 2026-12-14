import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { DEV_AUTH_COOKIE } from "@/lib/auth/devGate";
import type { MarketingAuthState } from "@/lib/auth/marketingAuth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMockAuthEnabled, isSupabaseConfigured } from "@/lib/supabase/env";

export const getMarketingAuthState = cache(
  async (): Promise<MarketingAuthState> => {
    if (!isSupabaseConfigured() || isMockAuthEnabled()) {
      const jar = await cookies();
      const dev = jar.get(DEV_AUTH_COOKIE)?.value === "1";
      return { isSignedIn: dev };
    }
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return { isSignedIn: false };

      const { data: profile } = await supabase
        .from("profiles")
        .select("name")
        .eq("id", user.id)
        .maybeSingle();

      const meta = user.user_metadata ?? {};
      const displayName =
        (typeof profile?.name === "string" && profile.name.trim()) ||
        (typeof meta.name === "string" && meta.name.trim()) ||
        (typeof meta.full_name === "string" && meta.full_name.trim()) ||
        user.email?.split("@")[0] ||
        undefined;
      return { isSignedIn: true, displayName };
    } catch {
      return { isSignedIn: false };
    }
  },
);