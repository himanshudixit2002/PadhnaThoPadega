"use client";

import { useState } from "react";
import type { VizStep } from "@/lib/types";

const PREVIEW_MS = 2500;

type QuizModeProps = {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  step: VizStep;
  nextStep: VizStep | null;
  onAdvance: () => void;
};

export function QuizMode({ enabled, onToggle, step, nextStep, onAdvance }: QuizModeProps) {
  const [revealed, setRevealed] = useState(false);
  const [preview, setPreview] = useState(false);

  if (!enabled) {
    return (
      <button type="button" className="viz-btn" onClick={() => onToggle(true)}>
        Quiz mode
      </button>
    );
  }

  const handleReveal = () => {
    setRevealed(true);
    setPreview(true);
    window.setTimeout(() => {
      setPreview(false);
    }, PREVIEW_MS);
  };

  const handleNext = () => {
    setRevealed(false);
    onAdvance();
  };

  const nextOp = nextStep?.op ?? "finish";

  return (
    <div className="quiz-panel">
      <button type="button" className="viz-btn quiz-toggle" onClick={() => onToggle(false)}>
        Exit quiz
      </button>
      {!revealed ? (
        <div className="quiz-question">
          <p>What happens next after <strong>{step.op}</strong>?</p>
          <div className="quiz-options">
            {["READ", "WRITE", "LOOKUP", "MERGE", "RETURN"].map((op) => (
              <button
                key={op}
                type="button"
                className={`viz-btn ${op === nextOp ? "quiz-correct" : ""}`}
                onClick={op === nextOp ? handleReveal : undefined}
                disabled={op !== nextOp}
              >
                {op}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className={`quiz-answer ${preview ? "preview" : ""}`}>
          <p><strong>Next: {nextStep?.op}</strong> — {nextStep?.caption}</p>
          <button type="button" className="viz-btn viz-btn-primary" onClick={handleNext}>
            Continue
          </button>
        </div>
      )}
    </div>
  );
}
