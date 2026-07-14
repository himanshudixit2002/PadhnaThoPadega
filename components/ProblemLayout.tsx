"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { DryRunStage } from "./DryRunStage";
import { CodeTabs } from "./CodeTabs";
import { InputEditor } from "./InputEditor";
import { AuthBar } from "./AuthBar";
import { VarWatches } from "./VarWatches";
import { OutputConsole } from "./OutputConsole";
import { useProblemProgress } from "@/lib/useProblemProgress";
import { getAdjacentSlugs } from "@/lib/problems";
import { kineticPop, opTone } from "@/lib/motion";
import type { Language, ProblemApproach, ProblemDefinition, VizStep } from "@/lib/types";

type ProblemLayoutProps = {
  problem: ProblemDefinition;
  vizSteps: VizStep[];
  onInputChange: (input: unknown) => void;
  renderViz: (step: VizStep) => ReactNode;
  approaches?: ProblemApproach[];
  activeApproachId?: string;
  onApproachChange?: (id: string) => void;
};

const CINEMA_KEY = "cinema-v1";
const WIDE_QUERY = "(min-width: 1600px)";

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

const RAIL_SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["Space"], label: "Play / pause" },
  { keys: ["←", "→"], label: "Step back / forward" },
  { keys: ["Home", "End"], label: "First / last" },
  { keys: ["R"], label: "Reset" },
  { keys: ["[", "]"], label: "Prev / next problem" },
];

