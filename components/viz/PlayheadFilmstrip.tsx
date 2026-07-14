"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { opTone } from "@/lib/motion";
import type { VizStep } from "@/lib/types";

type CompareRange = { a: number | null; b: number | null } | null;

type PlayheadFilmstripProps = {
  steps: VizStep[];
  stepIndex: number;
  onScrub: (i: number) => void;
  bookmarks?: number[];
  onToggleBookmark?: (i: number) => void;
  compareRange?: CompareRange;
  onComparePick?: (i: number) => void;
  compareMode?: boolean;
  /** Unique prefix so the playhead layoutId never collides across instances. */
  idPrefix?: string;
};

/** Op-type filmstrip: colored segments + drag-scrub + bookmark ticks + compare markers. */
export function PlayheadFilmstrip({
  steps,
  stepIndex,
  onScrub,
  bookmarks = [],
  onToggleBookmark,
  compareRange,
  onComparePick,
  compareMode = false,
  idPrefix = "main",
}: PlayheadFilmstripProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const hoverRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState<{ i: number; x: number } | null>(null);

  const indexFromClientX = useCallback((clientX: number) => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const frac = (clientX - rect.left) / Math.max(rect.width, 1);
    const i = Math.round(frac * (steps.length - 1));
    return Math.min(steps.length - 1, Math.max(0, i));
  }, [steps.length]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (compareMode) {
        onComparePick?.(indexFromClientX(e.clientX));
        return;
      }
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setDragging(true);
      onScrub(indexFromClientX(e.clientX));
    },
    [compareMode, onComparePick, onScrub, indexFromClientX],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const i = indexFromClientX(e.clientX);
      setHover({ i, x: e.clientX });
      if (dragging) onScrub(i);
    },
    [dragging, onScrub, indexFromClientX],
  );

  const endDrag = useCallback((e: React.PointerEvent) => {
    if (dragging) {
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      setDragging(false);
    }
    setHover(null);
  }, [dragging]);

  useEffect(() => {
    if (!dragging) setHover(null);
  }, [dragging]);

  const segments = steps.map((s, i) => ({
    i,
    op: s.op,
    tone: opTone(s.op),
    isBookmarked: bookmarks.includes(i),
    isA: compareRange?.a === i,
    isB: compareRange?.b === i,
  }));

  const playheadPct = steps.length > 1 ? (stepIndex / (steps.length - 1)) * 100 : 0;
  const hoverStep = hover ? steps[hover.i] : null;

  // Edge-clamp the hover card so it never spills outside the filmstrip track.
  const hoverLeft = (() => {
    if (!hover) return 0;
    const track = trackRef.current;
    if (!track) return hover.x;
    const rect = track.getBoundingClientRect();
    const cardW = hoverRef.current?.offsetWidth ?? 180;
    const half = cardW / 2;
    const localX = hover.x - rect.left;
    return Math.min(Math.max(localX, half), Math.max(rect.width - half, half));
  })();

  return (
    <div className="filmstrip-wrap">
      {bookmarks.length > 0 && (
        <div className="filmstrip-ticks" aria-hidden>
          {bookmarks.map((i) => (
            <span
              key={i}
              className="filmstrip-tick"
              style={{ left: `${steps.length > 1 ? (i / (steps.length - 1)) * 100 : 0}%` }}
              title={`Bookmark · step ${i + 1}`}
            />
          ))}
        </div>
      )}
      <div
        className="filmstrip-track"
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Scrub steps"
        aria-valuemin={0}
        aria-valuemax={Math.max(steps.length - 1, 0)}
        aria-valuenow={stepIndex}
        aria-valuetext={`Step ${stepIndex + 1} of ${steps.length}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => setHover(null)}
      >
        <div className="filmstrip-segments">
          {segments.map((seg) => (
            <button
              key={seg.i}
              type="button"
              className={`filmstrip-seg tone-${seg.tone} ${seg.i === stepIndex ? "current" : ""} ${seg.isBookmarked ? "bookmarked" : ""} ${seg.isA ? "is-a" : ""} ${seg.isB ? "is-b" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                if (compareMode) onComparePick?.(seg.i);
                else onScrub(seg.i);
              }}
              aria-label={`Step ${seg.i + 1}${seg.op ? ` · ${seg.op}` : ""}`}
            />
          ))}
        </div>
        <motion.div
          className="filmstrip-playhead"
          layoutId={`filmstrip-playhead-${idPrefix}`}
          animate={{ left: `${playheadPct}%` }}
          transition={{ type: "tween", duration: 0.12 }}
          aria-hidden
        />
      </div>

      {onToggleBookmark && (
        <button
          type="button"
          className={`viz-btn small filmstrip-bookmark-btn ${bookmarks.includes(stepIndex) ? "active" : ""}`}
          onClick={() => onToggleBookmark(stepIndex)}
          data-tooltip="Bookmark this step (b)"
          aria-pressed={bookmarks.includes(stepIndex)}
        >
          {bookmarks.includes(stepIndex) ? "⚑" : "⚐"} <span>Mark</span>
        </button>
      )}

      {hover && hoverStep && (
        <div
          className="filmstrip-hover"
          ref={hoverRef}
          style={{ left: hoverLeft }}
          aria-hidden
        >
          <span className="filmstrip-hover-step">Step {hover.i + 1}</span>
          {hoverStep.op && <span className={`filmstrip-hover-op tone-${opTone(hoverStep.op)}`}>{hoverStep.op}</span>}
          <span className="filmstrip-hover-caption">{hoverStep.caption.slice(0, 60)}{hoverStep.caption.length > 60 ? "…" : ""}</span>
        </div>
      )}
    </div>
  );
}
