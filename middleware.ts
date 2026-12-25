import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEV_AUTH_COOKIE } from "@/lib/auth/devGate";
import { isMockAuthEnabled, isSupabaseConfigured } from "@/lib/supabase/env";
import { updateSupabaseSession } from "@/lib/supabase/middleware";
import { STUDY_HOME_PATH } from "@/lib/studyHome";

const STUDY_PATHS = [
  "/focus",
  "/schedule",
  "/mindmaps",
  "/flashcards",
  "/quizzes",
  "/profile",
  "/settings",
  "/admin",
];

function hasDevAuth(request: NextRequest): boolean {
  return request.cookies.get(DEV_AUTH_COOKIE)?.value === "1";
}

function isStudyPath(pathname: string): boolean {
  return STUDY_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

function isAuthPath(pathname: string): boolean {
  return pathname === "/auth/login" || pathname === "/auth/signup";
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    return NextResponse.redirect(new URL(STUDY_HOME_PATH, request.url));
  }

  const useSupabase =
    isSupabaseConfigured() && !isMockAuthEnabled();

  let authed = false;
  let response = NextResponse.next({ request });

  if (useSupabase) {
    const session = await updateSupabaseSession(request);
    response = session.response;
    authed = Boolean(session.user);
  } else {
    authed = hasDevAuth(request);
  }

  if (isStudyPath(pathname) && !authed) {
    const login = new URL("/auth/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  if (isAuthPath(pathname) && authed) {
    const next = request.nextUrl.searchParams.get("next");
    const dest =
      next && next.startsWith("/") && !next.startsWith("//")
        ? next
        : STUDY_HOME_PATH;
    return NextResponse.redirect(new URL(dest, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/",
    "/pricing",
    "/dashboard/:path*",
    "/focus/:path*",
    "/schedule/:path*",
    "/mindmaps/:path*",
    "/flashcards/:path*",
    "/quizzes/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/auth/login",
    "/auth/signup",
    "/auth/callback",
  ],
};