/** Complexity magnitude → tone bucket for badges / comparison strip. */
function complexityTone(time: string): "good" | "ok" | "bad" {
  const t = time.toLowerCase();
  if (/\b(2\^?n|n\^?3|n\^?4|n\^?\d|exp|factorial|n!)/.test(t) || t.includes("2ⁿ")) return "bad";
  if (t.includes("n²") || t.includes("n^2") || t.includes("n2")) return "bad";
  if (t.includes("n log n") || t.includes("nlogn")) return "ok";
  if (/\bo\(1\)/.test(t) || /\bo\(log/.test(t) || /\bo\(n\)/.test(t) || t.includes("o(n)")) return "good";
  if (t.includes("o(n)") || t.includes("o(1)") || t.includes("o(log")) return "good";
  return "ok";
}

/** Short role label + icon for an approach. */
function approachRole(a: ProblemApproach, isDefault: boolean): { icon: string; tag: string } {
  if (a.id === "brute-force" || /brute/i.test(a.label)) return { icon: "⚡", tag: "Brute" };
  if (a.kind === "pattern") return { icon: "▦", tag: "Pattern" };
  if (isDefault) return { icon: "★", tag: "Optimal" };
  return { icon: "◆", tag: "Alternate" };
}

/** One-line trade-off note comparing active vs the optimal (default) approach. */
function tradeOffNote(active: ProblemApproach, approaches: ProblemApproach[]): string {
  const def = approaches.find((a) => a.id !== active.id && approachRole(a, true).tag === "Optimal") ?? approaches[0];
  if (!def || def.id === active.id) return "";
  const sameTime = def.complexity.time === active.complexity.time;
  const sameSpace = def.complexity.space === active.complexity.space;
  if (sameTime && sameSpace) return "Same asymptotics as the optimal approach — different style.";
  const slower = !sameTime;
  const heavier = !sameSpace;
  if (slower && heavier) return `Slower than ${def.label} (${active.complexity.time} vs ${def.complexity.time}) and uses more space.`;
  if (slower) return `Slower than ${def.label} (${active.complexity.time} vs ${def.complexity.time}) but uses ${active.complexity.space}.`;
  if (heavier) return `Faster or equal to ${def.label}, but uses more space (${active.complexity.space} vs ${def.complexity.space}).`;
  return `Faster than ${def.label} (${active.complexity.time} vs ${def.complexity.time}).`;
}

export function ProblemLayout({
  problem,
  vizSteps,
  onInputChange,
  renderViz,
  approaches,
  activeApproachId,
  onApproachChange,
}: ProblemLayoutProps) {
  const router = useRouter();
  const [input, setInput] = useState<Record<string, unknown>>(() => problem.defaultInput as Record<string, unknown>);
  const [language, setLanguage] = useState<Language>("java");
  const [quizMode, setQuizMode] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [cinema, setCinema] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [history, setHistory] = useState<
    { uid: number; id: string; op?: string; caption: string }[]
  >([]);
  const wide = useMediaQuery(WIDE_QUERY);
  const toastTimer = useRef<number | undefined>(undefined);
  const historyUid = useRef(0);
  const { stepIndex, setStepIndex } = useProblemProgress(
    problem.slug,
    vizSteps.length,
    activeApproachId ?? "default",
  );
  const step = vizSteps[stepIndex] ?? vizSteps[0];
  const { prev, next } = getAdjacentSlugs(problem.slug);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      setCinema(window.localStorage.getItem(CINEMA_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(CINEMA_KEY, cinema ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [cinema]);

  useEffect(() => {
    if (!step.op) return;
    const entry = {
      uid: ++historyUid.current,
      id: step.id,
      op: step.op,
      caption: step.caption,
    };
    // Allow revisiting a step later in the trail; only skip consecutive duplicates.
    setHistory((h) => (h[0]?.id === entry.id ? h : [entry, ...h].slice(0, 5)));
  }, [step.id, step.op, step.caption]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const handleInputChange = (next: Record<string, unknown>) => {
    setInput(next);
    onInputChange(next);
    setStepIndex(0);
  };

  const goToProblem = (slug?: string) => {
    if (slug) router.push(`/problems/${slug}`);
  };

  const toggleCinema = () => {
    setCinema((c) => {
      const next = !c;
      setToast(next ? "Cinema mode on" : "Cinema mode off");
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(null), 1600);
      return next;
    });
  };

  const difficultyClass =
    problem.difficulty === "Easy"
      ? "diff-easy"
      : problem.difficulty === "Medium"
        ? "diff-medium"
        : "diff-hard";

  return (
    <div className={`problem-page ${cinema ? "cinema" : ""}`}>
      <a href="#dry-run-stage" className="skip-link">Skip to dry run</a>

      <header className="problem-header compact">
        <Link href="/" className="back-link">
          ← Problems
        </Link>
        <div className="problem-header-main">
          <span className="leetcode-id">#{problem.leetcodeId}</span>
          <h1>{problem.title}</h1>
          <span className={`diff-badge ${difficultyClass}`}>
            {problem.difficulty}
          </span>
          <p className="example-input">{problem.exampleInput}</p>
        </div>
        <AuthBar />
        <nav className="problem-nav" aria-label="Problem navigation">
          <button
            type="button"
            className="viz-btn"
            onClick={() => goToProblem(prev)}
            disabled={!prev}
            data-tooltip="Previous problem ([)"
          >
            ‹ Prev
          </button>
          <button
            type="button"
            className="viz-btn"
            onClick={() => goToProblem(next)}
            disabled={!next}
            data-tooltip="Next problem (])"
          >
            Next ›
          </button>
          <motion.button
            key={cinema ? "cinema-on" : "cinema-off"}
            type="button"
            className={`cinema-toggle ${cinema ? "active" : ""}`}
            onClick={toggleCinema}
            data-tooltip="Cinema wide mode"
            aria-pressed={cinema}
            variants={kineticPop}
            initial="initial"
            animate="animate"
            style={{ marginLeft: "auto" }}
          >
            <span className="cinema-toggle-icon" aria-hidden>⛶</span>
            Cinema
          </motion.button>
        </nav>
      </header>

      <div className="input-bar">
        <button type="button" className="viz-btn" onClick={() => setShowInput((s) => !s)}>
          {showInput ? "Hide input" : "Edit input"}
        </button>
      </div>

      {showInput && problem.inputSchema && (
        <InputEditor
          schema={problem.inputSchema}
          value={input}
          onChange={handleInputChange}
          onReset={() => handleInputChange(problem.defaultInput as Record<string, unknown>)}
        />
      )}

      {approaches && approaches.length > 1 && onApproachChange && (
        <section className="approach-switcher" aria-label="Solution approaches">
          <div className="approach-switcher-head">
            <h2 className="approach-switcher-title">Approaches</h2>
            <p className="approach-switcher-hint">
              {approaches.length} ways to solve this — pick one to swap the dry-run, code &amp; complexity
            </p>
          </div>

          <div className="approach-cards" role="tablist">
            {approaches.map((a) => {
              const active = a.id === activeApproachId;
              const isDefault = a.id === (problem.defaultApproachId ?? approaches[0]?.id);
              const role = approachRole(a, isDefault);
              const tone = complexityTone(a.complexity.time);
              return (
                <motion.button
                  key={a.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  layoutId={active ? "approach-active-border" : undefined}
                  className={`approach-card ${active ? "active" : ""} ${a.kind === "pattern" ? "pattern" : "interactive"}`}
                  onClick={() => {
                    onApproachChange(a.id);
                    setStepIndex(0);
                    setHistory([]);
                  }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="approach-card-top">
                    <span className="approach-card-icon" aria-hidden>{role.icon}</span>
                    {active && (
                      <motion.span
                        className="approach-now-playing"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.18 }}
                      >
                        <span className="approach-now-playing-dot" aria-hidden />
                        Now playing
                      </motion.span>
                    )}
                  </span>
                  <span className="approach-card-label">{a.label}</span>
                  <span className="approach-card-role">{role.tag}</span>
                  <span className={`approach-complexity-badge tone-${tone}`}>{a.complexity.time}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="approach-compare-strip" role="table" aria-label="Complexity comparison">
            <div className="approach-compare-row approach-compare-head">
              <span>Approach</span>
              <span>Time</span>
              <span>Space</span>
            </div>
            {approaches.map((a) => {
              const active = a.id === activeApproachId;
              const tone = complexityTone(a.complexity.time);
              return (
                <div
                  key={a.id}
                  className={`approach-compare-row ${active ? "active" : ""}`}
                  role="row"
                >
                  <span className="approach-compare-name">
                    {approachRole(a, a.id === (problem.defaultApproachId ?? approaches[0]?.id)).icon}{" "}
                    {a.label}
                  </span>
                  <span className={`approach-complexity-badge tone-${tone}`}>{a.complexity.time}</span>
                  <span className="approach-compare-space">{a.complexity.space}</span>
                </div>
              );
            })}
          </div>

          {(() => {
            const active = approaches.find((a) => a.id === activeApproachId) ?? approaches[0];
            const role = approachRole(active, active.id === (problem.defaultApproachId ?? approaches[0]?.id));
            const note = tradeOffNote(active, approaches);
            return (
              <div className="approach-summary-block">
                <div className="approach-summary-head">
                  <span className="approach-summary-icon" aria-hidden>{role.icon}</span>
                  <h3 className="approach-summary-title">{active.label}</h3>
                  <span className={`approach-summary-tag tag-${role.tag.toLowerCase()}`}>{role.tag}</span>
                </div>
                <p className="approach-summary-text">{active.summary}</p>
                {note && <p className="approach-summary-tradeoff">{note}</p>}
                <p className="approach-summary-hint">
                  Switching regenerates the dry-run steps and the code panel below.
                </p>
              </div>
            );
          })()}
        </section>
      )}

      <div className="problem-body">
        <DryRunStage
          problem={{ ...problem, vizSteps }}
          stepIndex={stepIndex}
          onStepIndexChange={setStepIndex}
          language={language}
          onLanguageChange={setLanguage}
          renderViz={renderViz}
          quizMode={quizMode}
          onQuizModeChange={setQuizMode}
          onPrevProblem={() => goToProblem(prev)}
          onNextProblem={() => goToProblem(next)}
          inspectorMode={wide}
          approachId={activeApproachId ?? "default"}
        />

        <aside className="inspector-rail" aria-label="Step inspector">
          <div className="inspector-block inspector-intuition">
            <h3>Intuition · complexity</h3>
            <p className="statement">{problem.statement}</p>
            <h3 style={{ marginTop: "0.5rem" }}>Intuition</h3>
            <p>{problem.intuition}</p>
            <div className="complexity-row">
              <div>
                <span className="complexity-label">Time</span>
                <p>{problem.complexity.time}</p>
              </div>
              <div>
                <span className="complexity-label">Space</span>
                <p>{problem.complexity.space}</p>
              </div>
            </div>
          </div>

          <div className="inspector-block inspector-live">
            <h3>Live watches</h3>
            <VarWatches watches={step.watches ?? []} />
            <h3 style={{ marginTop: "0.6rem" }}>Output</h3>
            <OutputConsole step={step} />
          </div>

          <div className="inspector-block inspector-history">
            <h3>Why-cue history</h3>
            {history.length === 0 ? (
              <p style={{ color: "var(--ink-muted)", fontSize: "0.85rem" }}>Step forward to collect ops.</p>
            ) : (
              <ul className="inspector-history-list">
                {history.map((h) => (
                  <li key={h.uid} className="inspector-history-item">
                    {h.op && (
                      <span className={`op-badge tone-${opTone(h.op)}`}>{h.op}</span>
                    )}
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {h.caption}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="inspector-block inspector-shortcuts">
            <h3>Shortcuts</h3>
            <ul>
              {RAIL_SHORTCUTS.map((s) => (
                <li key={s.label}>
                  <span>{s.label}</span>
                  <span className="kbd-group">
                    {s.keys.map((k, i) => (
                      <span key={k}>
                        {i > 0 && <span className="kbd-sep"> / </span>}
                        <kbd className="kbd">{k}</kbd>
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <details className="fold-section fold-intuition">
        <summary>Problem · intuition · complexity</summary>
        <div className="fold-body explain-section">
          <p className="statement">{problem.statement}</p>
          <h3>Intuition</h3>
          <p>{problem.intuition}</p>
          <div className="complexity-row">
            <div>
              <span className="complexity-label">Time</span>
              <p>{problem.complexity.time}</p>
            </div>
            <div>
              <span className="complexity-label">Space</span>
              <p>{problem.complexity.space}</p>
            </div>
          </div>
        </div>
      </details>

      <details className="fold-section">
        <summary>Full solution reference</summary>
        <div className="fold-body">
          <CodeTabs
            solutions={problem.solutions}
            highlightLines={step.highlightLines}
            explanation={problem.codeExplanation}
            language={language}
            onLanguageChange={setLanguage}
          />
        </div>
      </details>

      {toast && <div className="copy-toast" role="status">{toast}</div>}
    </div>
  );
}
