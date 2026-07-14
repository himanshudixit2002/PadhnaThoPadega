"use client";

import { useEffect, useState } from "react";
import { opTone } from "@/lib/motion";
import { ImpactBurst } from "./ImpactBurst";
import { Ripple } from "./Ripple";
import { Confetti } from "./Confetti";

type Tone = "success" | "danger" | "read" | "write" | "neutral";

export type OpFlourishState = {
  tone: Tone;
  /** Re-fires (remounts) each time the step id changes. */
  key: string;
  burst: boolean;
  ripple: boolean;
  confetti: boolean;
};

/**
 * Decide which flourishes to show for the current op, deduped per step id.
 * - success/danger ops (HIT/MATCH/MERGE/RETURN/MISS) -> ImpactBurst
 * - write ops (PUT/PUSH/WRITE/APPEND/...) -> Ripple
 * - terminal `done` step -> Confetti
 * The returned `key` changes every step so consumers can re-mount the
 * flourish elements and re-trigger their enter animations.
 */
export function useOpFlourish(op: string | undefined, stepId: string, done: boolean): OpFlourishState {
  const tone = opTone(op) as Tone;
  const [key, setKey] = useState(stepId);

  useEffect(() => {
    setKey(stepId);
  }, [stepId]);

  return {
    tone,
    key,
    burst: tone === "success" || tone === "danger",
    ripple: tone === "write",
    confetti: done,
  };
}

type OpFlourishProps = {
  op: string | undefined;
  stepId: string;
  done?: boolean;
  /** Extra class on the burst/ripple anchor (position it over the active cell). */
  className?: string;
  /** Where confetti originates; defaults to centered. */
  confettiClassName?: string;
};

/** Renders the op-tone flourish combo for the current step. Position via className. */
export function OpFlourish({ op, stepId, done = false, className = "", confettiClassName = "" }: OpFlourishProps) {
  const f = useOpFlourish(op, stepId, done);
  const burstTone = f.tone === "danger" ? "danger" : "success";

  return (
    <>
      {f.burst && (
        <ImpactBurst key={`burst-${f.key}`} active tone={burstTone} glow className={className} />
      )}
      {f.ripple && (
        <Ripple key={`ripple-${f.key}`} active tone="accent" className={className} />
      )}
      {f.confetti && (
        <Confetti key={`conf-${f.key}`} active className={confettiClassName || className} />
      )}
    </>
  );
}
