"use client";

import { memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { MinStackState } from "@/lib/problems/min-stack";
import { springs, gravityDrop, opGlow, floatIdle, heartbeat, elasticIn, staggered } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Confetti } from "@/components/viz/Confetti";

function MinStackVizImpl({ state }: { state: MinStackState }) {
  const reduced = useReducedMotion();
  const { vals, mins } = state;
  const sentinel = mins[0];
  const minsVisible = mins.slice(1); // exclude sentinel from the "real" min entries display

  const ejectExit = {
    opacity: 0,
    y: -70,
    x: 80,
    scale: 0.6,
    rotate: 18,
    transition: { duration: 0.5, ease: "easeOut" as const },
  };

  return (
    <div className="minstack-viz">
      <VizLegend
        items={[
          { label: "vals stack", swatch: "structure" },
          { label: "mins stack (running min)", swatch: "current" },
          { label: "Current min", swatch: "result" },
          { label: "Just pushed", swatch: "visited" },
        ]}
      />

      <div className="minstack-meta">
        <span className="meta-pill">
          op <strong>{state.activeOp ?? "—"}</strong>
        </span>
        <span className="meta-pill">
          top <strong>{state.topValue ?? "∅"}</strong>
        </span>
        <motion.span
          className="meta-pill success"
          layout
          animate={reduced ? undefined : heartbeat}
          key={`min-${state.currentMin}`}
        >
          min <strong>{state.currentMin ?? "∞"}</strong>
        </motion.span>
        {state.resultValue !== null && (
          <motion.span
            className="meta-pill accent"
            variants={elasticIn}
            initial={reduced ? { opacity: 0 } : "initial"}
            animate="animate"
            key={`res-${state.resultValue}-${state.activeOp}`}
          >
            → <strong>{state.resultValue}</strong>
          </motion.span>
        )}
      </div>

      <div className="minstack-columns">
        <div className="stack-column minstack-col">
          <h4>vals</h4>
          <motion.div
            className="minstack-frame"
            animate={reduced ? undefined : floatIdle}
          >
            <AnimatePresence mode="popLayout">
              {vals.length === 0 && (
                <motion.span
                  key="vals-empty"
                  className="stack-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  empty
                </motion.span>
              )}
              {vals.map((v, depth) => (
                <motion.div
                  key={`v-${depth}`}
                  className={`minstack-item vals-item ${state.justPushed && depth === vals.length - 1 ? "fresh" : ""}`}
                  layout
                  variants={gravityDrop}
                  initial="initial"
                  animate="animate"
                  exit={ejectExit}
                  transition={springs.bouncy}
                >
                  {v}
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>

        <div className="stack-column minstack-col">
          <h4>mins (running min)</h4>
          <motion.div
            className="minstack-frame"
            animate={reduced ? undefined : staggered(floatIdle, 1, 0.4)}
          >
            <AnimatePresence mode="popLayout">
              {minsVisible.length === 0 && (
                <motion.span
                  key="mins-empty"
                  className="stack-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  empty
                </motion.span>
              )}
              {minsVisible.map((m, depth) => {
                const isTop = depth === minsVisible.length - 1;
                const glow = isTop && state.glowMin;
                return (
                  <motion.div
                    key={`m-${depth}`}
                    className={`minstack-item mins-item ${isTop ? "top" : ""}`}
                    layout
                    variants={gravityDrop}
                    initial="initial"
                    animate="animate"
                    exit={ejectExit}
                    transition={springs.bouncy}
                    style={glow ? { boxShadow: opGlow("success") } : undefined}
                  >
                    {m}
                  </motion.div>
                );
              })}
              <div className="minstack-sentinel" key="sentinel">
                ∞ <span className="minstack-sentinel-label">sentinel</span>
              </div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <div className="minstack-ops-trail">
        {state.ops.map((op, i) => (
          <span
            key={i}
            className={`minstack-op-chip ${op === state.activeOp ? "active" : ""}`}
          >
            {op}
          </span>
        ))}
      </div>

      {state.done && <Confetti active className="minstack-confetti" />}
    </div>
  );
}

export const MinStackViz = memo(MinStackVizImpl);
