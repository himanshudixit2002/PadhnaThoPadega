import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type MergeIntervalsInput = {
  intervals: [number, number][];
};

export type IntervalBar = {
  id: string;
  start: number;
  end: number;
  merged?: boolean;
  overlap?: boolean;
};

export type MergeIntervalsState = {
  timelineMin: number;
  timelineMax: number;
  intervals: IntervalBar[];
  sorted: IntervalBar[];
  currentIndex: number | null;
  comparingWith: string | null;
  result: IntervalBar[];
  phase: "raw" | "sorted" | "merging" | "done";
  showOverlap: boolean;
};

export function generateSteps(input: MergeIntervalsInput): VizStep<MergeIntervalsState>[] {
  const raw = input.intervals.map(([start, end], i) => ({ id: `i${i}`, start, end }));
  const sorted = [...raw].sort((a, b) => a.start - b.start || a.end - b.end);
  const result: IntervalBar[] = [];
  const uid = createStepIdFactory();

  const allValues = input.intervals.flat();
  const min = allValues.length ? Math.min(...allValues) - 1 : 0;
  const max = allValues.length ? Math.max(...allValues) + 2 : 20;

  const steps: VizStep<MergeIntervalsState>[] = [];

  const base = (partial: Partial<MergeIntervalsState>): MergeIntervalsState => ({
    timelineMin: min,
    timelineMax: max,
    intervals: raw,
    sorted: [...sorted],
    currentIndex: null,
    comparingWith: null,
    result: [...result],
    phase: "raw",
    showOverlap: false,
    ...partial,
  });

  const w = (partial: { i?: string; cur?: string; last?: string; result?: string }): WatchVar[] => [
    { name: "i", value: partial.i ?? "—", tone: partial.i ? "accent" : "muted" },
    { name: "interval", value: partial.cur ?? "—", tone: partial.cur ? "accent" : "muted" },
    { name: "last", value: partial.last ?? "—", tone: partial.last ? "neutral" : "muted" },
    { name: "merged", value: partial.result ?? "[]", tone: "success" },
  ];

  steps.push({
    id: uid("raw"),
    op: "INPUT",
    caption: "Input intervals laid on a timeline.",
    highlightLines: { java: [2], python: [2], cpp: [3] },
    watches: w({ result: "[]" }),
    state: base({}),
  });

  steps.push({
    id: uid("sort"),
    op: "SORT",
    caption: "Sort by start time so overlaps become adjacent.",
    highlightLines: { java: [2], python: [2], cpp: [3] },
    watches: w({ result: "[]" }),
    state: base({ phase: "sorted" }),
  });

  for (let i = 0; i < sorted.length; i++) {
    const cur = sorted[i];

    if (result.length === 0) {
      result.push({ ...cur });
      steps.push({
        id: uid(`seed${i}`),
        op: "SEED",
        caption: `Seed merged with the first interval [${cur.start}, ${cur.end}].`,
        highlightLines: { java: [5], python: [5], cpp: [6] },
        watches: w({ i: String(i), cur: `[${cur.start}, ${cur.end}]`, last: `[${cur.start}, ${cur.end}]`, result: `[[${cur.start}, ${cur.end}]]` }),
        state: base({ currentIndex: i, phase: "merging" }),
      });
      continue;
    }

    const last = result[result.length - 1];
    const overlap = cur.start <= last.end;

    steps.push({
      id: uid(`compare${i}`),
      op: "COMPARE",
      caption: `[${cur.start}, ${cur.end}] ${overlap ? "overlaps" : "does not overlap"} [${last.start}, ${last.end}].`,
      highlightLines: { java: [4, 5], python: [4, 5], cpp: [5, 6] },
      watches: w({ i: String(i), cur: `[${cur.start}, ${cur.end}]`, last: `[${last.start}, ${last.end}]`, result: `[${result.map(r => `[${r.start}, ${r.end}]`).join(", ")}]` }),
      state: base({ currentIndex: i, comparingWith: last.id, phase: "merging", showOverlap: overlap }),
    });

    if (overlap) {
      last.end = Math.max(last.end, cur.end);
      last.merged = true;
      steps.push({
        id: uid(`merge${i}`),
        op: "MERGE",
        caption: `Extend last.end = max(${last.start}, ${cur.end}) → [${last.start}, ${last.end}].`,
        highlightLines: { java: [7, 8], python: [7], cpp: [8] },
        watches: w({ i: String(i), cur: `[${cur.start}, ${cur.end}]`, last: `[${last.start}, ${last.end}]`, result: `[${result.map(r => `[${r.start}, ${r.end}]`).join(", ")}]` }),
        state: base({ currentIndex: i, comparingWith: last.id, phase: "merging" }),
      });
    } else {
      result.push({ ...cur });
      steps.push({
        id: uid(`append${i}`),
        op: "APPEND",
        caption: `No overlap — append [${cur.start}, ${cur.end}].`,
        highlightLines: { java: [5], python: [5], cpp: [6] },
        watches: w({ i: String(i), cur: `[${cur.start}, ${cur.end}]`, last: `[${last.start}, ${last.end}]`, result: `[${result.map(r => `[${r.start}, ${r.end}]`).join(", ")}]` }),
        state: base({ currentIndex: i, phase: "merging" }),
      });
    }
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Done. Merged intervals: [${result.map(r => `[${r.start}, ${r.end}]`).join(", ")}].`,
    highlightLines: { java: [11], python: [8], cpp: [11] },
    watches: w({ result: `[${result.map(r => `[${r.start}, ${r.end}]`).join(", ")}]` }),
    state: base({ phase: "done" }),
  });

  return steps;
}

export const mergeIntervals: ProblemDefinition<MergeIntervalsInput, MergeIntervalsState> = {
  slug: "merge-intervals",
  title: "Merge Intervals",
  difficulty: "Medium",
  topics: ["Intervals", "Sorting"],
  leetcodeId: 56,
  exampleInput: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
  statement:
    "Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals and return an array of the non-overlapping intervals that cover all the intervals in the input.",
  intuition:
    "Sort intervals by start time so overlaps become adjacent. Keep a running “current” merged interval. If the next interval starts before or at the current end, extend the end; otherwise push current and start a new one.",
  complexity: {
    time: "O(n log n) — dominated by sorting",
    space: "O(n) — output list (ignoring sort space)",
  },
  codeExplanation:
    "Sort by start. Seed result with the first interval. For each next interval, if it overlaps the last in result, update last.end = max(last.end, next.end); else append next.",
  defaultInput: { intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] },
  generateSteps,
  vizSteps: generateSteps({ intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] }),
  inputSchema: {
    fields: [{ key: "intervals", label: "intervals", type: "intervals" }],
  },
  solutions: {
    java: `class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
        List<int[]> merged = new ArrayList<>();
        for (int[] interval : intervals) {
            if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < interval[0]) {
                merged.add(interval);
            } else {
                merged.get(merged.size() - 1)[1] =
                    Math.max(merged.get(merged.size() - 1)[1], interval[1]);
            }
        }
        return merged.toArray(new int[merged.size()][]);
    }
}`,
    python: `class Solution:
    def merge(self, intervals: list[list[int]]) -> list[list[int]]:
        intervals.sort(key=lambda x: x[0])
        merged = []
        for start, end in intervals:
            if not merged or merged[-1][1] < start:
                merged.append([start, end])
            else:
                merged[-1][1] = max(merged[-1][1], end)
        return merged`,
    cpp: `class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        vector<vector<int>> merged;
        for (auto& interval : intervals) {
            if (merged.empty() || merged.back()[1] < interval[0]) {
                merged.push_back(interval);
            } else {
                merged.back()[1] = max(merged.back()[1], interval[1]);
            }
        }
        return merged;
    }
};`,
  },
};
