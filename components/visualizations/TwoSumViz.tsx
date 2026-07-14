"use client";

import { memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { TwoSumState } from "@/lib/problems/two-sum";
import { springs, shake, celebrate, flyArc, wave, heartbeat, pendulum } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { ImpactBurst } from "@/components/viz/ImpactBurst";
import { Ripple } from "@/components/viz/Ripple";
import { ParticleTrail } from "@/components/viz/ParticleTrail";
import { Confetti } from "@/components/viz/Confetti";

function TwoSumVizImpl({ state }: { state: TwoSumState }) {
  const reduced = useReducedMotion();
  const mapEntries = Object.entries(state.map);
  const showBurst = state.lookupResult === "hit" && !!state.foundPair;
  const pairFound = !!state.foundPair;

  return (
    <div className="twosum-viz">
      <VizLegend
        items={[
          { label: "Current", swatch: "current" },
          { label: "In map", swatch: "structure" },
          { label: "Answer pair", swatch: "result" },
          { label: "Miss", swatch: "miss" },
        ]}
      />

      <div className="twosum-meta">
        <span className="meta-pill">
          target <strong>{state.target}</strong>
        </span>
        {state.complement !== null && (
          <motion.span
            className="meta-pill accent"
            layout
            transition={springs.snappy}
          >
            complement <strong>{state.complement}</strong>
          </motion.span>
        )}
        {state.lookupResult === "hit" && (
          <motion.span
            className="meta-pill success"
            variants={celebrate}
            initial="idle"
            animate="hit"
          >
            HIT
          </motion.span>
        )}
        {state.lookupResult === "miss" && state.probeActive && (
          <motion.span
            className="meta-pill danger"
            variants={shake}
            initial="idle"
            animate="hit"
          >
            MISS
          </motion.span>
        )}
      </div>

      <div className="array-track">
        <div className="array-row" aria-label="Input array">
          {state.nums.map((n, i) => {
            const isCurrent = state.currentIndex === i;
            const isFound =
              state.foundPair !== null && state.foundPair.includes(i);
            const idleWave = wave(i, 0.12, 3);
            return (
              <div key={i} className="array-cell-wrap">
                <motion.div
                  layout
                  className={`array-cell ${isCurrent ? "current" : ""} ${isFound ? "found" : ""}`}
                  animate={
                    reduced
                      ? {
                          scale: isCurrent || isFound ? 1.12 : 1,
                          y: isCurrent ? -10 : 0,
                          transition: springs.bouncy,
                        }
                      : isCurrent
                        ? {
                            scale: heartbeat.scale,
                            y: -10,
                            // Repeating pulse on scale only; the lift is a one-shot spring.
                            transition: {
                              scale: heartbeat.transition,
                              y: springs.bouncy,
                            },
                          }
                        : isFound
                          ? { scale: 1.12, y: 0, transition: springs.bouncy }
                          : {
                              scale: 1,
                              y: idleWave.y,
                              transition: {
                                y: idleWave.transition,
                                scale: springs.bouncy,
                              },
                            }
                  }
                >
                  <span className="cell-index">{i}</span>
                  <span className="cell-value">{n}</span>
                  {isFound && (
                    <>
                      <ImpactBurst active={showBurst} tone="success" glow />
                      <Ripple active tone="success" />
                    </>
                  )}
                </motion.div>
                {isCurrent && (
                  <motion.div
                    className="array-pointer"
                    layoutId="array-pointer"
                    animate={reduced ? undefined : pendulum(9, 1.1)}
                    transition={springs.snappy}
                  >
                    ▲
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        <AnimatePresence>
          {state.probeActive && state.complement !== null && (
            <motion.div
              className="probe-projectile"
              key={`probe-${state.lookingUp}-${state.currentIndex}`}
              initial={flyArc.initial}
              animate={flyArc.animate}
              exit={{ opacity: 0 }}
            >
              {state.complement}
              <ParticleTrail
                active
                tone="var(--accent)"
                spread={90}
                count={5}
                style={{ top: "10px", left: "8px" }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {state.foundPair && (
          <motion.div
            className="pair-connector"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={springs.heavy}
            style={{
              left: `calc(${state.foundPair[0]} * (64px + 0.65rem) + 32px)`,
              width: `calc(${state.foundPair[1] - state.foundPair[0]} * (64px + 0.65rem))`,
            }}
          />
        )}

        {pairFound && (
          <Confetti active className="pair-confetti" />
        )}
      </div>

      <motion.div
        className="hashmap-panel advanced"
        variants={shake}
        animate={
          state.lookupResult === "miss" && state.probeActive ? "hit" : "idle"
        }
      >
        <div className="hashmap-head">
          <h4>Hash map</h4>
          <span className="hashmap-sub">value → index · magnetic buckets</span>
        </div>
        <div className="hashmap-bucket">
          <AnimatePresence mode="popLayout">
            {mapEntries.length === 0 && (
              <motion.span
                key="empty"
                className="hash-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                empty
              </motion.span>
            )}
            {mapEntries.map(([key, idx]) => {
              const probing =
                state.lookingUp !== null && Number(key) === state.lookingUp;
              const writing =
                state.mapHighlightKey === key && !state.probeActive;
              const magnetHit = probing && state.lookupResult === "hit";
              return (
                <motion.div
                  key={key}
                  layout
                  initial={{ opacity: 0, scale: 0.6, y: 14 }}
                  animate={{
                    opacity: 1,
                    scale: probing ? 1.14 : writing ? 1.08 : 1,
                    y: 0,
                    x: magnetHit ? [0, -14] : 0,
                  }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={probing ? springs.bouncy : springs.snappy}
                  className={`hash-entry ${probing ? "probing" : ""} ${magnetHit ? "magnet-hit" : ""}`}
                >
                  <span className="hash-key">{key}</span>
                  <span className="hash-arrow">→</span>
                  <span className="hash-idx">{idx}</span>
                  {magnetHit && <ImpactBurst active tone="accent" glow />}
                  {writing && <Ripple active tone="accent" />}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {state.probeActive &&
            state.lookingUp !== null &&
            state.map[String(state.lookingUp)] === undefined && (
              <motion.div
                className="hash-ghost"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={springs.soft}
              >
                looking for {state.lookingUp}…
              </motion.div>
            )}
        </div>
        {state.probeActive && (
          <motion.div
            className="probe-beam"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
          />
        )}
      </motion.div>
    </div>
  );
}

export const TwoSumViz = memo(TwoSumVizImpl);
