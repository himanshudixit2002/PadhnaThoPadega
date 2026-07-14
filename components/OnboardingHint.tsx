"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "onboarded-v1";

export function OnboardingHint({ targetId = "dry-run-stage" }: { targetId?: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(STORAGE_KEY)) return;
    const t = window.setTimeout(() => setShow(true), 600);
    return () => window.clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div className="onboard-hint" role="status" style={{ top: "0.6rem", right: "0.6rem" }}>
      Press the play button or Space to start the dry run
      <button
        type="button"
        className="onboard-dismiss"
        aria-label="Dismiss hint"
        onClick={() => {
          window.localStorage.setItem(STORAGE_KEY, "1");
          setShow(false);
        }}
      >
        ×
      </button>
    </div>
  );
}
