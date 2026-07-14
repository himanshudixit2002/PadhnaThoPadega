"use client";

import { useReducedMotion } from "framer-motion";
import type { CSSProperties } from "react";

type ConfettiProps = {
  active: boolean;
  count?: number;
  className?: string;
};

const COLORS = [
  "var(--accent)",
  "var(--success)",
  "var(--read)",
  "var(--danger-light)",
  "var(--accent-strong)",
];

export function Confetti({ active, count = 14, className = "" }: ConfettiProps) {
  const reduce = useReducedMotion();
  if (!active || reduce) return null;

  return (
    <div className={`confetti-burst ${className}`} aria-hidden>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = 42 + (i % 3) * 16;
        const x = Math.cos(angle) * dist;
        const y = Math.sin(angle) * dist - 18;
        return (
          <span
            key={i}
            className="confetti-particle"
            style={
              {
                background: COLORS[i % COLORS.length],
                "--cx": `${x}px`,
                "--cy": `${y}px`,
                animationDelay: `${(i % 4) * 0.03}s`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
