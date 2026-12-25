"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  Calendar,
  HelpCircle,
  Layers,
  Network,
  Settings,
  Timer,
  TreePine,
  UserRound,
} from "lucide-react";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { SubjectIcon } from "@/components/common/SubjectIcon";
import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { examBoardSidebarLabel } from "@/lib/examBoards";
import {
  QUIZ_SUBJECT_FILTERS,
  type SubjectFilter,
} from "@/lib/quiz/subjectFilters";
import type { ExamBoard, StudyNavHref } from "@/types/index";

type NavItem = {
  href: StudyNavHref;
  label: string;
  icon: LucideIcon;
  badge?: string;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/focus", label: "Deep Focus", icon: Timer, badge: "Pomodoro" },
  { href: "/schedule", label: "Schedule", icon: Calendar },
  { href: "/mindmaps", label: "Mind Maps", icon: Network },
  { href: "/flashcards", label: "Flashcards", icon: Layers },
  { href: "/quizzes", label: "Question Bank", icon: HelpCircle, badge: "Daily 5" },
];

const COURSE_SUBJECTS = [
  { code: "PHYSICS", label: "Physics" },
  { code: "CHEMISTRY", label: "Chem" },
  { code: "BIOLOGY", label: "Biology" },
  { code: "MATHS", label: "Maths" },
  { code: "COMPUTER_SCIENCE", label: "CS" },
  { code: "ENGLISH", label: "English" },
  { code: "GEOGRAPHY", label: "Geog" },
] as const;

export type SidebarNavContentProps = {
  forestTreesCount: number;
  examBoard: ExamBoard;
  newQuestionsCount?: number;
  onOpenGrove?: () => void;
  onNavigate?: () => void;
};

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function courseQuizzesHref(subjectCode: string): string {
  if (QUIZ_SUBJECT_FILTERS.includes(subjectCode as SubjectFilter)) {
    return `/quizzes?subject=${subjectCode}`;
  }
  return "/quizzes";
}

