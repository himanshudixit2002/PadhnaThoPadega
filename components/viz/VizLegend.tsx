"use client";

type LegendItem = {
  label: string;
  swatch: "current" | "visited" | "structure" | "result" | "miss" | "idle";
};

export function VizLegend({ items }: { items: LegendItem[] }) {
  return (
    <ul className="viz-legend" aria-label="Legend">
      {items.map((item) => (
        <li key={item.label}>
          <span className={`legend-swatch ${item.swatch}`} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
