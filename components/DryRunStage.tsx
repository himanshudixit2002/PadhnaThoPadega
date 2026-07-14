"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LiveCodePanel } from "./LiveCodePanel";
import { VarWatches } from "./VarWatches";
import { WhyCue } from "./viz/WhyCue";
import { opTone } from "@/lib/motion";
import { OutputConsole } from "./OutputConsole";
import { QuizMode } from "./QuizMode";
import { ProgressBar } from "./ProgressBar";
import { KeyboardHelp } from "./KeyboardHelp";
import { OnboardingHint } from "./OnboardingHint";
import { useShortcuts } from "@/lib/useShortcuts";
import { useBookmarks } from "@/lib/useBookmarks";
import { useSplitRatio } from "@/lib/useSplitRatio";
import { PlayheadFilmstrip } from "./viz/PlayheadFilmstrip";
import { StepCompareDrawer } from "./viz/StepCompareDrawer";
import type { Language, ProblemDefinition, VizStep, WatchVar } from "@/lib/types";

type DryRunStageProps = {
  problem: ProblemDefinition;
  stepIndex: number;
  onStepIndexChange: (index: number) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  renderViz: (step: VizStep) => ReactNode;
  quizMode: boolean;
  onQuizModeChange: (enabled: boolean) => void;
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
  inspectorMode?: boolean;
  approachId?: string;
};

const BASE_STEP_MS = 1400;
// 0.1× … 2.0× in 0.1 steps; 1× advances one step every 1.4s
const SPEEDS = Array.from({ length: 20 }, (_, i) => {
  const speed = (i + 1) / 10;
  return { label: `${speed.toFixed(1)}×`, ms: Math.round(BASE_STEP_MS / speed) };
});
const DEFAULT_SPEED_IDX = SPEEDS.findIndex((s) => s.label === "1.0×");

type CompareRange = { a: number | null; b: number | null };

/** Build a compact list of changed watches between two steps. */
function changedWatches(prev: VizStep | undefined, cur: VizStep): { name: string; from: string; to: string }[] {
  if (!prev) return [];
  const prevW = new Map<string, WatchVar>((prev.watches ?? []).map((w) => [w.name, w]));
  const out: { name: string; from: string; to: string }[] = [];
  for (const w of cur.watches ?? []) {
    const p = prevW.get(w.name);
    if (!p) {
      out.push({ name: w.name, from: "∅", to: w.value });
    } else if (p.value !== w.value) {
      out.push({ name: w.name, from: p.value, to: w.value });
    }
  }
  return out;
}

