"use client";

import { useCallback, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

type Pan = { x: number; y: number };

type PanZoomContainerProps = {
  children: React.ReactNode;
  className?: string;
  minZoom?: number;
  maxZoom?: number;
};

/** Wraps an SVG (or any content) with wheel-zoom, drag-pan, and reset controls.
 *  Wheel zooms only with ctrl/meta (trackpad pinch) or when "zoom mode" is on,
 *  so plain scrolling falls through to the surrounding scroll container. */
export function PanZoomContainer({
  children,
  className = "",
  minZoom = 0.5,
  maxZoom = 3,
}: PanZoomContainerProps) {
  const reduced = useReducedMotion();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Pan>({ x: 0, y: 0 });
  const [zoomMode, setZoomMode] = useState(false);
  const drag = useRef<{ start: Pan; origin: Pan; moved: boolean } | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const clampZoom = (z: number) => Math.min(maxZoom, Math.max(minZoom, z));

  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      const wantsZoom = e.ctrlKey || e.metaKey || zoomMode;
      if (!wantsZoom) return; // let the page scroll
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      setZoom((z) => clampZoom(z * factor));
    },
    [zoomMode],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (target.closest(".panzoom-controls") || target.closest("button")) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      drag.current = { start: { x: e.clientX, y: e.clientY }, origin: pan, moved: false };
    },
    [pan],
  );

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.start.x;
    const dy = e.clientY - drag.current.start.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.current.moved = true;
    setPan({ x: drag.current.origin.x + dx, y: drag.current.origin.y + dy });
  }, []);

  const endDrag = useCallback((e: React.PointerEvent) => {
    if (drag.current) {
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      drag.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomBy = useCallback((factor: number) => setZoom((z) => clampZoom(z * factor)), []);

  return (
    <div
      className={`panzoom-viewport ${zoomMode ? "zoom-mode" : ""}`}
      ref={viewportRef}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={reset}
      data-reduced={reduced ? "" : undefined}
    >
      <div
        className="panzoom-inner"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
      >
        {children}
      </div>
      <div className="panzoom-controls" role="group" aria-label="Zoom controls">
        <button type="button" onClick={() => zoomBy(1.2)} aria-label="Zoom in">＋</button>
        <button type="button" onClick={() => zoomBy(1 / 1.2)} aria-label="Zoom out">－</button>
        <button
          type="button"
          onClick={() => setZoomMode((m) => !m)}
          aria-label="Toggle zoom mode"
          aria-pressed={zoomMode}
          data-tooltip={zoomMode ? "Zoom mode on (click to turn off)" : "Zoom mode (scroll to zoom)"}
        >
          {zoomMode ? "🔍" : "⤢"}
        </button>
        <button type="button" onClick={reset} aria-label="Reset view">⟲</button>
      </div>
      <span className="panzoom-hint" aria-hidden>
        {zoomMode ? "scroll to zoom · drag to pan" : "ctrl+scroll to zoom · drag to pan · double-click to reset"}
      </span>
    </div>
  );
}
