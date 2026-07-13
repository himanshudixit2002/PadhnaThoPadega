"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "split-ratio-v1";
const MIN = 0.3;
const MAX = 0.8;
const DEFAULT = 0.5;

function clamp(r: number) {
  return Math.min(MAX, Math.max(MIN, r));
}

/** Persisted viz/code split ratio (fraction for the viz pane). */
export function useSplitRatio(enabled: boolean) {
  const [ratio, setRatio] = useState<number>(() => {
    if (typeof window === "undefined") return DEFAULT;
    const raw = window.localStorage.getItem(KEY);
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) ? clamp(n) : DEFAULT;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, String(ratio));
    } catch {
      /* ignore */
    }
  }, [ratio]);

  const set = useCallback((r: number) => setRatio(clamp(r)), []);

  return { ratio: enabled ? ratio : DEFAULT, setRatio: set };
}
