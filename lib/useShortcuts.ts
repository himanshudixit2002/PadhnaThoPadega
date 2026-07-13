"use client";

import { useEffect } from "react";

export type ShortcutHandlers = {
  onPlayPause?: () => void;
  onStepBack?: () => void;
  onStepForward?: () => void;
  onFirst?: () => void;
  onLast?: () => void;
  onReset?: () => void;
  onToggleQuiz?: () => void;
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
  onToggleHelp?: () => void;
  onToggleBookmark?: () => void;
  onJumpBookmark?: (nth: number) => void;
  onToggleCompare?: () => void;
  onExitCompare?: () => void;
  onToggleFullscreen?: () => void;
  onExitFullscreen?: () => void;
};

function isEditableTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
}

export function useShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (isEditableTarget(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // 1–9 jump to Nth bookmark
      if (e.key >= "1" && e.key <= "9") {
        handlers.onJumpBookmark?.(Number(e.key));
        return;
      }

      switch (e.key) {
        case " ":
          e.preventDefault();
          handlers.onPlayPause?.();
          break;
        case "ArrowLeft":
          e.preventDefault();
          handlers.onStepBack?.();
          break;
        case "ArrowRight":
          e.preventDefault();
          handlers.onStepForward?.();
          break;
        case "Home":
          e.preventDefault();
          handlers.onFirst?.();
          break;
        case "End":
          e.preventDefault();
          handlers.onLast?.();
          break;
        case "r":
        case "R":
          handlers.onReset?.();
          break;
        case "q":
        case "Q":
          handlers.onToggleQuiz?.();
          break;
        case "[":
          handlers.onPrevProblem?.();
          break;
        case "]":
          handlers.onNextProblem?.();
          break;
        case "?":
          handlers.onToggleHelp?.();
          break;
        case "b":
        case "B":
          handlers.onToggleBookmark?.();
          break;
        case "c":
        case "C":
          handlers.onToggleCompare?.();
          break;
        case "f":
        case "F":
          handlers.onToggleFullscreen?.();
          break;
        case "Escape":
          handlers.onExitCompare?.();
          handlers.onExitFullscreen?.();
          break;
        default:
          break;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handlers]);
}