export function DryRunStage({
  problem,
  stepIndex,
  onStepIndexChange,
  language,
  onLanguageChange,
  renderViz,
  quizMode,
  onQuizModeChange,
  onPrevProblem,
  onNextProblem,
  inspectorMode = false,
  approachId = "default",
}: DryRunStageProps) {
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(DEFAULT_SPEED_IDX);
  const [showHelp, setShowHelp] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [compare, setCompare] = useState<CompareRange>({ a: null, b: null });
  const [showDrawer, setShowDrawer] = useState(false);
  const stepCount = problem.vizSteps.length;
  const safeIndex = stepCount === 0 ? 0 : Math.min(Math.max(stepIndex, 0), stepCount - 1);
  const step = problem.vizSteps[safeIndex] ?? problem.vizSteps[0];
  const nextStep = problem.vizSteps[safeIndex + 1] ?? null;
  const prevStep = problem.vizSteps[safeIndex - 1];

  const { bookmarks, toggle: toggleBookmark } = useBookmarks(problem.slug, approachId);
  const { ratio, setRatio } = useSplitRatio(!inspectorMode);

  // Split handle drag state
  const panesRef = useRef<HTMLDivElement | null>(null);
  const [draggingSplit, setDraggingSplit] = useState(false);

  const changed = useMemo(() => changedWatches(prevStep, step), [prevStep, step]);

  useEffect(() => {
    if (!playing) return;
    if (safeIndex >= stepCount - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      onStepIndexChange(safeIndex + 1);
    }, SPEEDS[speedIdx].ms);
    return () => window.clearTimeout(timer);
  }, [playing, safeIndex, stepCount, speedIdx, onStepIndexChange]);

  const advance = () => {
    if (safeIndex < stepCount - 1) {
      onStepIndexChange(safeIndex + 1);
    }
  };

  const goTo = (i: number) => {
    setPlaying(false);
    onStepIndexChange(Math.max(0, Math.min(stepCount - 1, i)));
  };

  const togglePlay = () => {
    if (stepIndex >= stepCount - 1) {
      onStepIndexChange(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const toggleFullscreen = () => setFullscreen((f) => !f);

  const toggleCompare = () => {
    setCompareMode((m) => {
      const next = !m;
      if (!next) {
        setCompare({ a: null, b: null });
        setShowDrawer(false);
      }
      return next;
    });
  };

  const onComparePick = (i: number) => {
    setCompare((c) => {
      if (c.a === null) {
        return { a: i, b: null };
      }
      if (c.a === i) {
        // deselecting A cancels
        return { a: null, b: null };
      }
      const next = { a: c.a, b: i };
      setShowDrawer(true);
      return next;
    });
  };

  const jumpBookmark = (nth: number) => {
    const target = bookmarks[nth - 1];
    if (target !== undefined) goTo(target);
  };

  useShortcuts({
    onPlayPause: togglePlay,
    onStepBack: () => goTo(stepIndex - 1),
    onStepForward: () => goTo(stepIndex + 1),
    onFirst: () => goTo(0),
    onLast: () => goTo(stepCount - 1),
    onReset: () => goTo(0),
    onToggleQuiz: () => onQuizModeChange(!quizMode),
    onPrevProblem: onPrevProblem,
    onNextProblem: onNextProblem,
    onToggleHelp: () => setShowHelp((s) => !s),
    onToggleBookmark: () => toggleBookmark(safeIndex),
    onJumpBookmark: jumpBookmark,
    onToggleCompare: toggleCompare,
    onExitCompare: () => {
      setCompareMode(false);
      setCompare({ a: null, b: null });
      setShowDrawer(false);
    },
    onToggleFullscreen: toggleFullscreen,
    onExitFullscreen: () => setFullscreen(false),
  });

  // Split handle drag
  useEffect(() => {
    if (!draggingSplit) return;
    const onMove = (e: PointerEvent) => {
      const el = panesRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const r = (e.clientX - rect.left) / rect.width;
      setRatio(r);
    };
    const onUp = () => setDraggingSplit(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [draggingSplit, setRatio]);

  if (!step) {
    return (
      <section className="dry-run-stage" id="dry-run-stage" aria-label="Dry run">
        <p className="dry-run-caption">No steps for this approach yet.</p>
      </section>
    );
  }

  const playLabel = playing ? "Pause" : safeIndex >= stepCount - 1 ? "Restart" : "Play";
  const playSymbol = playing ? "❚❚" : safeIndex >= stepCount - 1 ? "↻" : "▶";

  const vizPane = (
    <div className="dry-run-viz-pane" id="dry-run-viz-pane">
      <div className="pane-heading">
        <div>
          <h3>Visualization</h3>
          <p>Watch the structure change</p>
        </div>
        <button
          type="button"
          className="viz-btn small fullscreen-toggle"
          onClick={toggleFullscreen}
          data-tooltip={fullscreen ? "Exit fullscreen (Esc)" : "Fullscreen viz (F)"}
          aria-pressed={fullscreen}
        >
          {fullscreen ? "🗗" : "⛶"}
        </button>
      </div>
      <div className="dry-run-viz-scroll">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${safeIndex}-${step.id}`}
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="dry-run-viz-inner"
          >
            {renderViz(step)}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );

  const codePane = (
    <div className="dry-run-code-pane">
      <div className="pane-heading code">
        <div>
          <h3>Code</h3>
          <p>Follow the executing line</p>
        </div>
      </div>
      <LiveCodePanel
        solutions={problem.solutions}
        highlightLines={step.highlightLines}
        language={language}
        onLanguageChange={onLanguageChange}
      />
    </div>
  );

  const filmstrip = (
    <PlayheadFilmstrip
      idPrefix="main"
      steps={problem.vizSteps}
      stepIndex={safeIndex}
      onScrub={goTo}
      bookmarks={bookmarks}
      onToggleBookmark={toggleBookmark}
      compareMode={compareMode}
      compareRange={compare.a === null && compare.b === null ? null : compare}
      onComparePick={onComparePick}
    />
  );

  const transport = (
    <>
      <div className="dry-run-progress-row">
        <ProgressBar current={safeIndex} total={stepCount} />
      </div>

      <div className="transport-row control-sheet">
        <div className="transport-section">
          <div className="control-group" role="group" aria-label="Step transport">
            <button type="button" className="viz-btn" onClick={() => goTo(0)} disabled={safeIndex === 0} aria-label="Reset to first step" data-tooltip="Reset (R)">↻</button>
            <button type="button" className="viz-btn" onClick={() => goTo(safeIndex - 1)} disabled={safeIndex === 0} aria-label="Previous step" data-tooltip="Previous (←)">‹</button>
            <button type="button" className="viz-btn viz-btn-primary" onClick={togglePlay} aria-label={playLabel} data-tooltip={`${playLabel} (Space)`}>{playSymbol}</button>
            <button type="button" className="viz-btn" onClick={() => goTo(safeIndex + 1)} disabled={safeIndex >= stepCount - 1} aria-label="Next step" data-tooltip="Next (→)">›</button>
          </div>
        </div>

        <div className="transport-section">
          {!quizMode && (
            <QuizMode
              enabled={quizMode}
              onToggle={onQuizModeChange}
              step={step}
              nextStep={nextStep}
              onAdvance={advance}
            />
          )}
          <button
            type="button"
            className={`viz-btn small ${compareMode ? "viz-btn-primary" : ""}`}
            onClick={toggleCompare}
            data-tooltip="A/B compare (C)"
            aria-pressed={compareMode}
          >
            ⇄ Compare
          </button>
          <label className="viz-speed" data-tooltip="Playback speed">
            Speed
            <select value={speedIdx} onChange={(e) => setSpeedIdx(Number(e.target.value))} aria-label="Playback speed">
              {SPEEDS.map((s, i) => (
                <option key={s.label} value={i}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="transport-section full-width filmstrip-section">
          {filmstrip}
          <button
            type="button"
            className="viz-btn small kbd-help-trigger"
            onClick={() => setShowHelp((s) => !s)}
            aria-label="Keyboard shortcuts help"
            data-tooltip="Shortcuts (?)"
          >
            ?
          </button>
          {showHelp && <KeyboardHelp onClose={() => setShowHelp(false)} />}
        </div>
      </div>

      <AnimatePresence>
        {showDrawer && compare.a !== null && compare.b !== null && (
          <StepCompareDrawer
            stepA={problem.vizSteps[compare.a]}
            stepB={problem.vizSteps[compare.b]}
            indexA={compare.a}
            indexB={compare.b}
            onClose={() => {
              setCompareMode(false);
              setCompare({ a: null, b: null });
              setShowDrawer(false);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );

  return (
    <section className="dry-run-stage" id="dry-run-stage" aria-label="Dry run">
      <OnboardingHint />

      <div className="dry-run-banner">
        <div className="dry-run-banner-left">
          {step.op && (
            <motion.span
              key={`${safeIndex}-${step.op}-${step.id}`}
              className={`op-badge tone-${opTone(step.op)}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              data-tooltip={`Operation: ${step.op}`}
            >
              {step.op}
            </motion.span>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${safeIndex}-${step.id}`}
              className="dry-run-caption-block"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <p className="dry-run-caption">{step.caption}</p>
              <WhyCue op={step.op} />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="dry-run-banner-right">
          {changed.length > 0 && safeIndex > 0 && (
            <span className="step-diff-badge" data-tooltip="Variables changed since previous step">
              {changed.slice(0, 4).map((c, i) => (
                <span key={`${c.name}-${i}`} className="step-diff-item">
                  <span className="step-diff-name">{c.name}</span>
                  <span className="step-diff-values">{c.from}→{c.to}</span>
                </span>
              ))}
              {changed.length > 4 && <span className="step-diff-more">+{changed.length - 4}</span>}
            </span>
          )}
          <span className="dry-run-step-count" aria-live="polite">
            {safeIndex + 1} / {stepCount}
          </span>
        </div>
      </div>

      <div
        className={`dry-run-panes ${draggingSplit ? "dragging" : ""}`}
        ref={panesRef}
        style={!inspectorMode ? { gridTemplateColumns: `${(ratio * 100).toFixed(2)}fr 10px ${(100 - ratio * 100).toFixed(2)}fr` } : undefined}
      >
        {vizPane}
        {!inspectorMode && (
          <div
            className="split-handle"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize viz and code panes"
            tabIndex={-1}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              setDraggingSplit(true);
            }}
          >
            <span className="split-grip" aria-hidden />
          </div>
        )}
        {codePane}
      </div>

      <div className="dry-run-footer">
        {quizMode && (
          <div className="quiz-panel-row">
            <QuizMode
              enabled={quizMode}
              onToggle={onQuizModeChange}
              step={step}
              nextStep={nextStep}
              onAdvance={advance}
            />
          </div>
        )}

        <div className={`dry-run-data-row ${(step.watches ?? []).length === 0 ? "no-watches" : ""}`} style={inspectorMode ? { display: "none" } : undefined}>
          <VarWatches watches={step.watches ?? []} />
          <OutputConsole step={step} />
        </div>

        {!fullscreen && transport}
      </div>

      <AnimatePresence>
        {fullscreen && (
          <motion.div
            className="viz-fullscreen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <button
              type="button"
              className="viz-btn small fullscreen-exit"
              onClick={() => setFullscreen(false)}
              data-tooltip="Exit fullscreen (Esc)"
              aria-label="Exit fullscreen"
            >
              ✕
            </button>
            <div className="viz-fullscreen-stage">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${safeIndex}-${step.id}`}
                  initial={{ opacity: 0.85 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className="dry-run-viz-inner"
                >
                  {renderViz(step)}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="viz-fullscreen-transport">{transport}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
