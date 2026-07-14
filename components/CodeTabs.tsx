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

type CodeTabsProps = {
  solutions: Record<Language, string>;
  highlightLines?: Partial<Record<Language, number[]>>;
  explanation: string;
  language?: Language;
  onLanguageChange?: (lang: Language) => void;
};

export function CodeTabs({
  solutions,
  highlightLines,
  explanation,
  language: controlledLang,
  onLanguageChange,
}: CodeTabsProps) {
  const [internalLang, setInternalLang] = useState<Language>("java");
  const lang = controlledLang ?? internalLang;
  const setLang = onLanguageChange ?? setInternalLang;
  const preRef = useRef<HTMLDivElement>(null);
  const lines = highlightLines?.[lang] ?? [];

  useEffect(() => {
    if (!lines.length || !preRef.current) return;
    const el = preRef.current.querySelector(
      `[data-line="${lines[0]}"]`,
    ) as HTMLElement | null;
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [lang, lines]);

  return (
    <section className="code-section">
      <div className="section-head">
        <h2>Solution code</h2>
        <p>{explanation}</p>
      </div>

      <div className="code-tabs" role="tablist" aria-label="Language">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={lang === tab.id}
            className={`code-tab ${lang === tab.id ? "active" : ""}`}
            onClick={() => setLang(tab.id)}
          >
            {tab.label}
          </button>
        ))}
        <CopyButton text={solutions[lang]} label="solution" />
      </div>

      <div className="code-panel" ref={preRef}>
        <SyntaxHighlighter
          language={TABS.find((t) => t.id === lang)!.prism}
          style={oneDark}
          showLineNumbers
          wrapLines
          customStyle={{
            margin: 0,
            borderRadius: "0 0 12px 12px",
            background: "var(--code-bg)",
            fontSize: "0.85rem",
            lineHeight: 1.55,
          }}
          lineProps={(lineNumber) => {
            const active = lines.includes(lineNumber);
            return {
              "data-line": lineNumber,
              style: {
                display: "block",
                background: active ? "var(--accent-22)" : undefined,
                borderLeft: active
                  ? "3px solid var(--accent)"
                  : "3px solid transparent",
                paddingLeft: "0.5rem",
              },
            };
          }}
        >
          {solutions[lang].trim()}
        </SyntaxHighlighter>
      </div>
    </section>
  );
}
