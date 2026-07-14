"use client";

export function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${total ? ((current + 1) / total) * 100 : 0}%` }} />
      <span className="progress-text">
        {current + 1} / {total}
      </span>
    </div>
  );
}
