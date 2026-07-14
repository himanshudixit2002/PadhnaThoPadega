"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ClimbingStairsState } from "@/lib/problems/climbing-stairs";
import { springs, kineticPop, celebrate } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { ImpactBurst } from "@/components/viz/ImpactBurst";
import { Ripple } from "@/components/viz/Ripple";
import { ParticleTrail } from "@/components/viz/ParticleTrail";
import { Confetti } from "@/components/viz/Confetti";

function ClimbingStairsVizImpl({ state }: { state: ClimbingStairsState }) {
  const answerRevealed =
    state.focusIndex === state.n && state.dp[state.n] !== null;
  const formulaTokens = state.formula ? state.formula.split(" ") : [];

  return (
    <div className="stairs-viz">
      <VizLegend
        items={[
          { label: "Focus", swatch: "current" },
          { label: "Source cells", swatch: "structure" },
          { label: "Filled", swatch: "visited" },
          { label: "Answer", swatch: "result" },
        ]}
      />

      <div className="staircase" aria-hidden>
        {Array.from({ length: state.n }, (_, i) => {
          const step = i + 1;
          const lit = step <= state.activeSteps;
          const focus = state.focusIndex === step;
          return (
            <motion.div
              key={step}
              className={`stair ${lit ? "lit" : ""} ${focus ? "focus" : ""}`}
              style={{
                width: `${30 + step * 12}%`,
                transformOrigin: "bottom center",
                backgroundColor: focus
                  ? "var(--accent)"
                  : lit
                    ? "var(--teal-deep)"
                    : "var(--white-08)",
              }}
              initial={false}
              animate={{
                backgroundColor: focus
                  ? "var(--accent)"
                  : lit
                    ? "var(--teal-deep)"
                    : "var(--white-08)",
                y: focus ? -5 : 0,
                scaleY: focus ? 0.92 : 1,
                boxShadow: focus
                  ? [
                      "0 10px 28px var(--accent-line)",
                      "0 10px 36px var(--accent-60)",
                      "0 10px 28px var(--accent-line)",
                    ]
                  : "0 0 0 0 transparent",
              }}
              transition={{
                backgroundColor: springs.bouncy,
                y: springs.bouncy,
                scaleY: springs.bouncy,
                delay: lit && !focus ? step * 0.03 : 0,
                boxShadow: focus
                  ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.2 },
              }}
            >
              <span>{step}</span>
            </motion.div>
          );
        })}
      </div>

      <div className="dp-row" aria-label="DP array">
        {state.dp.map((val, i) => {
          if (i === 0) return null;
          const focus = state.focusIndex === i;
          const from = state.fromLeft === i || state.fromRight === i;
          return (
            <motion.div
              key={i}
              className={`dp-cell ${focus ? "focus" : ""} ${from ? "from" : ""}`}
              animate={{ scale: focus ? 1.12 : 1 }}
              layout
              transition={springs.snappy}
            >
              <span className="dp-index">dp[{i}]</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={String(val)}
                  className="dp-value"
                  initial={{ opacity: 0, y: 10, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={springs.bouncy}
                >
                  {val ?? "—"}
                </motion.span>
              </AnimatePresence>
              {focus && val !== null && !state.flyingTokens && (
                <>
                  <ImpactBurst active tone="accent" glow />
                  <Ripple active tone="accent" />
                </>
              )}
              {answerRevealed && i === state.n && <Confetti active />}
            </motion.div>
          );
        })}
      </div>

      {state.flyingTokens && (
        <div className="dp-fly-row physics">
          {state.flyingTokens.map((idx, ti) => (
            <motion.span
              key={`${idx}-${ti}`}
              className="dp-fly-token"
              initial={{ opacity: 0, y: -18, x: ti === 0 ? -20 : 20, scale: 0.7 }}
              animate={{
                opacity: 1,
                y: [-18, -34, 0],
                x: 0,
                scale: [0.7, 1.1, 1],
              }}
              transition={{
                duration: 0.65,
                delay: ti * 0.12,
                ease: "easeOut",
              }}
            >
              {state.dp[idx]}
              <ParticleTrail
                active
                tone="var(--success)"
                spread={50}
                count={4}
                style={{ top: "16px", left: "-6px" }}
              />
            </motion.span>
          ))}
          <motion.span
            className="dp-fly-plus"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, ...springs.bouncy }}
          >
            +
          </motion.span>
          <motion.span
            className="dp-fly-target"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, ...springs.soft }}
          >
            → dp[{state.focusIndex}]
          </motion.span>
        </div>
      )}

      {state.formula && (
        <motion.p
          className="dp-formula"
          key={state.formula}
          initial="initial"
          animate="animate"
        >
          {formulaTokens.map((tok, i) => (
            <motion.span
              key={`${tok}-${i}`}
              className="dp-formula-term"
              variants={kineticPop}
              initial="initial"
              animate="animate"
              transition={{ ...springs.snappy, delay: i * 0.06 }}
              style={{ display: "inline-block" }}
            >
              {tok}
              {"\u00a0"}
            </motion.span>
          ))}
        </motion.p>
      )}

      {answerRevealed && (
        <motion.span
          className="dp-answer-stamp"
          variants={celebrate}
          initial="idle"
          animate="hit"
        >
          dp[{state.n}] = {state.dp[state.n]}
        </motion.span>
      )}
    </div>
  );
}

export const ClimbingStairsViz = memo(ClimbingStairsVizImpl);
