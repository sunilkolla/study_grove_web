"use client";

import { MapPin } from "lucide-react";
import {
  currentStudyHasPin,
  formatCurrentStudySummary,
  type CurrentStudyLabelInput,
} from "@/lib/topic/currentStudyLabel";

type CurrentStudyFocusChipProps = CurrentStudyLabelInput & {
  onOpen: () => void;
  disabled?: boolean;
};

export function CurrentStudyFocusChip({
  onOpen,
  disabled,
  ...labelInput
}: CurrentStudyFocusChipProps) {
  const summary = formatCurrentStudySummary(labelInput);
  const hasPin = currentStudyHasPin(labelInput);

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={disabled}
      className="group inline-flex max-w-[min(100%,420px)] shrink-0 items-center gap-2 rounded-full border border-[#2F6B55]/35 bg-[#F2F7F4]/95 px-3 py-2 text-left shadow-sm transition hover:border-[#2F6B55]/55 hover:bg-[#E8F3ED] active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
      title={
        hasPin ? "Change your current study topic" : "Pin a weekly topic or subtopic"
      }
    >
      <span className="hidden text-[10px] font-bold uppercase tracking-wide text-[#2F6B55]/80 sm:inline">
        Current Study
      </span>
      <MapPin
        className="h-3.5 w-3.5 shrink-0 text-[#2F6B55] group-hover:text-[#265845]"
        aria-hidden
      />
      <span className="truncate text-[11px] font-semibold text-[#23201C] sm:text-xs">
        {summary}
      </span>
    </button>
  );
}