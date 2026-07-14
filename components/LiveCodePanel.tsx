"use client";

import { useEffect, useRef, useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { CopyButton } from "./CopyButton";
import type { Language } from "@/lib/types";

const TABS: { id: Language; label: string; prism: string }[] = [
  { id: "java", label: "Java", prism: "java" },
  { id: "python", label: "Python", prism: "python" },
  { id: "cpp", label: "C++", prism: "cpp" },
];

type LiveCodePanelProps = {
  solutions: Record<Language, string>;
  highlightLines?: Partial<Record<Language, number[]>>;
  language: Language;
  onLanguageChange: (lang: Language) => void;
};

export function LiveCodePanel({
  solutions,
  highlightLines,
  language,
  onLanguageChange,
}: LiveCodePanelProps) {
  const preRef = useRef<HTMLDivElement>(null);
  const lines = highlightLines?.[language] ?? [];
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    setPulseKey((k) => k + 1);
  }, [lines.join(","), language]);

  useEffect(() => {
    if (!lines.length || !preRef.current) return;
    const el = preRef.current.querySelector(
      `[data-line="${lines[0]}"]`,
    ) as HTMLElement | null;
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [language, lines]);

  return (
    <div className="live-code-panel">
      <div className="live-code-header sticky">
        <span className="live-code-title">Executing</span>
        <div className="live-code-tabs" role="tablist" aria-label="Language">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={language === tab.id}
              className={`live-code-tab ${language === tab.id ? "active" : ""}`}
              onClick={() => onLanguageChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <CopyButton text={solutions[language]} label="code" />
      </div>

      <div className="live-code-body" ref={preRef} data-pulse={pulseKey}>
        <SyntaxHighlighter
          language={TABS.find((t) => t.id === language)!.prism}
          style={oneDark}
          showLineNumbers
          wrapLines
          customStyle={{
            margin: 0,
            background: "var(--code-bg)",
            fontSize: "0.82rem",
            lineHeight: 1.55,
            padding: "0.65rem 0.5rem 1rem 0",
          }}
          lineProps={(lineNumber) => {
            const active = lines.includes(lineNumber);
            return {
              "data-line": lineNumber,
              className: `code-line-${active ? "active" : "idle"}${
                !active && lines.length ? " dimmed" : ""
              }`,
              title: active ? "Current step" : undefined,
            };
          }}
        >
          {solutions[language].trim()}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
