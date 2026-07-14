"use client";

import type { VizStep } from "@/lib/types";

export function OutputConsole({ step }: { step: VizStep }) {
  const state = step.state as Record<string, unknown>;
  const dp = state.dp as unknown[] | undefined;
  const result = state.foundPair ?? state.result ?? (dp?.[dp.length - 1]) ?? null;

  return (
    <div className="output-console">
      <div className="output-line">
        <span className="output-label">Operation</span>
        <span className="output-op">{step.op ?? "—"}</span>
      </div>
      <div className="output-line">
        <span className="output-label">Output / result</span>
        <span className="output-value">{formatResult(result)}</span>
      </div>
    </div>
  );
}

function formatResult(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (Array.isArray(value)) return JSON.stringify(value);
  return String(value);
}
