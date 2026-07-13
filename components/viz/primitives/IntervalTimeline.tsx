"use client";

import { memo, Fragment, useMemo, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { springs, opGlow } from "@/lib/motion";
import { ImpactBurst } from "../ImpactBurst";

export type IntervalDatum = {
  id: string;
  start: number;
  end: number;
  /** Lane row index (0-based). Omit to auto-place everything on lane 0. */
  lane?: number;
  state?: "idle" | "active" | "merged" | "overlap" | "result";
};

type IntervalTimelineProps = {
  intervals: IntervalDatum[];
  /** Axis domain; derived from data when omitted. */
  min?: number;
  max?: number;
  /** Number of axis ticks (including both ends). */
  tickCount?: number;
  ariaLabel?: string;
};

/** Interval lanes: rubber-morphing bars, overlap hatch, merge stretch, axis ticks. */
function IntervalTimelineImpl({
  intervals,
  min,
  max,
  tickCount = 5,
  ariaLabel,
}: IntervalTimelineProps) {
  const reduced = useReducedMotion();

  const [lo, hi, lanes, ticks] = useMemo(() => {
    const starts = intervals.map((iv) => iv.start);
    const ends = intervals.map((iv) => iv.end);
    const lo0 = min ?? (starts.length ? Math.min(...starts) : 0);
    const hi0 = max ?? (ends.length ? Math.max(...ends) : 1);
    const span = Math.max(hi0 - lo0, 1);
    const laneCount = intervals.reduce((m, iv) => Math.max(m, (iv.lane ?? 0) + 1), 1);
    const tickVals = Array.from({ length: tickCount }, (_, k) =>
      Number((lo0 + (span * k) / (tickCount - 1)).toFixed(1)),
    );
    return [lo0, span, laneCount, tickVals] as const;
  }, [intervals, min, max, tickCount]);

  const pct = (v: number) => ((v - lo) / hi) * 100;

  return (
    <div className="viz-interval-timeline" aria-label={ariaLabel ?? "Interval timeline"}>
      <div
        className="viz-interval-lanes"
        style={{ "--viz-lanes": lanes } as CSSProperties}
      >
        {Array.from({ length: lanes }, (_, lane) => (
          <div key={lane} className="viz-interval-lane">
            {intervals
              .filter((iv) => (iv.lane ?? 0) === lane)
              .map((iv) => {
                const st = iv.state ?? "idle";
                const leftPct = pct(iv.start);
                const widthPct = Math.max(pct(iv.end) - pct(iv.start), 2);
                return (
                  <Fragment key={`${iv.id}-${lane}`}>
                    <motion.div
                      layout
                      className={`viz-interval-bar ${st}`}
                      initial={reduced ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.6 }}
                      animate={{
                        opacity: 1,
                        scaleX: 1,
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                      transition={reduced ? { duration: 0 } : springs.soft}
                      style={
                        st === "merged" || st === "result"
                          ? { boxShadow: opGlow("success"), opacity: 1 }
                          : st === "active"
                            ? { boxShadow: opGlow("write"), opacity: 1 }
                            : { opacity: 1 }
                      }
                    >
                      <span className="viz-interval-label">
                        [{iv.start}, {iv.end}]
                      </span>
                    </motion.div>
                    {st === "merged" && (
                      <span
                        className="viz-interval-burst-anchor"
                        style={{ left: `${leftPct + widthPct / 2}%` }}
                        aria-hidden
                      >
                        <ImpactBurst active tone="success" glow />
                      </span>
                    )}
                  </Fragment>
                );
              })}
          </div>
        ))}
      </div>
      <div className="viz-interval-axis" aria-hidden>
        {ticks.map((t) => (
          <span
            key={t}
            className="viz-interval-tick"
            style={{ left: `${pct(t)}%` }}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export const IntervalTimeline = memo(IntervalTimelineImpl);
