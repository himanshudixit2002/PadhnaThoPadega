"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { CSSProperties } from "react";

type ParticleTrailProps = {
  active: boolean;
  count?: number;
  tone?: string;
  /** horizontal spread of the trail dots in px */
  spread?: number;
  className?: string;
  style?: CSSProperties;
};

export function ParticleTrail({
  active,
  count = 6,
  tone = "var(--accent)",
  spread = 60,
  className = "",
  style,
}: ParticleTrailProps) {
  const reduce = useReducedMotion();
  if (!active || reduce) return null;

  return (
    <span className={`particle-trail ${className}`} style={style} aria-hidden>
      {Array.from({ length: count }).map((_, i) => {
        const tx = (i / Math.max(count - 1, 1)) * spread;
        return (
          <motion.span
            key={i}
            className="particle-dot"
            style={{ background: tone }}
            initial={{ opacity: 0, scale: 0.5, x: 0 }}
            animate={{ opacity: [0, 0.75, 0], scale: [0.5, 1, 0.4], x: tx }}
            transition={{ duration: 0.6, delay: i * 0.05, ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}
