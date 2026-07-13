"use client";

import { memo, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { springs, drawOn } from "@/lib/motion";
import { PanZoomContainer } from "../PanZoomContainer";

export type GraphNodeDatum = {
  id: string;
  x: number;
  y: number;
  label?: string;
  /** Connected-component / group id used for coloring. */
  group?: number;
};

export type GraphEdgeDatum = {
  from: string;
  to: string;
  directed?: boolean;
};

type GraphCanvasProps = {
  nodes: GraphNodeDatum[];
  edges: GraphEdgeDatum[];
  width?: number;
  height?: number;
  visitedIds?: string[];
  /** BFS/DFS frontier — gets a wavefront ripple. */
  frontierIds?: string[];
  currentId?: string | null;
  /** Edges currently relaxed/traversed — draw-on stroke. */
  activeEdges?: [string, string][];
  nodeRadius?: number;
  ariaLabel?: string;
};

const GROUP_COLORS = [
  "var(--topic-graph)",
  "var(--topic-tree)",
  "var(--topic-dp)",
  "var(--topic-two-pointers)",
  "var(--topic-queue)",
  "var(--topic-trie)",
] as const;

/** Universal SVG graph: directed/undirected, frontier ripple, component coloring. */
function GraphCanvasImpl({
  nodes,
  edges,
  width = 400,
  height = 280,
  visitedIds = [],
  frontierIds = [],
  currentId,
  activeEdges = [],
  nodeRadius = 17,
  ariaLabel,
}: GraphCanvasProps) {
  const reduced = useReducedMotion();
  const byId = useMemo(
    () => Object.fromEntries(nodes.map((n) => [n.id, n])),
    [nodes],
  );

  const isActiveEdge = (a: string, b: string) =>
    activeEdges.some(
      ([f, t]) => (f === a && t === b) || (f === b && t === a),
    );

  return (
    <PanZoomContainer className="viz-graph-wrap">
      <svg
        className="viz-graph-canvas"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel ?? "Graph"}
      >
      <defs>
        <marker
          id="viz-graph-arrowhead"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)" />
        </marker>
      </defs>

      {edges.map((e, i) => {
        const a = byId[e.from];
        const b = byId[e.to];
        if (!a || !b) return null;
        const active = isActiveEdge(e.from, e.to);
        // Trim the line so arrowheads land on the node ring, not its center.
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const pad = nodeRadius + 2;
        const x2 = b.x - (dx / len) * pad;
        const y2 = b.y - (dy / len) * pad;
        return (
          <motion.line
            key={`${e.from}-${e.to}-${i}`}
            x1={a.x}
            y1={a.y}
            x2={x2}
            y2={y2}
            stroke={active ? "var(--accent)" : "var(--white-22)"}
            strokeWidth={active ? 2.6 : 1.4}
            markerEnd={e.directed ? "url(#viz-graph-arrowhead)" : undefined}
            {...(active && !reduced
              ? drawOn()
              : {
                  initial: { pathLength: 1, opacity: 1 },
                  animate: { pathLength: 1, opacity: 1 },
                })}
          />
        );
      })}

      {nodes.map((node) => {
        const isCurrent = currentId === node.id;
        const visited = visitedIds.includes(node.id);
        const frontier = frontierIds.includes(node.id);
        const groupColor =
          node.group !== undefined
            ? GROUP_COLORS[node.group % GROUP_COLORS.length]
            : "var(--node-fill)";
        return (
          <g key={node.id}>
            {frontier && !reduced && (
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={nodeRadius + 5}
                fill="none"
                stroke="var(--read)"
                strokeWidth={2}
                opacity={0.75}
                initial={{ opacity: 0.75, scale: 0.7 }}
                animate={{ opacity: [0.75, 0], scale: [0.7, 1.5] }}
                transition={{ duration: 1, ease: "easeOut", repeat: Infinity }}
                style={{ transformOrigin: `${node.x}px ${node.y}px` }}
              />
            )}
            <motion.circle
              cx={node.x}
              cy={node.y}
              r={nodeRadius}
              fill={
                isCurrent
                  ? "var(--accent)"
                  : visited
                    ? "var(--teal-deep)"
                    : groupColor
              }
              fillOpacity={isCurrent || visited || node.group === undefined ? 1 : 0.55}
              stroke={
                isCurrent ? "var(--node-ring)" : frontier ? "var(--read)" : "var(--white-35)"
              }
              strokeWidth={isCurrent || frontier ? 2.4 : 1.5}
              animate={{ scale: isCurrent ? 1.15 : 1 }}
              transition={springs.bouncy}
              style={{ transformOrigin: `${node.x}px ${node.y}px` }}
            />
            <text
              x={node.x}
              y={node.y + 4.5}
              textAnchor="middle"
              className="viz-graph-node-text"
              fill={isCurrent ? "var(--on-accent)" : "var(--ink-bright)"}
            >
              {node.label ?? node.id}
            </text>
          </g>
        );
      })}
      </svg>
    </PanZoomContainer>
  );
}

export const GraphCanvas = memo(GraphCanvasImpl);
