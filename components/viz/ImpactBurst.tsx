"use client";

import { motion } from "framer-motion";
import { opGlow } from "@/lib/motion";

type ImpactBurstProps = {
  active: boolean;
  tone?: "success" | "danger" | "accent";
  glow?: boolean;
  className?: string;
};

const COLORS = {
  success: "var(--success)",
  danger: "var(--danger-light)",
  accent: "var(--accent)",
};

const GLOW_TONE = {
  success: "success",
  danger: "danger",
  accent: "write",
};

export function ImpactBurst({
  active,
  tone = "success",
  glow = false,
  className = "",
}: ImpactBurstProps) {
  if (!active) return null;
  const color = COLORS[tone];

  return (
    <div className={`impact-burst ${className}`} aria-hidden>
      {glow && (
        <motion.span
          className="impact-glow-ring"
          style={{ boxShadow: opGlow(GLOW_TONE[tone]) }}
          initial={{ scale: 0.6, opacity: 0.9 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        />
      )}
      <motion.span
        className="impact-ring"
        style={{ borderColor: color }}
        initial={{ scale: 0.4, opacity: 0.9 }}
        animate={{ scale: 2.2, opacity: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      />
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="impact-particle"
            style={{ background: color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(angle) * 28,
              y: Math.sin(angle) * 28,
              opacity: 0,
              scale: 0.3,
            }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}
