"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { MergeIntervalsState } from "@/lib/problems/merge-intervals";
import { springs } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { ImpactBurst } from "@/components/viz/ImpactBurst";
import { Ripple } from "@/components/viz/Ripple";
import { Confetti } from "@/components/viz/Confetti";

function toPct(value: number, min: number, max: number) {
  return ((value - min) / (max - min)) * 100;
}

function MergeIntervalsVizImpl({ state }: { state: MergeIntervalsState }) {
  const show =
    state.phase === "raw"
      ? state.intervals
      : state.phase === "sorted"
        ? state.sorted
        : state.result.length
          ? state.result
          : state.sorted;

  const label =
    state.phase === "raw"
      ? "Input"
      : state.phase === "sorted"
        ? "Sorted"
        : state.phase === "done"
          ? "Merged result"
          : "Merging";

  const mergingNow = state.phase === "merging" && !!state.result.find((r) => r.merged);
  const done = state.phase === "done";
  const overlapLeft = toPct(2, state.timelineMin, state.timelineMax);
  const overlapWidth =
    toPct(3, state.timelineMin, state.timelineMax) - overlapLeft;

  return (
    <div className="merge-viz">
      <VizLegend
        items={[
          { label: "Active", swatch: "current" },
          { label: "Merged", swatch: "result" },
          { label: "Overlap", swatch: "miss" },
          { label: "Idle", swatch: "idle" },
        ]}
      />

      <div className="timeline-label">{label}</div>
      <div className="timeline">
        <div className="timeline-axis">
          {Array.from({ length: 11 }, (_, i) => i * 2).map((tick) => (
            <span
              key={tick}
              className="tick"
              style={{
                left: `${toPct(tick, state.timelineMin, state.timelineMax)}%`,
              }}
            >
              {tick}
            </span>
          ))}
        </div>

        {state.showOverlap && (
          <motion.div
            className="overlap-hatch"
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{
              opacity: 1,
              scaleX: 1,
              boxShadow: [
                "0 0 0 0 var(--accent-glow)",
                "0 0 18px 2px var(--accent-28)",
                "0 0 0 0 var(--accent-glow)",
              ],
            }}
            transition={{
              scaleX: springs.heavy,
              opacity: { duration: 0.25 },
              boxShadow: { duration: 1.1, repeat: Infinity, ease: "easeInOut" },
            }}
            style={{
              left: `${overlapLeft}%`,
              width: `${overlapWidth}%`,
            }}
          >
            <Ripple active tone="accent" className="overlap-ripple" />
          </motion.div>
        )}

        <div className="interval-lanes">
          <AnimatePresence mode="popLayout">
            {show.map((bar, lane) => {
              const left = toPct(bar.start, state.timelineMin, state.timelineMax);
              const width =
                toPct(bar.end, state.timelineMin, state.timelineMax) - left;
              const highlight =
                state.currentIndex !== null &&
                state.sorted[state.currentIndex]?.id === bar.id;
              const isLast = lane === show.length - 1 && bar.merged && done;
              return (
                <motion.div
                  key={`${bar.id}-${lane}`}
                  layout
                  className={`interval-bar rubber ${bar.merged ? "merged" : ""} ${highlight ? "highlight" : ""}`}
                  style={{
                    left: `${left}%`,
                    width: `${Math.max(width, 2)}%`,
                    top: `${lane * 42}px`,
                  }}
                  initial={{ opacity: 0, scaleX: 0.45, x: -12 }}
                  animate={{
                    opacity: 1,
                    scaleX: 1,
                    x: 0,
                    scale: highlight ? 1.04 : isLast ? [1, 1.05, 1] : 1,
                  }}
                  exit={{ opacity: 0, scaleX: 0.5 }}
                  transition={{
                    ...springs.heavy,
                    scale: isLast
                      ? { duration: 0.5, ease: "easeOut" }
                      : springs.snappy,
                    delay: lane * 0.04,
                  }}
                >
                  [{bar.start}, {bar.end}]
                  {bar.merged && mergingNow && lane === 0 && (
                    <ImpactBurst active tone="success" glow />
                  )}
                  {isLast && <Confetti active />}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {(state.phase === "merging" || state.phase === "done") && (
        <p className="merge-hint">
          {state.phase === "done"
            ? "All overlaps resolved — rubber bands settled."
            : state.showOverlap
              ? "Overlap compresses — ends will stretch together."
              : "Overlapping ranges expand the current merged interval’s end."}
        </p>
      )}
    </div>
  );
}

export const MergeIntervalsViz = memo(MergeIntervalsVizImpl);
