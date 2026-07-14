"use client";

import { memo, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { springs } from "@/lib/motion";
import { PanZoomContainer } from "../PanZoomContainer";

export type TreeNodeDatum = {
  id: string;
  value: number | string;
  x: number;
  y: number;
};

type TreeCanvasProps = {
  nodes: TreeNodeDatum[];
  /** [parentId, childId] pairs. */
  edges: [string, string][];
  width?: number;
  height?: number;
  currentId?: string | null;
  visitedIds?: string[];
  resultIds?: string[];
  /** Edges on the active root→node path get a draw-on stroke. */
  activePath?: [string, string][];
  nodeRadius?: number;
  ariaLabel?: string;
};

/** Universal SVG tree (BST / heap / binary): path draw-on, visit pulse, depth parallax. */
function TreeCanvasImpl({
  nodes,
  edges,
  width = 400,
  height = 260,
  currentId,
  visitedIds = [],
  resultIds = [],
  activePath = [],
  nodeRadius = 20,
  ariaLabel,
}: TreeCanvasProps) {
  const reduced = useReducedMotion();
  const byId = useMemo(
    () => Object.fromEntries(nodes.map((n) => [n.id, n])),
    [nodes],
  );
  const depths = useMemo(() => {
    const ys = [...new Set(nodes.map((n) => n.y))].sort((a, b) => a - b);
    return Object.fromEntries(nodes.map((n) => [n.id, ys.indexOf(n.y)]));
  }, [nodes]);

  const onPath = (a: string, b: string) =>
    activePath.some(([f, t]) => f === a && t === b);

  return (
    <PanZoomContainer className="viz-tree-wrap">
      <svg
        className="viz-tree-canvas"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel ?? "Tree"}
      >
      {edges.map(([from, to]) => {
        const a = byId[from];
        const b = byId[to];
        if (!a || !b) return null;
        const active = onPath(from, to);
        return (
          <motion.line
            key={`${from}-${to}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={active ? "var(--accent)" : "var(--white-22)"}
            strokeWidth={active ? 2.6 : 1.4}
            initial={{ pathLength: reduced ? 1 : 0.4 }}
            animate={{
              pathLength: active || reduced ? 1 : 0.4,
              stroke: active ? "var(--accent)" : "var(--white-22)",
              strokeWidth: active ? 2.6 : 1.4,
            }}
            transition={springs.heavy}
          />
        );
      })}

      {nodes.map((node) => {
        const isCurrent = currentId === node.id;
        const isResult = resultIds.includes(node.id);
        const isVisited = visitedIds.includes(node.id);
        const depth = depths[node.id] ?? 0;
        const parallax = Math.max(0.6, 1 - depth * 0.11);
        return (
          <g key={node.id}>
            {isCurrent && !reduced && (
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={nodeRadius + 6}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={2}
                opacity={0.8}
                initial={{ opacity: 0.8, scale: 0.65 }}
                animate={{
                  opacity: [0.8, 0],
                  scale: [0.65, 1.45],
                }}
                transition={{ duration: 0.9, ease: "easeOut", repeat: Infinity }}
                style={{ transformOrigin: `${node.x}px ${node.y}px` }}
              />
            )}
            <motion.circle
              cx={node.x}
              cy={node.y}
              r={nodeRadius * (isCurrent ? 1 : parallax * 0.35 + 0.65)}
              fill={
                isResult
                  ? "var(--success)"
                  : isCurrent
                    ? "var(--accent)"
                    : isVisited
                      ? "var(--teal-deep)"
                      : "var(--node-fill)"
              }
              stroke={
                isCurrent || isResult ? "var(--node-ring)" : "var(--white-35)"
              }
              strokeWidth={isCurrent || isResult ? 2.4 : 1.5}
              opacity={isCurrent || isResult ? 1 : parallax}
              animate={{
                scale: isCurrent ? 1.14 : 1,
                opacity: isCurrent || isResult ? 1 : parallax,
              }}
              transition={springs.bouncy}
              style={{ transformOrigin: `${node.x}px ${node.y}px` }}
            />
            <text
              x={node.x}
              y={node.y + 5}
              textAnchor="middle"
              className="viz-tree-node-text"
              fill={isCurrent || isResult ? "var(--on-accent)" : "var(--ink-bright)"}
            >
              {node.value}
            </text>
          </g>
        );
      })}
      </svg>
    </PanZoomContainer>
  );
}

export const TreeCanvas = memo(TreeCanvasImpl);
