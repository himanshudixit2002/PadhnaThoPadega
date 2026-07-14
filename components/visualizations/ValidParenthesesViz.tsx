"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ValidParenthesesState } from "@/lib/problems/valid-parentheses";
import { springs, gravityDrop, celebrate, shake, tilt3D } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { ImpactBurst } from "@/components/viz/ImpactBurst";
import { Confetti } from "@/components/viz/Confetti";

function ValidParenthesesVizImpl({ state }: { state: ValidParenthesesState }) {
  const chars = state.s.split("");
  const mismatch = state.action === "mismatch";

  return (
    <div className="parens-viz">
      <VizLegend
        items={[
          { label: "Scanning", swatch: "current" },
          { label: "Seen", swatch: "visited" },
          { label: "On stack", swatch: "structure" },
          { label: "Matched", swatch: "result" },
        ]}
      />

      <div className="string-track">
        <div className="string-row" aria-label="Input string">
          {chars.map((c, i) => {
            const active = state.index === i;
            const seen = state.index !== null && i < state.index;
            return (
              <div key={i} className="string-char-wrap">
                <motion.span
                  className={`string-char ${active ? "active" : ""} ${seen ? "seen" : ""}`}
                  animate={{
                    scale: active ? 1.2 : 1,
                    y: active ? -12 : 0,
                  }}
                  transition={springs.bouncy}
                >
                  {c}
                </motion.span>
                {active && (
                  <motion.span
                    className="scan-cursor"
                    layoutId="scan-cursor"
                    transition={springs.snappy}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="stack-and-action">
        <div className="stack-column">
          <h4>Stack · gravity well</h4>
          <motion.div
            className="stack-frame"
            variants={shake}
            initial="idle"
            animate={mismatch ? "hit" : "idle"}
          >
            <AnimatePresence>
              {[...state.stack].reverse().map((item, revIdx) => {
                const idx = state.stack.length - 1 - revIdx;
                return (
                  <motion.div
                    key={`${item}-${idx}-${state.stack.length}`}
                    layout
                    variants={gravityDrop}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    whileHover={tilt3D.hit}
                    style={{ transformPerspective: 800 }}
                    className="stack-item tilt-3d"
                  >
                    {item}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {state.stack.length === 0 && (
              <span className="stack-empty">∅</span>
            )}
          </motion.div>
        </div>

        <div className="action-panel relative">
          <AnimatePresence mode="wait">
            {state.action === "push" && (
              <motion.div
                key="push"
                variants={gravityDrop}
                initial="initial"
                animate="animate"
                exit="exit"
                className="action-card push"
              >
                <span className="action-label">PUSH</span>
                <span className="action-big">{state.currentChar}</span>
                <span className="action-sub">falls onto stack</span>
              </motion.div>
            )}
            {state.action === "match" && state.matchedPair && (
              <motion.div
                key="match"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={springs.bouncy}
                className="action-card match"
              >
                <ImpactBurst active tone="success" glow />
                <span className="action-label">MATCH</span>
                <motion.span
                  className="action-big elastic-link"
                  animate={{ scaleX: [1, 1.08] }}
                  initial={{ scaleX: 1 }}
                  transition={{
                    ...springs.bouncy,
                    repeat: 3,
                    repeatType: "reverse",
                    repeatDelay: 0.08,
                  }}
                >
                  {state.matchedPair[0]}
                  <span className="match-link">⟷</span>
                  {state.matchedPair[1]}
                </motion.span>
                <span className="action-sub">elastic pop</span>
              </motion.div>
            )}
            {state.action === "done-valid" && (
              <motion.div
                key="ok"
                variants={celebrate}
                initial="idle"
                animate="hit"
                className="action-card valid-stamp"
              >
                <ImpactBurst active tone="success" glow />
                <Confetti active />
                VALID ✓
              </motion.div>
            )}
            {state.action === "idle" && (
              <motion.p
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="action-idle"
              >
                {state.currentChar
                  ? `Reading ${state.currentChar}…`
                  : "Waiting to scan…"}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export const ValidParenthesesViz = memo(ValidParenthesesVizImpl);
