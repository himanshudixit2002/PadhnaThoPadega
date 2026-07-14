"use client";

import { motion } from "framer-motion";
import { VarWatches } from "../VarWatches";
import { OutputConsole } from "../OutputConsole";
import type { VizStep, WatchVar } from "@/lib/types";

type StepCompareDrawerProps = {
  stepA: VizStep;
  stepB: VizStep;
  indexA: number;
  indexB: number;
  onClose: () => void;
};

type WatchDiff = {
  name: string;
  a?: string;
  b?: string;
  toneA?: WatchVar["tone"];
  toneB?: WatchVar["tone"];
  kind: "added" | "removed" | "changed";
};

function diffWatches(a: VizStep, b: VizStep): WatchDiff[] {
  const aw = a.watches ?? [];
  const bw = b.watches ?? [];
  const map = new Map<string, WatchDiff>();
  for (const w of aw) {
    map.set(w.name, { name: w.name, a: w.value, toneA: w.tone, kind: "removed" });
  }
  for (const w of bw) {
    const existing = map.get(w.name);
    if (!existing) {
      map.set(w.name, { name: w.name, b: w.value, toneB: w.tone, kind: "added" });
    } else {
      existing.b = w.value;
      existing.toneB = w.tone;
      existing.kind = existing.a === w.value ? "changed" : "changed";
      // unchanged if equal — mark separately
      if (existing.a === w.value) existing.kind = "changed"; // treat equal as same, filtered below
    }
  }
  return [...map.values()].filter((d) => d.a !== d.b);
}

export function StepCompareDrawer({ stepA, stepB, indexA, indexB, onClose }: StepCompareDrawerProps) {
  const diffs = diffWatches(stepA, stepB);

  return (
    <motion.div
      className="compare-drawer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-label="Compare steps"
    >
      <div className="compare-drawer-head">
        <h3>Compare steps</h3>
        <div className="compare-drawer-pills">
          <span className="compare-pill is-a">A · step {indexA + 1}</span>
          <span className="compare-pill is-b">B · step {indexB + 1}</span>
        </div>
        <button type="button" className="viz-btn small" onClick={onClose} aria-label="Close compare">✕</button>
      </div>

      <div className="compare-drawer-body">
        <div className="compare-col">
          <h4>Step {indexA + 1} {stepA.op && <span className={`op-badge tone-neutral`}>{stepA.op}</span>}</h4>
          <p className="compare-caption">{stepA.caption}</p>
          <VarWatches watches={stepA.watches ?? []} />
          <OutputConsole step={stepA} />
        </div>
        <div className="compare-col">
          <h4>Step {indexB + 1} {stepB.op && <span className={`op-badge tone-neutral`}>{stepB.op}</span>}</h4>
          <p className="compare-caption">{stepB.caption}</p>
          <VarWatches watches={stepB.watches ?? []} />
          <OutputConsole step={stepB} />
        </div>
        <div className="compare-col compare-diff">
          <h4>Watch diff</h4>
          {diffs.length === 0 ? (
            <p className="compare-empty">No variable changes between these steps.</p>
          ) : (
            <ul className="compare-diff-list">
              {diffs.map((d) => (
                <li key={d.name} className={`diff-row diff-${d.kind}`}>
                  <span className="diff-name">{d.name}</span>
                  <span className="diff-arrow">
                    <span className="diff-a">{d.a ?? "∅"}</span>
                    <span className="diff-glyph">→</span>
                    <span className="diff-b">{d.b ?? "∅"}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </motion.div>
  );
}
