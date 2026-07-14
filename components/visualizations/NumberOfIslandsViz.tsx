"use client";

import { memo } from "react";
import { motion, useReducedMotion, type TargetAndTransition } from "framer-motion";
import type { NumberOfIslandsState } from "@/lib/problems/number-of-islands";
import { springs, kineticPop, celebrate, heartbeat, staggered } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Ripple } from "@/components/viz/Ripple";
import { Confetti } from "@/components/viz/Confetti";

// Slow opacity shimmer for water cells (tween loop, staggered per diagonal).
const waterShimmer: TargetAndTransition = {
  opacity: [0.72, 1],
  transition: {
    duration: 2.6,
    ease: "easeInOut",
    repeat: Infinity,
    repeatType: "reverse",
  },
};

function NumberOfIslandsVizImpl({ state }: { state: NumberOfIslandsState }) {
  const reduced = useReducedMotion();
  const { grid, status } = state;
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;

  return (
    <div className="islands-viz">
      <VizLegend
        items={[
          { label: "Unvisited land", swatch: "current" },
          { label: "Visited / sunk", swatch: "visited" },
          { label: "Water", swatch: "structure" },
          { label: "Scanning", swatch: "result" },
        ]}
      />

      <div className="islands-meta">
        <motion.span
          className="meta-pill success islands-badge"
          variants={kineticPop}
          initial="initial"
          animate="animate"
          key={`ic-${state.count}`}
        >
          islands <strong>{state.count}</strong>
        </motion.span>
        {state.justIncremented && (
          <motion.span
            className="meta-pill success"
            variants={celebrate}
            initial="idle"
            animate="hit"
            key={`inc-${state.count}`}
          >
            +1 island
          </motion.span>
        )}
        {state.islandStarted && !state.justIncremented && (
          <motion.span
            className="meta-pill accent"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.snappy}
          >
            flooding…
          </motion.span>
        )}
      </div>

      <div
        className="islands-grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        aria-label="Island grid"
      >
        {grid.map((row, r) =>
          row.map((v, c) => {
            const st = status[r][c];
            const isCurrent =
              state.current !== null &&
              state.current[0] === r &&
              state.current[1] === c;
            const isScan =
              state.currentScan !== null &&
              state.currentScan[0] === r &&
              state.currentScan[1] === c;
            const isRipple =
              state.ripple !== null &&
              state.ripple[0] === r &&
              state.ripple[1] === c;
            return (
              <motion.div
                key={`${r}-${c}`}
                className={`island-cell ${st} ${isCurrent ? "current" : ""} ${
                  isScan && st !== "visited" && st !== "exploring" ? "scanning" : ""
                }`}
                style={{ opacity: st === "water" ? 0.72 : 1 }}
                animate={
                  reduced
                    ? { scale: isCurrent ? 1.12 : 1, opacity: 1 }
                    : isCurrent
                      ? {
                          // Heartbeat pulse raised around the 1.12 focus scale.
                          scale: [1.1, 1.18, 1.1, 1.14, 1.1],
                          opacity: 1,
                          transition: heartbeat.transition,
                        }
                      : st === "water"
                        ? staggered(waterShimmer, (r + c) % 6, 0.22)
                        : { scale: 1, opacity: 1, transition: springs.bouncy }
                }
              >
                <span className="island-cell-val">{v === 1 ? "1" : "0"}</span>
                {isRipple && <Ripple active tone="success" />}
                {isScan && <span className="island-scan-ring" aria-hidden />}
              </motion.div>
            );
          })
        )}
      </div>

      {state.done && <Confetti active className="islands-confetti" />}
    </div>
  );
}

export const NumberOfIslandsViz = memo(NumberOfIslandsVizImpl);
