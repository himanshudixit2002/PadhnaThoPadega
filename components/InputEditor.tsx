"use client";

import { useState } from "react";
import type { FieldType, InputSchema } from "@/lib/types";

type InputEditorProps<T> = {
  schema: InputSchema<T>;
  value: T;
  onChange: (value: T) => void;
  onReset: () => void;
};

export function InputEditor<T extends Record<string, unknown>>({
  schema,
  value,
  onChange,
  onReset,
}: InputEditorProps<T>) {
  const [raw, setRaw] = useState<Record<string, string>>(() => toRawStrings(value, schema));

  function update<K extends keyof T>(key: K, rawString: string) {
    const next = { ...raw, [key as string]: rawString };
    setRaw(next);
    const parsed = parseValue(key as string, rawString, schema);
    if (parsed !== undefined) {
      onChange({ ...value, [key]: parsed } as T);
    }
  }

  return (
    <div className="input-editor">
      {schema.fields.map((field) => (
        <label key={field.key as string} className="input-field">
          <span>{field.label}</span>
          <input
            type={field.type === "number" ? "number" : "text"}
            value={raw[field.key as string] ?? ""}
            onChange={(e) => update(field.key as keyof T, e.target.value)}
            min={field.min}
            max={field.max}
          />
        </label>
      ))}
      <button type="button" className="viz-btn" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}

function toRawStrings<T>(value: T, schema: InputSchema<T>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const field of schema.fields) {
    const v = value[field.key as keyof T];
    out[field.key as string] = formatValue(field.type, v);
  }
  return out;
}

function formatValue(type: FieldType, value: unknown): string {
  if (value === undefined || value === null) return "";
  if (type === "number") return String(value);
  if (type === "number[]") return JSON.stringify(value);
  if (type === "intervals") return JSON.stringify(value);
  return String(value);
}

function parseValue<T>(key: string, raw: string, schema: InputSchema<T>): unknown | undefined {
  const field = schema.fields.find((f) => (f.key as string) === key);
  if (!field) return undefined;

  if (field.type === "number") {
    const n = Number(raw);
    return Number.isNaN(n) ? undefined : n;
  }

  if (field.type === "number[]") {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return undefined;
      return parsed.map((x) => Number(x));
    } catch {
      return undefined;
    }
  }

  if (field.type === "intervals") {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return undefined;
      return parsed.map((pair) => [Number(pair[0]), Number(pair[1])]);
    } catch {
      return undefined;
    }
  }

  return raw;
}
