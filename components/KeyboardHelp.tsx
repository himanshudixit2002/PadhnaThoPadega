"use client";

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["Space"], label: "Play / pause" },
  { keys: ["←", "→"], label: "Step back / forward" },
  { keys: ["Home", "End"], label: "First / last step" },
  { keys: ["R"], label: "Reset to start" },
  { keys: ["Q"], label: "Toggle quiz mode" },
  { keys: ["[", "]"], label: "Prev / next problem" },
  { keys: ["?"], label: "Toggle this help" },
];

export function KeyboardHelp({ onClose }: { onClose: () => void }) {
  return (
    <div className="kbd-help" role="dialog" aria-label="Keyboard shortcuts">
      <h4>Shortcuts</h4>
      <ul>
        {SHORTCUTS.map((s) => (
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
      <button type="button" className="viz-btn small" onClick={onClose} style={{ marginTop: "0.6rem" }}>
        Close
      </button>
    </div>
  );
}
