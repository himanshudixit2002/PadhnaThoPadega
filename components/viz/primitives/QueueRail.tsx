"use client";

import { memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { springs, inertiaSlide, floatIdle, opGlow } from "@/lib/motion";

export type QueueItem = {
  id: string;
  value: number | string;
  tone?: "neutral" | "accent" | "success";
};

type QueueRailProps = {
  items: QueueItem[];
  frontLabel?: string;
  backLabel?: string;
  /** Glow the front item (about to be dequeued). */
  markFront?: boolean;
  idleFloat?: boolean;
  ariaLabel?: string;
};

const dequeueArc = {
  opacity: 0,
  x: 34,
  y: -26,
  rotate: 12,
  scale: 0.65,
  transition: { duration: 0.4, ease: "easeOut" as const },
};

/** Magnet-rail FIFO queue: enqueue slides in with momentum, dequeue arcs out. */
function QueueRailImpl({
  items,
  frontLabel = "front",
  backLabel = "back",
  markFront = true,
  idleFloat,
  ariaLabel,
}: QueueRailProps) {
  const reduced = useReducedMotion();
  const slide = inertiaSlide(-30);

  return (
    <div className="viz-queue-rail" aria-label={ariaLabel ?? "Queue"}>
      <span className="viz-queue-endlabel front">{frontLabel} →</span>
      <div className="viz-queue-row">
        <AnimatePresence mode="popLayout">
          {items.length === 0 && (
            <motion.span
              key="empty"
              className="viz-queue-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              empty
            </motion.span>
          )}
          {items.map((item, i) => {
            const isFront = i === 0;
            return (
              <motion.div
                key={item.id}
                layout
                className={`viz-queue-chip ${item.tone ?? "neutral"} ${isFront && markFront ? "front" : ""}`}
                initial={reduced ? { opacity: 0 } : slide.initial}
                animate={
                  !reduced && idleFloat && !isFront
                    ? {
                        opacity: 1,
                        x: 0,
                        y: floatIdle.y,
                        // Only y loops; the entrance slide settles once.
                        transition: {
                          y: floatIdle.transition,
                          x: slide.animate.transition,
                          opacity: slide.animate.transition,
                        },
                      }
                    : { opacity: 1, x: 0, y: 0 }
                }
                exit={reduced ? { opacity: 0 } : dequeueArc}
                transition={slide.animate.transition}
                style={
                  isFront && markFront ? { boxShadow: opGlow("read") } : undefined
                }
              >
                {item.value}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <span className="viz-queue-endlabel back">← {backLabel}</span>
    </div>
  );
}

export const QueueRail = memo(QueueRailImpl);