export function SidebarNavContent({
  forestTreesCount,
  examBoard,
  newQuestionsCount = 0,
  onOpenGrove,
  onNavigate,
}: SidebarNavContentProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="shrink-0 p-5 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-[#1e3a34] shadow-sm ring-2 ring-emerald-400/20">
            <TreePine className="h-5 w-5 text-emerald-200" />
          </div>
          <div>
            <div className="text-base font-bold leading-none tracking-tight text-[#1a2437] dark:text-[#f4f7fb]">
              StudyGrove
            </div>
            <div className="mt-1 text-[11px] font-semibold leading-none text-emerald-600 dark:text-emerald-400">
              GCSE Habit Engine
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#e8edf6] pt-2.5 text-[11px] text-[#6d94c3] dark:border-[#2e4a73]/60 dark:text-[#a0b9d9]">
          <span className="font-medium">Curriculum</span>
          <Link
            href="/profile"
            onClick={() => onNavigate?.()}
            className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            title="Change exam board in profile"
          >
            {examBoardSidebarLabel(examBoard)}
          </Link>
        </div>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-2">
        <p className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#6d94c3] dark:text-[#a0b9d9]">
          Workspace
        </p>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);
          const href =
            item.href === "/quizzes" && newQuestionsCount > 0
              ? "/quizzes?new=1"
              : item.href;
          const showNewDot =
            item.href === "/quizzes" && newQuestionsCount > 0;
          return (
            <Link
              key={item.href}
              href={href}
              onClick={() => onNavigate?.()}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                active
                  ? "border border-emerald-200/60 bg-emerald-50 font-bold text-emerald-900 shadow-sm dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200"
                  : "text-[#4b77ac] hover:bg-[#f4f7fb] hover:text-[#1a2437] dark:text-[#a0b9d9] dark:hover:bg-[#273853]/60 dark:hover:text-white"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-[#6d94c3]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {showNewDot && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-amber-500"
                    aria-label="New questions available"
                  />
                )}
              </span>
              {item.badge && (
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                    active
                      ? "bg-emerald-200/80 text-emerald-950 dark:bg-emerald-900 dark:text-emerald-100"
                      : "bg-[#f4f7fb] text-[#6d94c3] dark:bg-[#273853] dark:text-[#a0b9d9]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div className="px-1 pb-1 pt-3">
          <div className="flex items-center justify-between px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4b77ac] dark:text-[#a0b9d9]">
            <span>7 Courses</span>
            <span className="text-[10px] font-bold lowercase text-emerald-600 dark:text-emerald-400">
              GCSE
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1 rounded-xl border border-[#e8edf6] bg-[#f4f7fb] p-1.5 dark:border-[#2e4a73]/60 dark:bg-[#141d2e]">
            {COURSE_SUBJECTS.map((subj) => (
              <Link
                key={subj.code}
                href={courseQuizzesHref(subj.code)}
                onClick={() => onNavigate?.()}
                title={`Open ${subj.label} in Question Bank`}
                className="group flex cursor-pointer flex-col items-center justify-center rounded-lg p-1 shadow-sm transition-transform hover:scale-105 hover:bg-white dark:hover:bg-[#273853]"
              >
                <SubjectIcon subject={subj.code} size="sm" />
                <span className="mt-0.5 truncate text-[9px] font-bold text-[#4b77ac] group-hover:text-[#1a2437] dark:text-[#a0b9d9] dark:group-hover:text-white">
                  {subj.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="mt-auto shrink-0 space-y-2.5 border-t border-[#e8edf6] bg-[#f4f7fb]/60 p-3 dark:border-[#2e4a73]/60 dark:bg-[#1a2437]/90">
        <button
          type="button"
          onClick={() => {
            onOpenGrove?.();
            onNavigate?.();
          }}
          className="group w-full cursor-pointer rounded-xl border border-emerald-700/40 bg-gradient-to-br from-emerald-900/90 to-[#142823] p-3 text-left text-white shadow-sm transition-all hover:border-emerald-400/60"
        >
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-200">
              <TreePine className="h-4 w-4 text-emerald-400" />
              <span>My Study Grove</span>
            </div>
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
              {forestTreesCount} Trees
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-emerald-100/80">
            <div className="flex items-center -space-x-1.5" aria-hidden>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-xs ring-2 ring-emerald-900">
                🌳
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs ring-2 ring-emerald-900">
                🌲
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs ring-2 ring-emerald-900">
                🍃
              </span>
            </div>
            <span className="flex items-center text-[10px] font-semibold text-emerald-300 transition-transform group-hover:translate-x-0.5">
              View Forest →
            </span>
          </div>
        </button>

        <ThemeSwitcher variant="segmented" />

        <Link
          href="/profile"
          onClick={() => onNavigate?.()}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
            pathname === "/profile"
              ? "bg-[#e8edf6] font-semibold text-[#273853] dark:bg-[#273853] dark:text-[#f4f7fb]"
              : "text-[#6d94c3] hover:bg-white hover:text-[#1a2437] dark:text-[#a0b9d9] dark:hover:bg-[#273853] dark:hover:text-white"
          }`}
        >
          <UserRound className="h-4 w-4 text-[#6d94c3] dark:text-[#a0b9d9]" />
          <span>Edit profile</span>
        </Link>

        <Link
          href="/settings"
          onClick={() => onNavigate?.()}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
            pathname === "/settings"
              ? "bg-[#e8edf6] font-semibold text-[#273853] dark:bg-[#273853] dark:text-[#f4f7fb]"
              : "text-[#6d94c3] hover:bg-white hover:text-[#1a2437] dark:text-[#a0b9d9] dark:hover:bg-[#273853] dark:hover:text-white"
          }`}
        >
          <Settings className="h-4 w-4 text-[#6d94c3] dark:text-[#a0b9d9]" />
          <span>Settings &amp; Syllabus</span>
        </Link>

        <SignOutButton className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#6d94c3] transition-colors hover:bg-white hover:text-rose-700 dark:text-[#a0b9d9] dark:hover:bg-[#273853] dark:hover:text-rose-300" />
      </div>
    </div>
  );
}