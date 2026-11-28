"use client";

import { useEffect } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  TreePine,
  X,
} from "lucide-react";
import { requestFocusReset } from "@/lib/focusEvents";
import { FOCUS_SUBJECT_OPTIONS } from "@/lib/focusSubjectOptions";
import { subjectCodeToLabel } from "@/lib/studyFocusBridge";
import { xpForFocusDuration, type FocusDuration } from "@/services/focusService";
import type { SubjectCode } from "@/types";
import type { useFocusTimer } from "./useFocusTimer";

type FocusTimerController = ReturnType<typeof useFocusTimer>;

type FocusTimerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onMinimize: () => void;
  timer: FocusTimerController;
};

export function FocusTimerModal({
  isOpen,
  onClose,
  onMinimize,
  timer,
}: FocusTimerModalProps) {
  const {
    selectedDuration,
    setSelectedDuration,
    focusMode,
    setFocusMode,
    subject,
    setSubject,
    syncWithSyllabus,
    setSyncWithSyllabus,
    distractionShield,
    setDistractionShield,
    tabSwitches,
    isActive,
    isCompleted,
    hasOngoingSession,
    progressPercent,
    formattedTime,
    treeLabel,
    toggleFocus,
    startFocus,
    handleReset,
    openConfigurator,
  } = timer;

  useEffect(() => {
    if (isOpen) openConfigurator();
  }, [isOpen, openConfigurator]);

  const handleClose = () => {
    if (isActive && !isCompleted) {
      const abandon = window.confirm(
        "Leave focus early? Your tree will wilt — no Grove growth this session.",
      );
      if (!abandon) return;
      handleReset();
    }
    onClose();
  };

  const handleStartFocus = () => {
    if (isActive) return;
    startFocus();
    onMinimize();
  };

  const sessionLive = isActive || timer.phase === "paused";

  const pillBar =
    "flex flex-wrap items-center justify-center gap-1 rounded-lg border border-[#395e90] bg-[#273853] p-1";
  const pillActive =
    "rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-emerald-500 active:scale-[0.98]";
  const pillMuted =
    "rounded-md px-4 py-2 text-xs font-semibold text-[#a0b9d9] transition-colors hover:bg-[#395e90]/40 hover:text-white active:scale-[0.98]";

  if (!isOpen) return null;

  const settingsLocked = isActive || hasOngoingSession;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="focus-timer-title"
    >
      <div className="relative flex max-h-[90dvh] w-[min(100%,32rem)] flex-col justify-between overflow-y-auto rounded-3xl border border-[#395e90]/60 bg-[#1a2437] p-4 text-white shadow-2xl sm:p-6">
        <div className="pointer-events-none absolute top-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#395e90]/25 blur-3xl" />

        <div className="z-10 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <TreePine className="h-5 w-5 text-emerald-400" />
            <span
              id="focus-timer-title"
              className="text-xs font-bold uppercase tracking-wider text-[#a0b9d9]"
            >
              Study Grove Pomodoro
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1 text-[#a0b9d9] transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close focus timer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!isCompleted ? (
          <div className="z-10 flex flex-col items-center space-y-5 py-6 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="flex rounded-lg border border-[#395e90] bg-[#273853] p-1">
                <button
                  type="button"
                  disabled={settingsLocked}
                  onClick={() => setFocusMode("subject")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
                    focusMode === "subject"
                      ? "bg-emerald-600 text-white"
                      : "text-[#a0b9d9] hover:text-white"
                  }`}
                >
                  Study subject
                </button>
                <button
                  type="button"
                  disabled={settingsLocked}
                  onClick={() => setFocusMode("custom")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold disabled:opacity-60 ${
                    focusMode === "custom"
                      ? "bg-emerald-600 text-white"
                      : "text-[#a0b9d9] hover:text-white"
                  }`}
                >
                  Custom focus
                </button>
              </div>
              {focusMode === "subject" && (
                <select
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value as SubjectCode);
                    setSyncWithSyllabus(false);
                  }}
                  disabled={settingsLocked}
                  className="rounded-lg border border-[#395e90] bg-[#273853] px-3 py-1.5 text-xs font-semibold text-white focus:outline-none disabled:opacity-60"
                >
                  {FOCUS_SUBJECT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}
              <div className="flex items-center rounded-lg border border-[#395e90] bg-[#273853] p-1">
                <button
                  type="button"
                  onClick={() => setSelectedDuration(25)}
                  disabled={settingsLocked}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-all disabled:opacity-60 ${
                    selectedDuration === 25
                      ? "bg-emerald-600 text-white"
                      : "text-[#a0b9d9] hover:text-white"
                  }`}
                >
                  25m (Sapling)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDuration(50 as FocusDuration)}
                  disabled={settingsLocked}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-all disabled:opacity-60 ${
                    selectedDuration === 50
                      ? "bg-emerald-600 text-white"
                      : "text-[#a0b9d9] hover:text-white"
                  }`}
                >
                  50m (Mature Tree)
                </button>
              </div>
            </div>

            {focusMode === "subject" && !settingsLocked && (
              <label className="flex items-center gap-2 text-[11px] text-[#a0b9d9]">
                <input
                  type="checkbox"
                  checked={syncWithSyllabus}
                  onChange={(e) => setSyncWithSyllabus(e.target.checked)}
                  className="rounded border-[#395e90]"
                />
                Sync subject with Practice Hub focus chip
              </label>
            )}

            <p className="text-[11px] text-emerald-300/90">
              {focusMode === "custom"
                ? "Custom focus sprint — tree goes to Custom Grove"
                : `Growing tree for ${subjectCodeToLabel(subject)}`}
            </p>

            <div className="relative flex h-40 w-40 items-center justify-center">
              <svg
                className="h-full w-full -rotate-90 transform"
                viewBox="0 0 120 120"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  stroke="#273853"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  stroke="#10b981"
                  strokeWidth="6"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={
                    2 * Math.PI * 52 * (1 - progressPercent / 100)
                  }
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <TreePine
                  className={`h-12 w-12 transition-all duration-700 ${
                    progressPercent > 70
                      ? "scale-125 text-emerald-400"
                      : progressPercent > 30
                        ? "scale-105 text-emerald-300"
                        : "scale-90 text-emerald-200"
                  }`}
                />
                <span className="mt-1 font-mono text-[10px] text-[#a0b9d9]">
                  {progressPercent}% grown
                </span>
              </div>
            </div>

            <div>
              <div className="font-mono text-5xl font-extrabold tabular-nums tracking-tight">
                {formattedTime}
              </div>
              <p className="mt-1 text-xs text-[#a0b9d9]">
                {isActive
                  ? "Deep focus active — stay on this tab"
                  : timer.phase === "paused"
                    ? "Paused — resume or reset"
                    : `Grow a ${treeLabel} when you finish`}
              </p>
            </div>

            <div className={pillBar}>
              {sessionLive ? (
                <>
                  <span
                    className="min-w-[4.5rem] px-2 py-2 text-center font-mono text-sm font-bold tabular-nums text-white"
                    aria-live="polite"
                  >
                    {formattedTime}
                  </span>
                  {isActive ? (
                    <button
                      type="button"
                      onClick={() => toggleFocus()}
                      className={`flex items-center gap-1.5 ${pillActive}`}
                    >
                      <Pause className="h-3.5 w-3.5 fill-white" aria-hidden />
                      Pause
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        startFocus();
                        onMinimize();
                      }}
                      className={`flex items-center gap-1.5 ${pillActive}`}
                    >
                      <Play className="h-3.5 w-3.5 fill-white" aria-hidden />
                      Resume
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={requestFocusReset}
                    className={`flex items-center gap-1.5 ${pillMuted}`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    Restart
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleStartFocus}
                  className={`flex w-full items-center justify-center gap-2 ${pillActive} py-2.5 text-sm`}
                >
                  <Play className="h-4 w-4 fill-white" aria-hidden />
                  Start focus
                </button>
              )}
            </div>

            <div className="flex w-full max-w-sm items-center justify-between rounded-xl border border-[#395e90]/50 bg-[#273853]/60 px-4 py-2 text-xs">
              <div className="flex items-center gap-2">
                <Shield
                  className={`h-4 w-4 ${distractionShield ? "text-emerald-400" : "text-slate-400"}`}
                />
                <span className="text-[#cdd9ea]">Anti-distraction shield</span>
              </div>
              <button
                type="button"
                onClick={() => setDistractionShield((v) => !v)}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  distractionShield
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-slate-700 text-slate-300"
                }`}
              >
                {distractionShield ? "ON" : "OFF"}
              </button>
            </div>

            {tabSwitches > 0 && distractionShield && (
              <div className="flex items-center gap-1.5 rounded-lg border border-amber-600/40 bg-amber-950/60 px-3 py-1.5 text-[11px] text-amber-300">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                Tab switch detected ({tabSwitches}×). Stay focused!
              </div>
            )}
          </div>
        ) : (
          <div className="z-10 flex flex-col items-center space-y-4 py-8 text-center">
            <div className="flex h-16 w-16 animate-bounce items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-lg">
              <TreePine className="h-10 w-10 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Tree planted in your Grove!</h3>
              <p className="mx-auto mt-1 max-w-xs text-xs text-[#a0b9d9]">
                {selectedDuration} minutes
                {focusMode === "custom"
                  ? " · Custom Grove"
                  : ` on ${subjectCodeToLabel(subject)}`}
                . +1 {treeLabel} added.
              </p>
            </div>
            <div className="rounded-lg border border-[#395e90] bg-[#273853] px-3 py-1.5 text-xs font-bold text-emerald-300">
              +{xpForFocusDuration(selectedDuration)} XP
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl bg-[#273853] px-4 py-2 text-xs font-semibold text-white hover:bg-[#395e90]"
              >
                Another session
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-emerald-500"
              >
                Back to study
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}