"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import type { ValidAnagramState } from "@/lib/problems/valid-anagram";
import { springs, shake, celebrate } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Confetti } from "@/components/viz/Confetti";
import { ImpactBurst } from "@/components/viz/ImpactBurst";
import { ParticleTrail } from "@/components/viz/ParticleTrail";

const MAX_H = 130;

function ValidAnagramVizImpl({ state }: { state: ValidAnagramState }) {
  const chars = Array.from(
    new Set([...Object.keys(state.sFreq), ...Object.keys(state.tFreq)])
  ).sort();
  const maxCount = Math.max(1, ...chars.map((c) => Math.max(state.sFreq[c] ?? 0, state.tFreq[c] ?? 0)));

  const phaseLabel =
    state.phase === "build-s"
      ? "counting s →"
      : state.phase === "build-t"
        ? "counting t →"
        : state.phase === "compare"
          ? "comparing counts"
          : state.phase === "done"
            ? state.isAnagram ? "anagram ✓" : "not anagram"
            : "length check";

  return (
    <div className="anagram-viz">
      <VizLegend
        items={[
          { label: "s count", swatch: "structure" },
          { label: "t count", swatch: "current" },
          { label: "Match", swatch: "result" },
          { label: "Mismatch", swatch: "miss" },
        ]}
      />

      <div className="anagram-meta">
        <span className="meta-pill">
          phase <strong>{phaseLabel}</strong>
        </span>
        {state.phase === "done" && (
          <motion.span
            className={`meta-pill ${state.isAnagram ? "success" : "danger"}`}
            variants={celebrate}
            initial="idle"
            animate="hit"
            key={`result-${state.isAnagram}`}
          >
            {state.isAnagram ? "TRUE" : "FALSE"}
          </motion.span>
        )}
      </div>

      <div className="anagram-strings">
        <div className="anagram-string">
          <span className="anagram-string-label">s</span>
          <div className="string-row">
            {state.s.split("").map((c, i) => (
              <motion.span
                key={i}
                className={`string-char ${state.sIndex === i ? "active" : ""}`}
                animate={{ scale: state.sIndex === i ? 1.12 : 1 }}
                transition={springs.snappy}
              >
                {c}
              </motion.span>
            ))}
          </div>
        </div>
        <div className="anagram-string">
          <span className="anagram-string-label">t</span>
          <div className="string-row">
            {state.t.split("").map((c, i) => (
              <motion.span
                key={i}
                className={`string-char ${state.tIndex === i ? "active" : ""}`}
                animate={{ scale: state.tIndex === i ? 1.12 : 1 }}
                transition={springs.snappy}
              >
                {c}
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      <div className="anagram-histograms">
        {chars.length === 0 && <p className="anagram-empty">no letters counted yet</p>}
        {chars.map((c) => {
          const sv = state.sFreq[c] ?? 0;
          const tv = state.tFreq[c] ?? 0;
          const isMismatch = state.mismatchChar === c;
          const isMatch = state.matchedChar === c;
          const isCurrent = state.currentChar === c;
          const flowing = state.phase === "build-t" && state.currentChar === c;
          const settled = state.done && state.isAnagram;
          return (
            <div key={c} className={`anagram-col ${isCurrent ? "current" : ""}`}>
              <div className="anagram-bars">
                <motion.div
                  className={`anagram-bar s-bar ${isMismatch ? "mismatch" : ""}`}
                  animate={{ height: `${(sv / maxCount) * MAX_H}px` }}
                  transition={springs.bouncy}
                >
                  <motion.div
                    className="anagram-bar-inner"
                    variants={isMismatch ? shake : settled ? celebrate : undefined}
                    initial="idle"
                    animate={isMismatch || settled ? "hit" : "idle"}
                  >
                    <span className="anagram-bar-val">{sv}</span>
                  </motion.div>
                </motion.div>
                {flowing && (
                  <ParticleTrail
                    active
                    count={5}
                    tone="var(--accent)"
                    spread={26}
                    className="anagram-flow"
                  />
                )}
                <motion.div
                  className={`anagram-bar t-bar ${isMismatch ? "mismatch" : ""}`}
                  animate={{ height: `${(tv / maxCount) * MAX_H}px` }}
                  transition={springs.bouncy}
                >
                  <motion.div
                    className="anagram-bar-inner"
                    variants={isMismatch ? shake : settled ? celebrate : undefined}
                    initial="idle"
                    animate={isMismatch || settled ? "hit" : "idle"}
                  >
                    <span className="anagram-bar-val">{tv}</span>
                  </motion.div>
                </motion.div>
              </div>
              <div className={`anagram-col-label ${isMatch ? "match" : ""} ${isMismatch ? "mismatch" : ""}`}>
                {c}
              </div>
              {/* Per-column flourish: burst on match/mismatch, confetti on match */}
              <div className="anagram-col-flourish" aria-hidden>
                {isMismatch && <ImpactBurst active tone="danger" glow />}
                {isMatch && <ImpactBurst active tone="success" glow />}
                {isMatch && <Confetti active count={10} className="anagram-col-confetti" />}
              </div>
            </div>
          );
        })}
      </div>

      {state.done && state.isAnagram && <Confetti active className="anagram-confetti" />}
    </div>
  );
}

export const ValidAnagramViz = memo(ValidAnagramVizImpl);
