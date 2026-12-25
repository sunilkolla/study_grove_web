"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CompanionArtwork } from "@/components/meditative/CompanionArtwork";
import { COMPANIONS } from "@/data/meditative/studyData";
import {
  loadMeditativePrefs,
  MEDITATIVE_PREFS_CHANGED,
} from "@/lib/meditative/prefs";
import type { CompanionId } from "@/types/meditative";

type SidebarCompanionProfileLinkProps = {
  studentName: string;
  dailyStreak: number;
  onNavigate?: () => void;
};

export function SidebarCompanionProfileLink({
  studentName,
  dailyStreak,
  onNavigate,
}: SidebarCompanionProfileLinkProps) {
  const pathname = usePathname();
  const [companionId, setCompanionId] = useState<CompanionId>("taro");
  const [companionIntimacy, setCompanionIntimacy] = useState(48);

  useEffect(() => {
    const sync = () => {
      const prefs = loadMeditativePrefs();
      setCompanionId(prefs.selectedCompanion);
      setCompanionIntimacy(prefs.companionIntimacy);
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    window.addEventListener(MEDITATIVE_PREFS_CHANGED, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener(MEDITATIVE_PREFS_CHANGED, sync);
    };
  }, [pathname]);

  const companion =
    COMPANIONS.find((c) => c.id === companionId) ?? COMPANIONS[0];
  const active = pathname === "/profile";

  return (
    <Link
      href="/profile"
      onClick={() => onNavigate?.()}
      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
        active
          ? "border-emerald-300/60 bg-emerald-50/90 dark:border-emerald-700/50 dark:bg-emerald-950/40"
          : "border-[#e8edf6] bg-white hover:border-emerald-200 hover:bg-[#f8fafc] dark:border-[#2e4a73]/70 dark:bg-[#141d2e] dark:hover:border-emerald-800/50 dark:hover:bg-[#1a2838]"
      }`}
      aria-label={`Edit profile — ${studentName} and study companion ${companion.name}`}
    >
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: `${companion.auraColor}55` }}
      >
        <CompanionArtwork companionId={companion.id} mood="calm" size={40} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-semibold text-[#1a2437] dark:text-[#f4f7fb]">
          {studentName} &amp; {companion.name}
        </div>
        <div className="text-[11px] tabular-nums text-[#6d94c3] dark:text-[#a0b9d9]">
          {dailyStreak} day streak · {companionIntimacy}% bond
        </div>
      </div>
    </Link>
  );
}