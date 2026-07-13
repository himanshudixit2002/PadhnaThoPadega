"use client";

import { memo } from "react";

/** Rotating pointer palette shared by all primitives (tokens only). */
export const POINTER_COLORS = [
  "var(--accent)",
  "var(--read)",
  "var(--success)",
  "var(--danger-light)",
  "var(--teal)",
] as const;

export type PointerDef = {
  label: string;
  color?: string;
};

/** Resolve a pointer's color: explicit override, else palette by position. */
export function pointerColor(i: number, override?: string): string {
  return override ?? POINTER_COLORS[i % POINTER_COLORS.length];
}

type PointerLegendBarProps = {
  pointers: PointerDef[];
  title?: string;
};

/** Compact color strip mapping pointer names to their colors. */
function PointerLegendBarImpl({ pointers, title }: PointerLegendBarProps) {
  if (pointers.length === 0) return null;
  return (
    <div className="viz-pointer-legend" aria-label={title ?? "Pointer legend"}>
      {title && <span className="viz-pointer-legend-title">{title}</span>}
      {pointers.map((p, i) => (
        <span key={`${p.label}-${i}`} className="viz-pointer-legend-item">
          <span
            className="viz-pointer-swatch"
            style={{ background: pointerColor(i, p.color) }}
            aria-hidden
          />
          {p.label}
        </span>
      ))}
    </div>
  );
}

export const PointerLegendBar = memo(PointerLegendBarImpl);
