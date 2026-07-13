"use client";

import { memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { springs, drawOn, popIn, opGlow, floatIdle } from "@/lib/motion";
import { pointerColor, type PointerDef } from "./PointerLegendBar";

export type ListNode = {
  id: string;
  value: number | string;
};

export type ListPointer = PointerDef & {
  /** Node id this pointer marker points at; null = points at null slot. */
  nodeId: string | null;
};

type LinkedListRailProps = {
  nodes: ListNode[];
  /** Node ids in the reversed segment (rendered flipped-glow). */
  reversedIds?: string[];
  /** Node ids currently being worked on. */
  activeIds?: string[];
  headId?: string;
  tailId?: string;
  /** prev / curr / next style markers. */
  pointers?: ListPointer[];
  /** Show a trailing null terminator slot. */
  showNull?: boolean;
  idleFloat?: boolean;
  ariaLabel?: string;
};

const removeExit = {
  opacity: 0,
  y: -14,
  scale: 0.7,
  rotate: -8,
  transition: { duration: 0.25, ease: "easeIn" as const },
};

/** Linked list rail: nodes, drawn arrows, segment glow, prev/curr/next markers. */
function LinkedListRailImpl({
  nodes,
  reversedIds = [],
  activeIds = [],
  headId,
  tailId,
  pointers = [],
  showNull = true,
  idleFloat,
  ariaLabel,
}: LinkedListRailProps) {
  const reduced = useReducedMotion();
  const markersFor = (id: string | null) =>
    pointers
      .map((p, i) => ({ ...p, color: pointerColor(i, p.color) }))
      .filter((p) => p.nodeId === id);

  return (
    <div className="viz-ll-rail" aria-label={ariaLabel ?? "Linked list"}>
      <AnimatePresence mode="popLayout">
        {nodes.map((node, i) => {
          const reversed = reversedIds.includes(node.id);
          const active = activeIds.includes(node.id);
          const marks = markersFor(node.id);
          return (
            <motion.div
              key={node.id}
              layout
              className="viz-ll-slot"
              variants={popIn}
              initial="initial"
              animate="animate"
              exit={removeExit}
              transition={springs.bouncy}
            >
              <div className="viz-ll-badges">
                {headId === node.id && <span className="viz-ll-badge">head</span>}
                {tailId === node.id && <span className="viz-ll-badge">tail</span>}
              </div>
              <motion.div
                className={`viz-ll-node ${reversed ? "reversed" : ""} ${active ? "active" : ""}`}
                animate={!reduced && idleFloat && !active ? floatIdle : undefined}
                style={
                  active
                    ? { boxShadow: opGlow("write") }
                    : reversed
                      ? { boxShadow: opGlow("success") }
                      : undefined
                }
              >
                {node.value}
              </motion.div>
              <div className="viz-ll-marks">
                {marks.map((m, mi) => (
                  <motion.span
                    key={`${m.label}-${mi}`}
                    layoutId={`viz-ll-mark-${m.label}`}
                    className="viz-ll-mark"
                    transition={springs.snappy}
                    style={{ color: m.color, borderColor: m.color }}
                  >
                    {m.label}
                  </motion.span>
                ))}
              </div>
              {(i < nodes.length - 1 || showNull) && (
                <svg className="viz-ll-arrow" viewBox="0 0 34 12" aria-hidden>
                  <motion.path
                    d="M1 6 H27"
                    fill="none"
                    stroke={reversed ? "var(--success)" : active ? "var(--accent)" : "var(--white-35)"}
                    strokeWidth={2}
                    strokeLinecap="round"
                  {...(reduced
                    ? { initial: false, animate: { pathLength: 1, opacity: 1 } }
                    : drawOn())}
                />
                  <path
                    d="M26 1.5 L32 6 L26 10.5"
                    fill="none"
                    stroke={reversed ? "var(--success)" : active ? "var(--accent)" : "var(--white-35)"}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
      {showNull && (
        <div className="viz-ll-slot">
          <div className="viz-ll-badges" />
          <div className="viz-ll-null">∅</div>
          <div className="viz-ll-marks">
            {markersFor(null).map((m, mi) => (
              <motion.span
                key={`${m.label}-null-${mi}`}
                layoutId={`viz-ll-mark-${m.label}`}
                className="viz-ll-mark"
                transition={springs.snappy}
                style={{ color: m.color, borderColor: m.color }}
              >
                {m.label}
              </motion.span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export const LinkedListRail = memo(LinkedListRailImpl);
