"use client";

import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { MaxDepthState } from "@/lib/problems/maximum-depth-of-binary-tree";
import { springs, kineticPop, gravityDrop, drawOn } from "@/lib/motion";
import { VizLegend } from "@/components/viz/VizLegend";
import { Confetti } from "@/components/viz/Confetti";
import { PanZoomContainer } from "@/components/viz/PanZoomContainer";

function MaxDepthVizImpl({ state }: { state: MaxDepthState }) {
  const byId = Object.fromEntries(state.nodes.map((n) => [n.id, n]));

  return (
    <div className="maxdepth-viz">
      <VizLegend
        items={[
          { label: "Current node", swatch: "current" },
          { label: "Returning (depth ray)", swatch: "result" },
          { label: "On call stack", swatch: "structure" },
          { label: "Max depth", swatch: "visited" },
        ]}
      />

      <div className="maxdepth-meta">
        <motion.span
          className="meta-pill success maxdepth-badge"
          variants={kineticPop}
          initial="initial"
          animate="animate"
          key={`md-${state.maxDepth}`}
        >
          max depth <strong>{state.maxDepth}</strong>
        </motion.span>
        <span className="meta-pill">
          call stack <strong>{state.callStack.length}</strong>
        </span>
        {state.returnValue !== null && state.returning !== null && (
          <motion.span
            className="meta-pill accent"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={springs.snappy}
            key={`ret-${state.returning}-${state.returnValue}`}
          >
            node {byId[state.returning]?.val} → <strong>{state.returnValue}</strong>
          </motion.span>
        )}
      </div>

      <div className="maxdepth-body">
        <PanZoomContainer className="maxdepth-tree-wrap">
        <svg viewBox="0 0 400 260" className="tree-svg maxdepth-tree" role="img" aria-label="Binary tree with depth rays">
          {state.edges.map(([from, to]) => {
            const a = byId[from];
            const b = byId[to];
            const active =
              state.current === from ||
              state.current === to ||
              state.visiting === from ||
              state.visiting === to;
            return (
              <motion.line
                key={`${from}-${to}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={active ? "var(--accent)" : "var(--white-22)"}
                strokeWidth={active ? 2.6 : 1.4}
                {...(active ? drawOn(1) : { animate: { stroke: "var(--white-22)", strokeWidth: 1.4 } })}
              />
            );
          })}

          {state.rays.map((id) => {
            const node = byId[id];
            if (!node) return null;
            return (
              <motion.line
                key={`ray-${id}`}
                className="maxdepth-ray"
                x1={node.x}
                y1={node.y}
                x2={node.x}
                y2={250}
                opacity={0}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.5 }}
                transition={springs.heavy}
              />
            );
          })}

          {state.nodes.map((node) => {
            const current = state.current === node.id;
            const visiting = state.visiting === node.id;
            const returning = state.returning === node.id;
            const onStack = state.callStack.some((f) => f.id === node.id);
            const hasRay = state.rays.includes(node.id);
            return (
              <g key={node.id}>
                {current && (
                  <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r={26}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    initial={{ opacity: 0.8, scale: 0.6 }}
                    animate={{ opacity: 0, scale: 1.4 }}
                    transition={{ duration: 0.7, repeat: Infinity }}
                    style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                  />
                )}
                {/* Depth-ray burst: expanding ring when a node returns its depth */}
                {returning && (
                  <motion.circle
                    key={`burst-${node.id}-${state.returnValue}`}
                    cx={node.x}
                    cy={node.y}
                    r={20}
                    fill="none"
                    stroke="var(--success)"
                    strokeWidth={2.5}
                    initial={{ scale: 0.6, opacity: 0.9 }}
                    animate={{ scale: 2.4, opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                  />
                )}
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={20}
                  fill={
                    current
                      ? "var(--accent)"
                      : returning
                        ? "var(--success)"
                        : onStack
                          ? "var(--structure)"
                          : "var(--node-fill)"
                  }
                  stroke={hasRay || returning ? "var(--node-ring)" : "var(--white-35)"}
                  strokeWidth={returning ? 2.5 : 1.6}
                  animate={{ scale: current || returning ? 1.12 : 1 }}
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
                {returning && state.returnValue !== null && (
                  <motion.text
                    x={node.x}
                    y={node.y - 26}
                    textAnchor="middle"
                    className="maxdepth-return-label"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springs.snappy}
                  >
                    ↥ {state.returnValue}
                  </motion.text>
                )}
              </g>
            );
          })}
        </svg>
        </PanZoomContainer>

        <div className="maxdepth-callstack">
          <h4>recursion stack</h4>
          <div className="maxdepth-stack-frame">
            <AnimatePresence mode="popLayout">
              {state.callStack.length === 0 && (
                <motion.span
                  key="empty"
                  className="stack-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  empty
                </motion.span>
              )}
              {state.callStack.map((f, i) => (
                <motion.div
                  key={`${f.id}-${i}`}
                  className={`maxdepth-frame ${i === state.callStack.length - 1 ? "top" : ""}`}
                  layout
                  variants={gravityDrop}
                  initial="initial"
                  animate="animate"
                  exit={{ opacity: 0, x: 40, scale: 0.7, transition: { duration: 0.25 } }}
                  transition={springs.bouncy}
                >
                  <span className="maxdepth-frame-label">{f.label}</span>
                  {f.returnValue !== null && (
                    <motion.span
                      className="maxdepth-frame-ret"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={springs.snappy}
                    >
                      → {f.returnValue}
                    </motion.span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {state.done && <Confetti active className="maxdepth-confetti" />}
    </div>
  );
}

export const MaximumDepthOfBinaryTreeViz = memo(MaxDepthVizImpl);
