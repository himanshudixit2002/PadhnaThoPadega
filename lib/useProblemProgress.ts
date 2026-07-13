"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../components/AuthProvider";
import { ensureUser, loadProgress, saveProgress } from "../app/actions/progress";

export function useProblemProgress(
  problemSlug: string,
  totalSteps: number,
  approachId = "default",
) {
  const { user } = useAuth();
  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const hydrated = useRef(false);
  const prevApproach = useRef(approachId);

  const localKey = `progress-${problemSlug}-${approachId}`;
  // Server progress still keyed by slug; approach is local-only for step index.
  const remoteSlug = problemSlug;

  // Reset to 0 when approach changes (before hydrate for new key).
  useEffect(() => {
    if (prevApproach.current !== approachId) {
      prevApproach.current = approachId;
      hydrated.current = false;
      setStepIndex(0);
    }
  }, [approachId]);

  // Hydrate from server (authed) or localStorage (anon).
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      // Prefer approach-scoped local progress.
      const saved =
        typeof window !== "undefined" ? window.localStorage.getItem(localKey) : null;
      if (saved && !cancelled) {
        try {
          const parsed = JSON.parse(saved);
          if (typeof parsed.stepIndex === "number") {
            setStepIndex(Math.min(parsed.stepIndex, Math.max(totalSteps - 1, 0)));
          }
          if (typeof parsed.completed === "boolean") setCompleted(parsed.completed);
          hydrated.current = true;
          return;
        } catch {
          /* fall through */
        }
      }

      if (user && approachId === "default") {
        await ensureUser(user.uid, user.email ?? null, user.displayName ?? null);
        const remote = await loadProgress(user.uid, remoteSlug);
        if (!cancelled && remote) {
          setStepIndex(Math.min(remote.stepIndex, Math.max(totalSteps - 1, 0)));
          setCompleted(remote.completed);
          hydrated.current = true;
          return;
        }
      }

      if (!cancelled) {
        setStepIndex(0);
        hydrated.current = true;
      }
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [user, problemSlug, approachId, totalSteps, localKey, remoteSlug]);

  // Clamp when totalSteps shrinks (e.g. switch to shorter brute run).
  useEffect(() => {
    if (totalSteps <= 0) return;
    setStepIndex((i) => Math.min(i, totalSteps - 1));
  }, [totalSteps]);

  // Persist on stepIndex change (debounced write).
  useEffect(() => {
    if (!hydrated.current) return;
    const payload = { stepIndex, completed };
    if (typeof window !== "undefined") {
      window.localStorage.setItem(localKey, JSON.stringify(payload));
    }
    if (user) {
      const t = setTimeout(() => {
        void saveProgress(user.uid, remoteSlug, stepIndex, completed);
      }, 500);
      return () => clearTimeout(t);
    }
  }, [user, remoteSlug, localKey, stepIndex, completed]);

  const markCompleted = useCallback(() => setCompleted(true), []);

  return { stepIndex, setStepIndex, completed, markCompleted };
}
