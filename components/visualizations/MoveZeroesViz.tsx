"use client";

import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { MoveZeroesState } from "@/lib/problems/move-zeroes";
import { springs, celebrate, gravityDrop, pendulum } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Ripple } from "@/components/viz/Ripple";
import { Confetti } from "@/components/viz/Confetti";
import { ParticleTrail } from "@/components/viz/ParticleTrail";

function MoveZeroesVizImpl({ state }: { state: MoveZeroesState }) {
  const reduced = useReducedMotion();
  const { nums } = state;
  const justSwapped = state.swappedFast;

  return (
    <div className="movezeroes-viz">
      <VizLegend
        items={[
          { label: "slow (next non-zero slot)", swatch: "current" },
          { label: "fast (scanner)", swatch: "structure" },
          { label: "Just swapped", swatch: "result" },
          { label: "Zero", swatch: "miss" },
        ]}
      />

      <div className="movezeroes-meta">
        <span className="meta-pill accent">
          slow <strong>{state.slow}</strong>
        </span>
        <span className="meta-pill">
          fast <strong>{state.fast ?? "—"}</strong>
        </span>
        {state.phase === "skip" && (
          <motion.span
            className="meta-pill danger"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.snappy}
          >
            zero — leave it
          </motion.span>
        )}
        {state.done && (
          <motion.span
            className="meta-pill success"
            variants={celebrate}
            initial="idle"
            animate="hit"
          >
            DONE
          </motion.span>
        )}
      </div>

      <div className="array-track movezeroes-track">
        <div className="array-row" aria-label="Array being partitioned">
          {nums.map((n, i) => {
            const isFast = state.fast === i;
            const isSlow = state.slow === i;
            const isZero = n === 0;
            const isSwapped = justSwapped === i;
            const isSettled = state.done && i >= state.partitionIndex;
            return (
              <div key={i} className="array-cell-wrap">
                {isSlow && (
                  <motion.div
                    className="movezeroes-pointer slow"
                    layoutId="mz-slow"
                    transition={springs.bouncy}
                  >
                    slow ▼
                  </motion.div>
                )}
                <motion.div
                  layout
                  className={`array-cell ${isFast ? "current" : ""} ${isZero ? "zero" : ""} ${isSwapped ? "swapped" : ""} ${isSettled ? "settled" : ""}`}
                  animate={{ scale: isFast ? 1.1 : 1, y: isFast ? -8 : 0 }}
                  transition={springs.bouncy}
                >
                  <span className="cell-index">{i}</span>
                  <motion.span
                    className="cell-value"
                    variants={isSettled && isZero ? gravityDrop : undefined}
                    initial={isSettled && isZero ? "initial" : false}
                    animate={isSettled && isZero ? "animate" : false}
                  >
                    {n}
                  </motion.span>
                  {isSwapped && <Ripple active tone="success" />}
                  {isSwapped && (
                    <ParticleTrail
                      active
                      count={5}
                      tone="var(--success)"
                      spread={-36}
                      className="movezeroes-swap-trail"
                    />
                  )}
                </motion.div>
                {isFast && (
                  <motion.div
                    className="movezeroes-pointer fast"
                    layoutId="mz-fast"
                    animate={reduced ? undefined : pendulum(7, 1)}
                    transition={springs.snappy}
                  >
                    fast ▲
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        <motion.div
          className={`movezeroes-partition ${state.done ? "done" : ""}`}
          initial={false}
          style={{ opacity: state.done ? 0.85 : 1 }}
          animate={{
            x: state.partitionIndex * (64 + 0.65 * 16) - 1,
            opacity: state.done ? 0.85 : 1,
          }}
          transition={springs.bouncy}
          aria-hidden
        />
      </div>

      {state.done && <Confetti active className="movezeroes-confetti" />}

      <p className="movezeroes-note">
        {state.phase === "swap"
          ? `Non-zero swapped into slot ${state.slow}.`
          : state.phase === "skip"
            ? "Zero encountered — fast advances, no swap."
            : state.done
              ? `Non-zeroes front-loaded; zeroes fill indices ${state.partitionIndex}…${nums.length - 1}.`
              : "fast scans left → right; slow waits at the next non-zero slot."}
      </p>
    </div>
  );
}

export const MoveZeroesViz = memo(MoveZeroesVizImpl);
