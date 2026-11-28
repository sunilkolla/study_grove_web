"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

type ContextDockSheetProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function ContextDockSheet({
  open,
  onClose,
  children,
}: ContextDockSheetProps) {
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 xl:hidden" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
        aria-label="Close tasks panel"
        onClick={onClose}
      />
      <div
        className="safe-area-top safe-area-bottom absolute right-0 top-0 flex h-full w-[min(100%,340px)] flex-col shadow-xl"
        aria-modal="true"
        aria-label="Practice target and tasks"
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3 py-2 dark:border-[#2e4a73] dark:bg-[#1a2437]">
          <span className="text-sm font-bold text-slate-800 dark:text-white">
            Today&apos;s targets
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-[#a0b9d9] dark:hover:bg-[#273853]"
            aria-label="Close tasks"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
      </div>
    </div>
  );
}