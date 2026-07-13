"use client";

import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { springs, wave, heartbeat, opGlow } from "@/lib/motion";
import { pointerColor, type PointerDef } from "./PointerLegendBar";

export type ArrayCellState = "current" | "visited" | "found" | "danger";

export type ArrayPointer = PointerDef & {
  /** Index the pointer badge sits under. */
  index: number;
};

type ArrayTrackProps = {
  values: (number | string)[];
  /** Per-index state highlights. */
  current?: number[];
  visited?: number[];
  found?: number[];
  danger?: number[];
  /** Named pointer badges (i / j / slow / fast …). */
  pointers?: ArrayPointer[];
  /** Inclusive [left, right] window rendered as an animated bracket. */
  window?: [number, number] | null;
  /** Share this id across renders to get layoutId-driven swap animation. */
  swapLayoutPrefix?: string;
  /** Gentle staggered bob on idle cells. */
  idleWave?: boolean;
  ariaLabel?: string;
};

function stateOf(
  i: number,
  props: Pick<ArrayTrackProps, "current" | "visited" | "found" | "danger">,
): ArrayCellState | null {
  if (props.found?.includes(i)) return "found";
  if (props.danger?.includes(i)) return "danger";
  if (props.current?.includes(i)) return "current";
  if (props.visited?.includes(i)) return "visited";
  return null;
}

/** Universal array/sequence track: highlights, named pointers, window bracket, swaps. */
function ArrayTrackImpl(props: ArrayTrackProps) {
  const { values, pointers = [], window: win, swapLayoutPrefix, idleWave, ariaLabel } = props;
  const reduced = useReducedMotion();

  return (
    <div className="viz-array-track" aria-label={ariaLabel ?? "Array track"}>
      <div className="viz-array-row">
        {values.map((v, i) => {
          const st = stateOf(i, props);
          const isCurrent = st === "current";
          const cellPointers = pointers
            .map((p, pi) => ({ ...p, color: pointerColor(pi, p.color) }))
            .filter((p) => p.index === i);
          return (
            <div key={i} className="viz-array-cell-wrap">
              <motion.div
                layout
                layoutId={swapLayoutPrefix ? `${swapLayoutPrefix}-${i}` : undefined}
                className={`viz-array-cell ${st ?? ""}`}
                animate={
                  reduced
                    ? undefined
                    : isCurrent
                      ? {
                          scale: heartbeat.scale,
                          y: -8,
                          // Scope the repeating pulse to scale only; lift is a one-shot spring.
                          transition: { scale: heartbeat.transition, y: springs.bouncy },
                        }
                      : idleWave && !st
                        ? wave(i, 0.12, 3)
                        : { y: 0, scale: st === "found" ? 1.08 : 1, transition: springs.bouncy }
                }
                style={
                  st === "found"
                    ? { boxShadow: opGlow("success") }
                    : isCurrent
                      ? { boxShadow: opGlow("write") }
                      : undefined
                }
              >
                <span className="viz-cell-index">{i}</span>
                <span className="viz-cell-value">{v}</span>
              </motion.div>
              {cellPointers.map((p, pi) => (
                <motion.div
                  key={`${p.label}-${p.index}-${pi}`}
                  className="viz-array-pointer"
                  layoutId={`viz-ptr-${p.label}`}
                  transition={springs.snappy}
                  style={{ color: p.color, borderColor: p.color }}
                >
                  ▲ {p.label}
                </motion.div>
              ))}
            </div>
          );
        })}
      </div>

      {win && win[0] <= win[1] && (
        <motion.div
          className="viz-array-window"
          style={{
            left: `calc(${win[0]} * (var(--viz-cell-w) + var(--viz-cell-gap)))`,
            width: `calc(${win[1] - win[0] + 1} * var(--viz-cell-w) + ${win[1] - win[0]} * var(--viz-cell-gap))`,
          }}
          initial={false}
          animate={{
            left: `calc(${win[0]} * (var(--viz-cell-w) + var(--viz-cell-gap)))`,
            width: `calc(${win[1] - win[0] + 1} * var(--viz-cell-w) + ${win[1] - win[0]} * var(--viz-cell-gap))`,
          }}
          transition={reduced ? { duration: 0 } : springs.snappy}
          aria-hidden
        >
          <span className="viz-array-window-tip left" />
          <span className="viz-array-window-tip right" />
        </motion.div>
      )}
    </div>
  );
}

export const ArrayTrack = memo(ArrayTrackImpl);
