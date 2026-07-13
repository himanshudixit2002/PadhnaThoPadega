"use client";

import { memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { kineticPop, ripple, celebrate, cometPath, staggered, opGlow } from "@/lib/motion";

type Cell = [number, number];

type DPGridProps = {
  /** DP table values; pass a single row for 1D DP. null = not yet computed. */
  values: (number | string | null)[][];
  /** Cell currently being written. */
  current?: Cell | null;
  /** Source cells the current value derives from — highlighted + comet tokens. */
  fromCells?: Cell[];
  /** Final answer cell — gets the celebrate stamp. */
  answer?: Cell | null;
  rowLabels?: string[];
  colLabels?: string[];
  /** Approx cell pitch in px (cell + gap), used to aim comet tokens. */
  cellPitch?: number;
  ariaLabel?: string;
};

const sameCell = (a: Cell | null | undefined, r: number, c: number) =>
  !!a && a[0] === r && a[1] === c;

/** DP table (1D/2D): write ripple + kinetic values, source comets, answer stamp. */
function DPGridImpl({
  values,
  current,
  fromCells = [],
  answer,
  rowLabels,
  colLabels,
  cellPitch = 50,
  ariaLabel,
}: DPGridProps) {
  const reduced = useReducedMotion();
  const rows = values.length;
  const cols = rows > 0 ? values[0].length : 0;
  if (rows === 0 || cols === 0) return null;

  const isFrom = (r: number, c: number) =>
    fromCells.some(([fr, fc]) => fr === r && fc === c);

  return (
    <div className="viz-dp-grid" aria-label={ariaLabel ?? "DP table"}>
      {colLabels && (
        <div
          className="viz-dp-col-labels"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {colLabels.slice(0, cols).map((l, c) => (
            <span key={c}>{l}</span>
          ))}
        </div>
      )}
      <div className="viz-dp-body">
        {rowLabels && (
          <div className="viz-dp-row-labels">
            {rowLabels.slice(0, rows).map((l, r) => (
              <span key={r}>{l}</span>
            ))}
          </div>
        )}
        <div
          className="viz-dp-cells"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {values.map((row, r) =>
            row.map((v, c) => {
              const isCurrent = sameCell(current, r, c);
              const isAnswer = sameCell(answer, r, c);
              const from = isFrom(r, c);
              return (
                <motion.div
                  key={`${r}-${c}`}
                  className={`viz-dp-cell ${v === null ? "empty" : "filled"} ${isCurrent ? "current" : ""} ${from ? "from" : ""} ${isAnswer ? "answer" : ""}`}
                  variants={celebrate}
                  animate={isAnswer && !reduced ? "hit" : "idle"}
                  style={
                    isAnswer
                      ? { boxShadow: opGlow("success") }
                      : isCurrent
                        ? { boxShadow: opGlow("write") }
                        : undefined
                  }
                >
                  <AnimatePresence mode="popLayout">
                    {v !== null && (
                      <motion.span
                        key={`v-${v}`}
                        className="viz-dp-value"
                        variants={kineticPop}
                        initial={reduced ? false : "initial"}
                        animate="animate"
                        exit={{ opacity: 0 }}
                      >
                        {v}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isCurrent && !reduced && (
                    <motion.span
                      key={`rip-${r}-${c}`}
                      className="viz-dp-write-ripple"
                      variants={ripple}
                      initial="initial"
                      animate="hit"
                      aria-hidden
                    />
                  )}
                  {isCurrent &&
                    !reduced &&
                    fromCells.map(([fr, fc], i) => {
                      const dx = (fc - c) * cellPitch;
                      const dy = (fr - r) * cellPitch;
                      return (
                        <motion.span
                          key={`comet-${fr}-${fc}-${i}`}
                          className="viz-dp-comet"
                          initial={{ x: dx, y: dy, opacity: 0.9, scale: 0.7 }}
                          animate={staggered(
                            cometPath(
                              [
                                { x: dx, y: dy },
                                { x: dx * 0.4, y: dy * 0.4 - 8 },
                                { x: 0, y: 0 },
                              ],
                              0.55,
                            ),
                            i,
                            0.08,
                          )}
                          aria-hidden
                        />
                      );
                    })}
                  {isAnswer && <span className="viz-dp-answer-stamp">answer</span>}
                </motion.div>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
}

export const DPGrid = memo(DPGridImpl);
