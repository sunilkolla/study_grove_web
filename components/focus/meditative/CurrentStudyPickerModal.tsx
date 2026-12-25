"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
type CurrentStudyPickerModalProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function CurrentStudyPickerModal({
  open,
  onClose,
  children,
}: CurrentStudyPickerModalProps) {
  useBodyScrollLock(open);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-[max(1rem,env(safe-area-inset-top))] sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="current-study-picker-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#23201C]/40 backdrop-blur-[2px]"
        aria-label="Close study topic picker"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-[min(92dvh,760px)] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#E3DBD0] bg-white text-[#23201C] shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#E3DBD0] bg-white text-[#23201C] transition hover:bg-[#F8F5EF]"
          aria-label="Close study topic picker"
        >
          <X className="h-5 w-5" />
        </button>
        <div
          id="current-study-picker-title"
          className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-14 sm:px-7 sm:pb-7"
        >
          {children}
        </div>
      </div>
    </div>
  );
}