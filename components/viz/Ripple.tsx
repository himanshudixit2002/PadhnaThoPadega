"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ripple } from "@/lib/motion";

type RippleProps = {
  active: boolean;
  tone?: "success" | "danger" | "accent" | "read";
  className?: string;
};

const COLORS = {
  success: "var(--success)",
  danger: "var(--danger-light)",
  accent: "var(--accent)",
  read: "var(--read)",
};

export function Ripple({ active, tone = "accent", className = "" }: RippleProps) {
  const reduce = useReducedMotion();
  if (!active || reduce) return null;
  const color = COLORS[tone];

  return (
    <motion.span
      className={`ripple-ring ${className}`}
      style={{ borderColor: color }}
      variants={ripple}
      initial="initial"
      animate="hit"
      aria-hidden
    />
  );
}
