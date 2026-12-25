import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, isMockAuthEnabled } from "@/lib/supabase/env";
import { STUDY_HOME_PATH } from "@/lib/studyHome";
import { ensureUserDataSeeded } from "@/services/userBootstrap";

export async function GET(request: Request) {
  if (!isSupabaseConfigured() || isMockAuthEnabled()) {
    return NextResponse.redirect(new URL(STUDY_HOME_PATH, request.url));
  }

  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? STUDY_HOME_PATH;
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") ? next : STUDY_HOME_PATH;

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await ensureUserDataSeeded(supabase, user.id, user);
      }
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/login?error=auth_callback`);
}