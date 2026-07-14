"use client";

import { useEffect, useState, type ReactNode } from "react";

type VizPlayerProps = {
  stepCount: number;
  stepIndex: number;
  onStepIndexChange: (index: number) => void;
  caption: string;
  children: ReactNode;
};

const SPEEDS = [
  { label: "0.5×", ms: 2200 },
  { label: "1×", ms: 1400 },
  { label: "1.5×", ms: 900 },
  { label: "2×", ms: 600 },
];

export function VizPlayer({
  stepCount,
  stepIndex,
  onStepIndexChange,
  caption,
  children,
}: VizPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= stepCount - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      onStepIndexChange(stepIndex + 1);
    }, SPEEDS[speedIdx].ms);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, stepCount, speedIdx, onStepIndexChange]);

  return (
    <div className="viz-stage">
      <div className="viz-canvas">{children}</div>

      <p className="viz-caption" aria-live="polite">
        <span className="viz-step-badge">
          Step {stepIndex + 1}/{stepCount}
        </span>
        {caption}
      </p>

      <div className="viz-controls">
        <button
          type="button"
          className="viz-btn"
          onClick={() => {
            setPlaying(false);
            onStepIndexChange(Math.max(0, stepIndex - 1));
          }}
          disabled={stepIndex === 0}
          aria-label="Previous step"
        >
          Prev
        </button>
        <button
          type="button"
          className="viz-btn viz-btn-primary"
          onClick={() => {
            if (stepIndex >= stepCount - 1) {
              onStepIndexChange(0);
              setPlaying(true);
            } else {
              setPlaying((p) => !p);
            }
          }}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? "Pause" : stepIndex >= stepCount - 1 ? "Replay" : "Play"}
        </button>
        <button
          type="button"
          className="viz-btn"
          onClick={() => {
            setPlaying(false);
            onStepIndexChange(Math.min(stepCount - 1, stepIndex + 1));
          }}
          disabled={stepIndex >= stepCount - 1}
          aria-label="Next step"
        >
          Next
        </button>

        <label className="viz-speed">
          Speed
          <select
            value={speedIdx}
            onChange={(e) => setSpeedIdx(Number(e.target.value))}
          >
            {SPEEDS.map((s, i) => (
              <option key={s.label} value={i}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <input
          className="viz-scrubber"
          type="range"
          min={0}
          max={stepCount - 1}
          value={stepIndex}
          onChange={(e) => {
            setPlaying(false);
            onStepIndexChange(Number(e.target.value));
          }}
          aria-label="Scrub steps"
        />
      </div>
    </div>
  );
}
