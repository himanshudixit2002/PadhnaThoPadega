"use client";

import { type ReactNode } from "react";

type TooltipProps = {
  label: string;
  children: ReactNode;
  /** side of the anchor the tooltip appears on */
  side?: "top" | "bottom";
};

export function Tooltip({ label, children, side = "top" }: TooltipProps) {
  return (
    <span
      data-tooltip={label}
      data-side={side}
      style={{ display: "inline-flex", alignItems: "center" }}
    >
      {children}
    </span>
  );
}
