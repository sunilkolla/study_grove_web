"use client";

import Link from "next/link";
import { Menu, TreePine, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { MarketingAuthState } from "@/lib/auth/marketingAuth";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

type MarketingShellProps = {
  children: ReactNode;
  auth: MarketingAuthState;
};

function MarketingAuthLinks({
  auth,
  variant,
  onNavigate,
}: {
  auth: MarketingAuthState;
  variant: "header" | "footer" | "mobile";
  onNavigate?: () => void;
}) {
  if (auth.isSignedIn) {
    const dashClass =
      variant === "header"
        ? "rounded-lg bg-[#1E293B] px-2 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800 sm:px-3 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        : variant === "mobile"
          ? "mt-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-center text-sm font-bold text-white hover:bg-emerald-500"
          : "hover:text-emerald-600";
    return (
      <>
        {variant === "header" && auth.displayName && (
          <span className="hidden max-w-[8rem] truncate text-xs font-semibold text-slate-600 lg:inline dark:text-[#a0b9d9]">
            Hi, {auth.displayName}
          </span>
        )}
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className={dashClass}
        >
          Dashboard
        </Link>
      </>
    );
  }

  const loginClass =
    variant === "header"
      ? "rounded-lg px-2 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 sm:px-3 dark:text-[#cdd9ea] dark:hover:bg-[#1a2437]"
      : variant === "mobile"
        ? "rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-[#cdd9ea] dark:hover:bg-[#273853]"
        : "hover:text-emerald-600";
  const signupClass =
    variant === "header"
      ? "rounded-lg bg-[#1E293B] px-2 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800 sm:px-3 dark:bg-emerald-600 dark:hover:bg-emerald-500"
      : variant === "mobile"
        ? "rounded-lg bg-[#1E293B] px-3 py-2.5 text-center text-sm font-bold text-white dark:bg-emerald-600"
        : "hover:text-emerald-600";

  return (
    <>
      <Link href="/auth/login" onClick={onNavigate} className={loginClass}>
        Log in
      </Link>
      <Link href="/auth/signup" onClick={onNavigate} className={signupClass}>
        Sign up
      </Link>
    </>
  );
}

const MOBILE_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#plans", label: "Plans" },
  { href: "/pricing", label: "Pricing", isNextLink: true },
] as const;

export function MarketingShell({ children, auth }: MarketingShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  useBodyScrollLock(menuOpen);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className="flex min-h-full flex-col bg-[#f8fafc] text-[#1a2437] dark:bg-[#141c2b] dark:text-[#f4f7fb]">
      <header className="safe-area-top sticky top-0 z-30 border-b border-slate-200/80 bg-[#f8fafc]/90 backdrop-blur-md dark:border-[#2e4a73] dark:bg-[#141c2b]/90">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
          <Link href="/" className="flex min-w-0 shrink items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F5132] text-white">
              <TreePine className="h-5 w-5" />
            </span>
            <div className="min-w-0 leading-tight">
              <span className="block text-sm font-bold">StudyGrove</span>
              <span className="hidden text-[10px] font-medium text-slate-500 dark:text-[#a0b9d9] sm:block">
                GCSE habit engine
              </span>
            </div>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 dark:text-[#cdd9ea] md:flex">
            <a
              href="/#features"
              className="hover:text-[#0F5132] dark:hover:text-emerald-400"
            >
              Features
            </a>
            <a
              href="/#plans"
              className="hover:text-[#0F5132] dark:hover:text-emerald-400"
            >
              Plans
            </a>
            <Link
              href="/pricing"
              className="hover:text-[#0F5132] dark:hover:text-emerald-400"
            >
              Pricing
            </Link>
          </nav>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 md:hidden dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea]"
              aria-label="Open site menu"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
            <MarketingAuthLinks auth={auth} variant="header" />
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="presentation">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            className="safe-area-top safe-area-bottom absolute right-0 top-0 flex h-full w-[min(100%,280px)] flex-col gap-1 overflow-y-auto border-l border-slate-200 bg-white p-4 shadow-xl dark:border-[#2e4a73] dark:bg-[#1a2437]"
            aria-label="Site navigation"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-800 dark:text-white">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-[#273853]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {MOBILE_LINKS.map((item) =>
              "isNextLink" in item && item.isNextLink ? (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-[#cdd9ea] dark:hover:bg-[#273853]"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-[#cdd9ea] dark:hover:bg-[#273853]"
                >
                  {item.label}
                </a>
              ),
            )}
            <div className="mt-auto flex flex-col gap-2 border-t border-slate-200 pt-4 dark:border-[#2e4a73]">
              <MarketingAuthLinks
                auth={auth}
                variant="mobile"
                onNavigate={() => setMenuOpen(false)}
              />
            </div>
          </nav>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200/80 bg-white py-10 dark:border-[#2e4a73] dark:bg-[#1a2437]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-sm font-bold text-[#0F5132] dark:text-emerald-400">
              StudyGrove
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#a0b9d9]">
              Prepare · Plan · Practice · Focus for UK GCSE Years 8–11.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 dark:text-[#a0b9d9]">
            <Link href="/pricing" className="hover:text-emerald-600">
              Pricing
            </Link>
            <MarketingAuthLinks auth={auth} variant="footer" />
          </div>
        </div>
      </footer>
    </div>
  );
}