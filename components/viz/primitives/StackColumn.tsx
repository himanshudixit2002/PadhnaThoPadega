"use client";

import { memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { springs, gravityDrop, opGlow, floatIdle } from "@/lib/motion";

export type StackItem = {
  id: string;
  value: number | string;
  tone?: "neutral" | "accent" | "success" | "danger";
};

type StackColumnProps = {
  items: StackItem[];
  label?: string;
  /** Optional paired auxiliary column (e.g. running-min stack). */
  auxItems?: StackItem[];
  auxLabel?: string;
  /** Highlight + glow the top item. */
  markTop?: boolean;
  /** Fade items beyond this depth to hint overflow. */
  maxVisible?: number;
  idleFloat?: boolean;
  ariaLabel?: string;
};

const arcEject = {
  opacity: 0,
  y: -64,
  x: 70,
  scale: 0.6,
  rotate: 16,
  transition: { duration: 0.45, ease: "easeOut" as const },
};

function Column({
  items,
  label,
  markTop,
  maxVisible,
  idleFloat,
  reduced,
}: {
  items: StackItem[];
  label?: string;
  markTop?: boolean;
  maxVisible?: number;
  idleFloat?: boolean;
  reduced: boolean;
}) {
  return (
    <div className="viz-stack-col">
      {label && <h4 className="viz-stack-label">{label}</h4>}
      <div className="viz-stack-frame">
        <AnimatePresence mode="popLayout">
          {items.length === 0 && (
            <motion.span
              key="empty"
              className="viz-stack-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              empty
            </motion.span>
          )}
          {items.map((item, depth) => {
            const isTop = depth === items.length - 1;
            const overflow =
              maxVisible !== undefined && items.length - depth > maxVisible;
            return (
              <motion.div
                key={item.id}
                layout
                className={`viz-stack-item ${item.tone ?? "neutral"} ${isTop && markTop ? "top" : ""} ${overflow ? "overflow" : ""}`}
                variants={gravityDrop}
                initial="initial"
                animate={
                  !reduced && idleFloat && isTop
                    ? {
                        opacity: 1,
                        scale: 1,
                        y: floatIdle.y,
                        // Only y loops; opacity/scale settle once with a spring.
                        transition: {
                          y: floatIdle.transition,
                          opacity: springs.bouncy,
                          scale: springs.bouncy,
                        },
                      }
                    : "animate"
                }
                exit={reduced ? { opacity: 0 } : arcEject}
                transition={springs.bouncy}
                style={
                  isTop && markTop ? { boxShadow: opGlow("write") } : undefined
                }
              >
                {item.value}
                {isTop && markTop && (
                  <span className="viz-stack-top-marker" aria-hidden>
                    ◂ top
                  </span>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Gravity stack: items drop in, eject in an arc; optional paired aux column. */
function StackColumnImpl({
  items,
  label,
  auxItems,
  auxLabel,
  markTop = true,
  maxVisible,
  idleFloat,
  ariaLabel,
}: StackColumnProps) {
  const reduced = useReducedMotion() ?? false;
  return (
    <div className="viz-stack-cols" aria-label={ariaLabel ?? "Stack"}>
      <Column
        items={items}
        label={label}
        markTop={markTop}
        maxVisible={maxVisible}
        idleFloat={idleFloat}
        reduced={reduced}
      />
      {auxItems && (
        <Column
          items={auxItems}
          label={auxLabel}
          markTop={markTop}
          maxVisible={maxVisible}
          idleFloat={idleFloat}
          reduced={reduced}
        />
      )}
    </div>
  );
}

export const StackColumn = memo(StackColumnImpl);
