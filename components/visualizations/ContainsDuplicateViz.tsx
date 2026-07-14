"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ContainsDuplicateState } from "@/lib/problems/contains-duplicate";
import { springs, shake, gravityDrop } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Ripple } from "@/components/viz/Ripple";
import { Confetti } from "@/components/viz/Confetti";

function ContainsDuplicateVizImpl({ state }: { state: ContainsDuplicateState }) {
  const isHit = state.lookupResult === "hit";
  const isMiss = state.lookupResult === "miss";
  const collisionIdx =
    state.duplicateIndices !== null ? state.duplicateIndices[1] : null;

  return (
    <div className="containsdup-viz">
      <VizLegend
        items={[
          { label: "Current", swatch: "current" },
          { label: "In set", swatch: "structure" },
          { label: "Duplicate", swatch: "result" },
          { label: "Miss", swatch: "miss" },
        ]}
      />

      <div className="containsdup-meta">
        <span className="meta-pill">
          seen size <strong>{state.seen.length}</strong>
        </span>
        {isHit && (
          <motion.span
            className="meta-pill success"
            variants={shake}
            initial="idle"
            animate="hit"
          >
            DUPLICATE
          </motion.span>
        )}
        {isMiss && (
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
            const isDup =
              state.duplicateIndices !== null && state.duplicateIndices.includes(i);
            return (
              <div key={i} className="array-cell-wrap">
                <motion.div
                  layout
                  className={`array-cell ${isCurrent ? "current" : ""} ${isDup ? "dup" : ""}`}
                  animate={{
                    scale: isCurrent ? 1.12 : 1,
                    y: isCurrent ? -8 : 0,
                  }}
                  transition={springs.bouncy}
                >
                  <motion.div
                    className="cell-shake-inner"
                    variants={shake}
                    initial="idle"
                    animate={i === collisionIdx ? "hit" : "idle"}
                  >
                    <span className="cell-index">{i}</span>
                    <span className="cell-value">{n}</span>
                  </motion.div>
                  {isDup && <Ripple active tone="success" />}
                </motion.div>
                {isCurrent && (
                  <motion.div
                    className="array-pointer"
                    layoutId="cdup-pointer"
                    transition={springs.snappy}
                  >
                    ▲
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
        {state.foundDuplicate && <Confetti active className="containsdup-confetti" />}
      </div>

      <motion.div
        className="set-card"
        variants={shake}
        animate={isHit ? "hit" : "idle"}
      >
        <div className="set-head">
          <h4>Hash set</h4>
          <span className="set-sub">values bloom in as they are seen</span>
        </div>
        <div className="set-bloom">
          <AnimatePresence mode="popLayout">
            {state.seen.length === 0 && (
              <motion.span
                key="empty"
                className="set-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                empty
              </motion.span>
            )}
            {state.seen.map((v, i) => {
              const probing = state.current === v && isMiss;
              const collision = state.current === v && isHit;
              return (
                <motion.div
                  key={`seen-${i}-${v}`}
                  layout
                  variants={gravityDrop}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={springs.bouncy}
                  className={`set-chip ${collision ? "collide" : ""} ${probing ? "probe" : ""}`}
                >
                  {v}
                  {collision && <Ripple active tone="success" />}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {isHit && state.current !== null && (
            <motion.div
              className="set-ghost"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={springs.soft}
            >
              ← {state.current} already here
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export const ContainsDuplicateViz = memo(ContainsDuplicateVizImpl);
