"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ReverseLinkedListState } from "@/lib/problems/reverse-linked-list";
import { springs } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Confetti } from "@/components/viz/Confetti";
import { PanZoomContainer } from "@/components/viz/PanZoomContainer";

const NODE_W = 64;
const GAP = 28;
const UNIT = NODE_W + GAP;
const ROW_Y = 70;

function ReverseLinkedListVizImpl({ state }: { state: ReverseLinkedListState }) {
  const { values, next } = state;
  const n = values.length;
  const W = n * UNIT + 40;

  const cx = (i: number) => 20 + i * UNIT + NODE_W / 2;

  const arrowPath = (from: number, to: number) => {
    const x1 = cx(from);
    const x2 = cx(to);
    const y = ROW_Y + 28;
    if (to < from) {
      // backward arrow — curve below
      const midX = (x1 + x2) / 2;
      const dip = 40;
      return `M ${x1} ${y} C ${x1} ${y + dip}, ${x2} ${y + dip}, ${x2} ${y}`;
    }
    // forward arrow — slight curve above
    const midX = (x1 + x2) / 2;
    const lift = -22;
    return `M ${x1} ${y} C ${x1} ${y + lift}, ${x2} ${y + lift}, ${x2} ${y}`;
  };

  return (
    <div className="revlist-viz">
      <VizLegend
        items={[
          { label: "curr", swatch: "current" },
          { label: "prev", swatch: "structure" },
          { label: "head", swatch: "result" },
          { label: "Reversed", swatch: "visited" },
        ]}
      />

      <div className="revlist-meta">
        <span className="meta-pill accent">
          curr <strong>{state.curr === null ? "null" : `node ${state.curr}`}</strong>
        </span>
        <span className="meta-pill">
          prev <strong>{state.prev === null ? "null" : `node ${state.prev}`}</strong>
        </span>
        <motion.span
          className="meta-pill success"
          layout
          transition={springs.snappy}
          key={`head-${state.head}`}
        >
          head <strong>{state.head === null ? "null" : `node ${state.head}`}</strong>
        </motion.span>
      </div>

      <div className="revlist-stage">
        <PanZoomContainer className="revlist-wrap">
        <svg className="revlist-svg" viewBox={`0 0 ${W} 150`} role="img" aria-label="Linked list with reversing pointers">
          <defs>
            <marker id="rev-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent)" />
            </marker>
            <marker id="rev-arrow-back" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--success)" />
            </marker>
          </defs>

          {Object.entries(next).map(([k, target]) => {
            const from = Number(k);
            if (target === null) return null;
            const backward = target < from;
            const justRewired = state.rewiredJustNow === from;
            return (
              <motion.path
                key={`a-${from}`}
                className={`revlist-arrow ${backward ? "backward" : "forward"} ${justRewired ? "fresh" : ""}`}
                d={arrowPath(from, target as number)}
                fill="none"
                stroke={backward ? "var(--success)" : "var(--accent)"}
                strokeWidth={2}
                opacity={justRewired ? 0 : 1}
                markerEnd={backward ? "url(#rev-arrow-back)" : "url(#rev-arrow)"}
                initial={justRewired ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={justRewired ? springs.heavy : { duration: 0.2 }}
              />
            );
          })}

          {values.map((v, i) => {
            const isCurr = state.curr === i;
            const isPrev = state.prev === i;
            const isReversed = state.reversedIds.includes(i) || (state.done && i === state.head);
            const isHead = state.head === i && state.done;
            const justRewired = state.rewiredJustNow === i;
            return (
              <g key={i}>
                {justRewired && (
                  <motion.circle
                    key={`rw-burst-${i}`}
                    cx={cx(i)}
                    cy={ROW_Y + 28}
                    r={NODE_W / 2}
                    fill="none"
                    stroke="var(--success)"
                    strokeWidth={3}
                    initial={{ scale: 0.6, opacity: 0.95 }}
                    animate={{ scale: 2.2, opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    style={{ transformOrigin: `${cx(i)}px ${ROW_Y + 28}px` }}
                  />
                )}
                <motion.rect
                  className={`revlist-node ${isReversed ? "reversed" : ""} ${isHead ? "head" : ""}`}
                  x={cx(i) - NODE_W / 2}
                  y={ROW_Y}
                  width={NODE_W}
                  height={56}
                  rx={12}
                  initial={false}
                  animate={{
                    scale: isCurr || isHead ? 1.08 : 1,
                  }}
                  style={{
                    transformOrigin: `${cx(i)}px ${ROW_Y + 28}px`,
                  }}
                  transition={springs.bouncy}
                  fill="var(--node-fill)"
                  stroke={isReversed ? "var(--success)" : isCurr ? "var(--accent)" : "var(--line-strong)"}
                  strokeWidth={isReversed || isCurr ? 2 : 1}
                />
                <text
                  className="revlist-node-val"
                  x={cx(i)}
                  y={ROW_Y + 34}
                  textAnchor="middle"
                >
                  {v}
                </text>
                <text
                  className="revlist-node-id"
                  x={cx(i)}
                  y={ROW_Y - 8}
                  textAnchor="middle"
                >
                  {i}
                </text>
                {isCurr && (
                  <motion.text
                    className="revlist-pointer curr"
                    x={cx(i)}
                    y={ROW_Y + 78}
                    textAnchor="middle"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springs.snappy}
                  >
                    curr
                  </motion.text>
                )}
                {isPrev && (
                  <motion.text
                    className="revlist-pointer prev"
                    x={cx(i)}
                    y={ROW_Y - 24}
                    textAnchor="middle"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springs.snappy}
                  >
                    prev
                  </motion.text>
                )}
                {isHead && (
                  <motion.g
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springs.bouncy}
                  >
                    <text
                      className="revlist-crown"
                      x={cx(i)}
                      y={ROW_Y - 38}
                      textAnchor="middle"
                    >
                      ♛ head
                    </text>
                  </motion.g>
                )}
              </g>
            );
          })}
        </svg>
        </PanZoomContainer>

        <AnimatePresence>
          {state.rewiredJustNow !== null && (
            <motion.span
              className="revlist-rewire-label"
              key={`rw-${state.rewiredJustNow}`}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={springs.snappy}
            >
              ↺ rewired
            </motion.span>
          )}
        </AnimatePresence>

        {state.done && <Confetti active className="revlist-confetti" />}
      </div>
    </div>
  );
}

export const ReverseLinkedListViz = memo(ReverseLinkedListVizImpl);
