"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { LongestSubstringState } from "@/lib/problems/longest-substring-without-repeating-characters";
import { springs, kineticPop, celebrate, shake } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Ripple } from "@/components/viz/Ripple";
import { Confetti } from "@/components/viz/Confetti";

const CELL = 44;
const GAP = 6.4;
const UNIT = CELL + GAP;

function LongestSubstringVizImpl({ state }: { state: LongestSubstringState }) {
  const { s } = state;
  const chars = s.split("");
  const right = state.right;
  const inWindow = (i: number) => right !== null && i >= state.left && i <= right;
  const isBest = (i: number) => state.done && i >= state.bestLeft && i <= state.bestRight;

  const windowLeft = state.left * UNIT;
  const windowWidth =
    right !== null ? (right - state.left + 1) * UNIT - GAP : 0;

  return (
    <div className="longsub-viz">
      <VizLegend
        items={[
          { label: "In window", swatch: "current" },
          { label: "Repeat (contract)", swatch: "miss" },
          { label: "Best window", swatch: "result" },
          { label: "Right edge", swatch: "structure" },
        ]}
      />

      <div className="longsub-meta">
        <span className="meta-pill accent">
          left <strong>{state.left}</strong>
        </span>
        <span className="meta-pill">
          right <strong>{right ?? "—"}</strong>
        </span>
        <motion.span
          className="meta-pill accent"
          layout
          transition={springs.snappy}
          key={`best-${state.best}`}
        >
          best <strong>{state.best}</strong>
        </motion.span>
        {state.justUpdatedBest && (
          <motion.span
            className="meta-pill success"
            variants={celebrate}
            initial="idle"
            animate="hit"
            key={`newbest-${right}`}
          >
            NEW BEST
          </motion.span>
        )}
        {state.contracting && (
          <motion.span
            className="meta-pill danger"
            variants={shake}
            initial="idle"
            animate="hit"
            key={`contract-${right}`}
          >
            REPEAT
          </motion.span>
        )}
      </div>

      <div className="longsub-stage">
        <div className="string-row longsub-row">
          {chars.map((c, i) => {
            const inWin = inWindow(i);
            const isRight = right === i;
            const isRepeat = state.repeatChar === c && isRight;
            const best = isBest(i);
            return (
              <motion.div
                key={i}
                className={`string-char longsub-char ${inWin ? "in-window" : ""} ${isRepeat ? "repeat" : ""} ${best ? "best" : ""}`}
                animate={{ scale: isRight ? 1.14 : 1, y: isRight ? -8 : 0 }}
                transition={springs.bouncy}
              >
                {c}
                {isRepeat && <Ripple active tone="danger" />}
              </motion.div>
            );
          })}
        </div>

        <AnimatePresence>
          {right !== null && (
            <motion.div
              className="longsub-bracket"
              style={{ x: windowLeft, width: windowWidth }}
              initial={false}
              animate={{ x: windowLeft, width: windowWidth }}
              transition={springs.bouncy}
              aria-hidden
            />
          )}
        </AnimatePresence>

        {state.done && <Confetti active className="longsub-confetti" />}
      </div>

      <div className="longsub-beststrip">
        <span className="meta-pill">best window</span>
        <motion.span
          className="longsub-best-text"
          variants={kineticPop}
          initial="initial"
          animate="animate"
          key={`bestwin-${state.bestLeft}-${state.bestRight}`}
        >
          {state.best > 0 ? `"${s.slice(state.bestLeft, state.bestRight + 1)}"` : "∅"}
        </motion.span>
      </div>

      <div className="longsub-lastseen">
        <h4>last-seen map</h4>
        <div className="longsub-map">
          {Object.keys(state.lastSeen).length === 0 && (
            <span className="longsub-map-empty">empty</span>
          )}
          {Object.entries(state.lastSeen)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, v]) => (
              <motion.span
                key={k}
                className={`longsub-map-chip ${state.currentChar === k ? "active" : ""}`}
                layout
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={springs.snappy}
              >
                {k} → {v}
              </motion.span>
            ))}
        </div>
      </div>
    </div>
  );
}

export const LongestSubstringViz = memo(LongestSubstringVizImpl);
