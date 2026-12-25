"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { markDevGateAuthenticated } from "@/lib/auth/devGate";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isMockAuthEnabled, isSupabaseConfigured } from "@/lib/supabase/env";
import { STUDY_HOME_PATH } from "@/lib/studyHome";
import { ensureUserDataSeeded } from "@/services/userBootstrap";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const useSupabase =
    isSupabaseConfigured() && !isMockAuthEnabled();

  const redirectAfterAuth = () => {
    const next = searchParams.get("next");
    const dest = next && next.startsWith("/") ? next : STUDY_HOME_PATH;
    router.push(dest);
    router.refresh();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (!useSupabase) {
        markDevGateAuthenticated();
        redirectAfterAuth();
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      if (data.user) {
        await ensureUserDataSeeded(supabase, data.user.id, data.user);
      }
      redirectAfterAuth();
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    if (!useSupabase) {
      markDevGateAuthenticated();
      redirectAfterAuth();
      return;
    }
    const supabase = createSupabaseBrowserClient();
    const next = searchParams.get("next") ?? STUDY_HOME_PATH;
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (oauthError) setError(oauthError.message);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {searchParams.get("error") === "auth_callback" && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          Sign-in could not be completed. Try again.
        </p>
      )}
      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={() => void handleGoogle()}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#f4f7fb]"
      >
        Continue with Google
      </button>
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-[#2e4a73]" />
        or email
        <span className="h-px flex-1 bg-slate-200 dark:bg-[#2e4a73]" />
      </div>
      <div>
        <label
          htmlFor="login-email"
          className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-[#a0b9d9]"
        >
          Email
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#f4f7fb]"
        />
      </div>
      <div>
        <label
          htmlFor="login-password"
          className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-[#a0b9d9]"
        >
          Password
        </label>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#f4f7fb]"
        />
      </div>
      <p className="text-right text-[11px]">
        <span className="cursor-default text-slate-400 dark:text-[#6d94c3]">
          Forgot password? (coming soon)
        </span>
      </p>
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-[#1E293B] py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
      >
        {loading ? "Signing in…" : "Log in"}
      </button>
      <p className="text-center text-xs text-slate-600 dark:text-[#a0b9d9]">
        No account?{" "}
        <Link href="/auth/signup" className="font-bold text-emerald-700 dark:text-emerald-400">
          Sign up
        </Link>
      </p>
    </form>
  );
}