"use client";

import { memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { KthLargestState } from "@/lib/problems/kth-largest-element-in-an-array";
import { springs, celebrate, flyArc, vortexIn, floatIdle } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Confetti } from "@/components/viz/Confetti";

const W = 340;
const LEVEL_H = 62;
const TOP = 26;
const NODE_R = 18;

function nodePos(i: number) {
  const depth = Math.floor(Math.log2(i + 1));
  const levelStart = (1 << depth) - 1;
  const slot = i - levelStart;
  const slotsInLevel = 1 << depth;
  const x = (slot + 0.5) * (W / slotsInLevel);
  const y = TOP + depth * LEVEL_H;
  return { x, y, depth };
}

function KthLargestVizImpl({ state }: { state: KthLargestState }) {
  const reduced = useReducedMotion();
  const { heap } = state;
  const positions = heap.map((_, i) => nodePos(i));
  const maxDepth = heap.length ? Math.floor(Math.log2(heap.length)) : 0;
  const H = TOP + (maxDepth + 1) * LEVEL_H + 10;

  const parent = (i: number) => Math.floor((i - 1) / 2);

  return (
    <div className="kthlargest-viz">
      <VizLegend
        items={[
          { label: "Heap node", swatch: "structure" },
          { label: "Active (sifting)", swatch: "current" },
          { label: "Root = kth largest", swatch: "result" },
          { label: "Evicted", swatch: "miss" },
        ]}
      />

      <div className="kthlargest-meta">
        <span className="meta-pill">
          k <strong>{state.k}</strong>
        </span>
        <span className="meta-pill">
          size <strong>{heap.length}</strong>
        </span>
        {state.currentNum !== null && (
          <motion.span
            className="meta-pill accent"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={springs.snappy}
            key={`num-${state.currentNum}-${heap.length}`}
          >
            inserting <strong>{state.currentNum}</strong>
          </motion.span>
        )}
        {state.done && state.result !== null && (
          <motion.span
            className="meta-pill success"
            variants={celebrate}
            initial="idle"
            animate="hit"
            key={`res-${state.result}`}
          >
            kth largest = <strong>{state.result}</strong>
          </motion.span>
        )}
      </div>

      <div className="kthlargest-stage">
        <motion.svg
          className="kthlargest-svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Min-heap tree"
          animate={reduced ? undefined : floatIdle}
        >
          {heap.map((_, i) => {
            if (i === 0) return null;
            const p = parent(i);
            const a = positions[p];
            const b = positions[i];
            const swapActive =
              state.swapPair !== null &&
              (state.swapPair[0] === i || state.swapPair[1] === i);
            return (
              <motion.line
                key={`e-${i}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={swapActive ? "var(--accent)" : "var(--white-22)"}
                strokeWidth={swapActive ? 2.6 : 1.4}
                animate={{
                  stroke: swapActive ? "var(--accent)" : "var(--white-22)",
                  strokeWidth: swapActive ? 2.6 : 1.4,
                }}
                transition={springs.soft}
              />
            );
          })}

          {heap.map((v, i) => {
            const pos = positions[i];
            const isActive = state.activeIndex === i;
            const isRoot = i === 0;
            const isResult = state.done && isRoot;
            return (
              <g key={`n-${i}`}>
                {isActive && (
                  <motion.circle
                    cx={pos.x}
                    cy={pos.y}
                    r={NODE_R + 6}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    initial={{ opacity: 0.7, scale: 0.6 }}
                    animate={{ opacity: 0, scale: 1.4 }}
                    transition={{ duration: 0.7, repeat: Infinity }}
                    style={{ transformOrigin: `${pos.x}px ${pos.y}px` }}
                  />
                )}
                <motion.circle
                  cx={pos.x}
                  cy={pos.y}
                  r={NODE_R}
                  fill={
                    isResult
                      ? "var(--success)"
                      : isActive
                        ? "var(--accent)"
                        : isRoot
                          ? "var(--teal-deep)"
                          : "var(--structure)"
                  }
                  stroke={isResult || isActive ? "var(--node-ring)" : "var(--white-35)"}
                  strokeWidth={isResult || isActive ? 2.4 : 1.5}
                  animate={{ scale: isActive || isResult ? 1.12 : 1 }}
                  transition={springs.bouncy}
                  style={{ transformOrigin: `${pos.x}px ${pos.y}px` }}
                />
                <text
                  x={pos.x}
                  y={pos.y + 5}
                  textAnchor="middle"
                  fill={isActive || isResult ? "var(--on-accent)" : "var(--ink-bright)"}
                  fontSize={13}
                  fontWeight={600}
                  fontFamily="var(--font-display), Georgia, serif"
                >
                  {v}
                </text>
              </g>
            );
          })}

          <AnimatePresence>
            {state.evicted !== null && (
              <motion.g
                key={`evict-${state.evicted}-${heap.length}`}
                initial={flyArc.initial}
                animate={flyArc.animate}
                exit={{ opacity: 0 }}
              >
                <circle
                  cx={W / 2}
                  cy={TOP}
                  r={NODE_R - 2}
                  fill="var(--danger)"
                  stroke="var(--danger-light)"
                  strokeWidth={1.5}
                />
                <text
                  x={W / 2}
                  y={TOP + 4}
                  textAnchor="middle"
                  fill="var(--ink-bright)"
                  fontSize={12}
                  fontWeight={600}
                  fontFamily="var(--font-display), Georgia, serif"
                >
                  {state.evicted}
                </text>
                <text
                  x={W / 2}
                  y={TOP - 14}
                  textAnchor="middle"
                  className="kthlargest-evict-label"
                >
                  evicted
                </text>
              </motion.g>
            )}
          </AnimatePresence>
        </motion.svg>

        {state.done && <Confetti active className="kthlargest-confetti" />}
      </div>

      <div className="kthlargest-heap-array">
        <span className="meta-pill">heap array</span>
        <div className="kthlargest-arr-row">
          <AnimatePresence mode="popLayout">
            {heap.length === 0 && (
              <motion.span
                key="empty"
                className="hash-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                []
              </motion.span>
            )}
            {heap.map((v, i) => (
              <motion.span
                key={`ha-${i}-${v}`}
                className={`kthlargest-arr-cell ${state.activeIndex === i ? "active" : ""} ${
                  i === 0 ? "root" : ""
                }`}
                layout
                variants={vortexIn}
                initial={reduced ? { opacity: 0 } : "initial"}
                animate="animate"
                exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                transition={springs.snappy}
              >
                {v}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export const KthLargestViz = memo(KthLargestVizImpl);
