"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

function fullscreenElement(): Element | null {
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null;
  };
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

export function useElementFullscreen<T extends HTMLElement>(
  ref: RefObject<T | null>,
) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => {
      setIsFullscreen(fullscreenElement() === ref.current);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, [ref]);

  const toggle = useCallback(async () => {
    const el = ref.current;
    if (!el) return;
    const doc = document as Document & {
      webkitExitFullscreen?: () => Promise<void>;
    };
    const htmlEl = el as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    try {
      if (fullscreenElement()) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else {
          await doc.webkitExitFullscreen?.();
        }
      } else if (htmlEl.requestFullscreen) {
        await htmlEl.requestFullscreen();
      } else {
        await htmlEl.webkitRequestFullscreen?.();
      }
    } catch {
      /* blocked or unsupported */
    }
  }, [ref]);

  return { isFullscreen, toggle };
}