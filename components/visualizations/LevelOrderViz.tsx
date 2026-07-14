"use client";

import { memo, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { LevelOrderState } from "@/lib/problems/binary-tree-level-order";
import { springs, shockwave, kineticPop, floatIdle, elasticIn } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { ImpactBurst } from "@/components/viz/ImpactBurst";
import { Confetti } from "@/components/viz/Confetti";

function LevelOrderVizImpl({ state }: { state: LevelOrderState }) {
  const reduced = useReducedMotion();
  const byId = Object.fromEntries(state.nodes.map((n) => [n.id, n]));
  const levelYs = [40, 120, 200];

  const ys = useMemo(
    () => [...new Set(state.nodes.map((n) => n.y))].sort((a, b) => a - b),
    [state.nodes],
  );
  const levelCount = ys.length;
  const depthOf = (y: number) => ys.indexOf(y);
  const finalEmitted = state.result.length === levelCount && levelCount > 0;

  return (
    <div className="levelorder-viz">
      <VizLegend
        items={[
          { label: "Current", swatch: "current" },
          { label: "Visited level", swatch: "visited" },
          { label: "In queue", swatch: "structure" },
          { label: "Result", swatch: "result" },
        ]}
      />

      <motion.span
        key={`level-${state.level}`}
        className="level-kinetic"
        variants={kineticPop}
        initial="initial"
        animate="animate"
      >
        LEVEL {state.level + 1}
      </motion.span>

      <svg viewBox="0 0 400 240" className="tree-svg" role="img" aria-label="Binary tree">
        {levelYs.map((y, i) => (
          <motion.rect
            key={y}
            x={20}
            y={y - 28}
            width={360}
            height={56}
            rx={10}
            animate={{
              fill:
                state.level === i
                  ? "var(--accent-glow)"
                  : "var(--grid-line)",
              stroke:
                state.level === i
                  ? "var(--accent-line-soft)"
                  : "transparent",
            }}
            stroke={
              state.level === i ? "var(--accent-line-soft)" : "transparent"
            }
            fill={state.level === i ? "var(--accent-glow)" : "var(--grid-line)"}
            transition={springs.soft}
          />
        ))}

        {state.edges.map(([from, to]) => {
          const a = byId[from];
          const b = byId[to];
          const active =
            state.visitingLevel.includes(from) ||
            state.visitingLevel.includes(to) ||
            state.current === from ||
            state.current === to ||
            state.pulseIds.includes(to);
          return (
            <motion.line
              key={`${from}-${to}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={active ? "var(--accent)" : "var(--white-22)"}
              strokeWidth={active ? 2.8 : 1.5}
              initial={{ pathLength: 0.35 }}
              animate={{
                pathLength: active ? 1 : 0.35,
                stroke: active ? "var(--accent)" : "var(--white-22)",
                strokeWidth: active ? 2.8 : 1.5,
              }}
              transition={springs.soft}
            />
          );
        })}

        {state.nodes.map((node) => {
          const visiting = state.visitingLevel.includes(node.id);
          const current = state.current === node.id;
          const inQueue = state.queue.includes(node.id);
          const pulse = state.pulseIds.includes(node.id);
          const depth = depthOf(node.y);
          const depthScale = 1 - depth * 0.06;
          const depthOpacity = 1 - depth * 0.12;
          return (
            <g key={node.id}>
              {pulse && (
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={28}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  initial={{ opacity: 0.85, scale: 0.65 }}
                  animate={{ opacity: 0, scale: 1.4 }}
                  transition={{ duration: 0.85, repeat: Infinity }}
                  style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                />
              )}
              {current && (
                <motion.circle
                  key={`shock-${node.id}`}
                  cx={node.x}
                  cy={node.y}
                  r={22}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  variants={shockwave}
                  initial="initial"
                  animate="hit"
                  style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                />
              )}
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={22 * depthScale}
                fill={
                  current
                    ? "var(--accent)"
                    : visiting
                      ? "var(--teal-deep)"
                      : inQueue
                        ? "var(--structure)"
                        : "var(--node-fill)"
                }
                stroke={
                  current || visiting || pulse
                    ? "var(--node-ring)"
                    : "var(--white-35)"
                }
                strokeWidth={2}
                opacity={current ? 1 : depthOpacity}
                animate={{
                  scale: current ? 1.16 : pulse ? 1.06 : 1,
                  opacity: current ? 1 : depthOpacity,
                }}
                transition={springs.bouncy}
                style={{ transformOrigin: `${node.x}px ${node.y}px` }}
              />
              <text
                x={node.x}
                y={node.y + 5}
                textAnchor="middle"
                fill={current ? "var(--on-accent)" : "var(--ink-bright)"}
                fontSize={14}
                fontWeight={600}
                fontFamily="var(--font-display), Georgia, serif"
              >
                {node.val}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="bfs-panels">
        <div>
          <h4>Queue · magnet rail</h4>
          <div className="queue-row">
            <AnimatePresence mode="popLayout">
              {state.queue.length === 0 ? (
                <motion.span
                  key="empty"
                  className="hash-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  empty
                </motion.span>
              ) : (
                state.queue.map((id, qi) => (
                  <motion.span
                    key={id}
                    layout
                    className="queue-chip magnet"
                    initial={{ opacity: 0, x: -18, scale: 0.7 }}
                    animate={
                      reduced
                        ? { opacity: 1, x: 0, scale: 1 }
                        : {
                            opacity: 1,
                            x: 0,
                            scale: 1,
                            y: floatIdle.y,
                            // Chips levitate on a loop; the entrance settles once.
                            transition: {
                              y: { ...floatIdle.transition, delay: qi * 0.15 },
                              opacity: springs.bouncy,
                              x: springs.bouncy,
                              scale: springs.bouncy,
                            },
                          }
                    }
                    exit={{ opacity: 0, x: 30, y: -24, rotate: 12, scale: 0.7 }}
                    transition={springs.bouncy}
                  >
                    {byId[id].val}
                  </motion.span>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
        <div>
          <h4>Result · eject lane</h4>
          <div className="result-levels">
            <AnimatePresence>
              {state.result.length === 0 ? (
                <span className="hash-empty">[]</span>
              ) : (
                state.result.map((level, i) => (
                  <motion.div
                    key={i}
                    className="result-level eject"
                    variants={elasticIn}
                    initial={reduced ? { opacity: 0 } : "initial"}
                    animate="animate"
                  >
                    L{i}: [{level.join(", ")}]
                    {i === state.result.length - 1 && state.current && (
                      <ImpactBurst active tone="accent" glow />
                    )}
                  </motion.div>
                ))
              )}
            </AnimatePresence>
            {finalEmitted && <Confetti active />}
          </div>
        </div>
      </div>
    </div>
  );
}

export const LevelOrderViz = memo(LevelOrderVizImpl);
