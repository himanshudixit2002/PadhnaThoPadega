"use client";

import { memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { springs, gravityDrop, opGlow } from "@/lib/motion";

export type CallFrame = {
  id: string;
  /** e.g. "fib(4)" */
  label: string;
  /** e.g. "waiting on fib(3)" or a return value. */
  detail?: string;
  returned?: boolean;
};

type CallStackPanelProps = {
  frames: CallFrame[];
  /** Frame currently executing (usually the top). */
  activeId?: string | null;
  /** Depth budget for the meter; defaults to max seen frame count. */
  maxDepth?: number;
  title?: string;
  ariaLabel?: string;
};

const popExit = {
  opacity: 0,
  y: -46,
  x: 56,
  rotate: 12,
  scale: 0.7,
  transition: { duration: 0.4, ease: "easeOut" as const },
};

/** Recursion call stack: frames drop in, arc out on return, depth meter. */
function CallStackPanelImpl({
  frames,
  activeId,
  maxDepth,
  title = "Call stack",
  ariaLabel,
}: CallStackPanelProps) {
  const reduced = useReducedMotion();
  const budget = Math.max(maxDepth ?? frames.length, frames.length, 1);
  const fill = Math.min(frames.length / budget, 1);
  const nearOverflow = fill > 0.8;

  return (
    <div className="viz-callstack" aria-label={ariaLabel ?? title}>
      <div className="viz-callstack-head">
        <h4>{title}</h4>
        <div className={`viz-callstack-meter ${nearOverflow ? "near-overflow" : ""}`} aria-label="Recursion depth">
          <motion.span
            className="viz-callstack-meter-fill"
            style={{ scaleX: fill, transformOrigin: "left center" }}
            initial={false}
            animate={{ scaleX: fill }}
            transition={reduced ? { duration: 0 } : springs.soft}
          />
          <span className="viz-callstack-meter-text">
            depth {frames.length}/{budget}
          </span>
        </div>
      </div>
      <div className="viz-callstack-frames">
        <AnimatePresence mode="popLayout">
          {frames.length === 0 && (
            <motion.span
              key="empty"
              className="viz-callstack-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              no frames
            </motion.span>
          )}
          {frames.map((f, i) => {
            const active = activeId === f.id;
            return (
              <motion.div
                key={`${f.id}-${i}`}
                layout
                className={`viz-callstack-frame ${active ? "active" : ""} ${f.returned ? "returned" : ""}`}
                variants={gravityDrop}
                initial="initial"
                animate="animate"
                exit={reduced ? { opacity: 0 } : popExit}
                transition={springs.bouncy}
                style={active ? { boxShadow: opGlow("write") } : f.returned ? { boxShadow: opGlow("success") } : undefined}
              >
                <span className="viz-callstack-label">{f.label}</span>
                {f.detail && (
                  <span className="viz-callstack-detail">{f.detail}</span>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

export const CallStackPanel = memo(CallStackPanelImpl);
