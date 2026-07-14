"use client";

import { motion } from "framer-motion";
import { OP_HINTS, opTone, opGlow, springs } from "@/lib/motion";

export function WhyCue({ op }: { op?: string }) {
  if (!op) return null;
  const hint = OP_HINTS[op];
  if (!hint) return null;

  return (
    <motion.p
      key={op + hint}
      className={`why-cue why-cue-tone-${opTone(op)}`}
      initial={{ opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={springs.snappy}
      style={{ boxShadow: opGlow(opTone(op)) }}
    >
      <span>Why</span> {hint}
    </motion.p>
  );
}
