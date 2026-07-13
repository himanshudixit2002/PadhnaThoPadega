"use client";

import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { springs, staggered, heartbeat } from "@/lib/motion";

export type GridCellState =
  | "idle"
  | "active"
  | "visited"
  | "blocked"
  | "path"
  | "water"
  | "land";

type GridMatrixProps = {
  /** Per-cell visual state; shape defines the grid. */
  cells: GridCellState[][];
  /** Optional per-cell display values (same shape as cells). */
  values?: (number | string | null)[][];
  /** Cell currently being processed — gets a heartbeat pulse. */
  current?: [number, number] | null;
  /** Origin of a flood/path ripple; nearby cells pulse with a stagger. */
  rippleOrigin?: [number, number] | null;
  rowLabels?: string[];
  colLabels?: string[];
  /** Compact mode shrinks cells so large grids stay readable. */
  compact?: boolean;
  ariaLabel?: string;
};

const RIPPLE_PULSE = {
  scale: [1, 1.14, 1],
  transition: { duration: 0.5, times: [0, 0.4, 1], ease: "easeOut" as const },
};

/** Universal 2D grid: islands, mazes, matrices, game boards, flood fill. */
function GridMatrixImpl({
  cells,
  values,
  current,
  rippleOrigin,
  rowLabels,
  colLabels,
  compact,
  ariaLabel,
}: GridMatrixProps) {
  const reduced = useReducedMotion();
  const rows = cells.length;
  const cols = rows > 0 ? cells[0].length : 0;
  if (rows === 0 || cols === 0) return null;

  const dist = (r: number, c: number) =>
    rippleOrigin ? Math.abs(r - rippleOrigin[0]) + Math.abs(c - rippleOrigin[1]) : Infinity;

  return (
    <div
      className={`viz-grid-matrix ${compact ? "compact" : ""}`}
      aria-label={ariaLabel ?? "Grid"}
    >
      {colLabels && (
        <div
          className="viz-grid-col-labels"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {colLabels.slice(0, cols).map((l, c) => (
            <span key={c}>{l}</span>
          ))}
        </div>
      )}
      <div className="viz-grid-body">
        {rowLabels && (
          <div className="viz-grid-row-labels">
            {rowLabels.slice(0, rows).map((l, r) => (
              <span key={r}>{l}</span>
            ))}
          </div>
        )}
        <div
          className="viz-grid-cells"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {cells.map((row, r) =>
            row.map((st, c) => {
              const isCurrent = current?.[0] === r && current?.[1] === c;
              const d = dist(r, c);
              const rippling = !reduced && d <= 3;
              return (
                <motion.div
                  key={`${r}-${c}`}
                  className={`viz-grid-cell ${st} ${isCurrent ? "current" : ""}`}
                  animate={
                    reduced
                      ? { scale: 1 }
                      : isCurrent
                        ? heartbeat
                        : rippling
                          ? staggered(RIPPLE_PULSE, d, 0.08)
                          : { scale: 1, transition: springs.soft }
                  }
                >
                  {values?.[r]?.[c] != null && (
                    <span className="viz-grid-cell-val">{values[r][c]}</span>
                  )}
                </motion.div>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
}

export const GridMatrix = memo(GridMatrixImpl);
