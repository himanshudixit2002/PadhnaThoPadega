"use client";

import { useState } from "react";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <button
      type="button"
      className={`copy-btn ${copied ? "copied" : ""}`}
      onClick={() => void handleCopy()}
      aria-label={copied ? "Copied" : `Copy ${label}`}
      data-tooltip={copied ? "Copied!" : `Copy ${label}`}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
