import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type NumberOfIslandsInput = {
  grid: number[][];
};

export type CellStatus = "unvisited" | "exploring" | "visited" | "water";

export type NumberOfIslandsState = {
  grid: number[][];
  status: CellStatus[][];
  current: [number, number] | null;
  ripple: [number, number] | null;
  count: number;
  justIncremented: boolean;
  scanned: boolean[][];
  currentScan: [number, number] | null;
  islandStarted: boolean;
  done: boolean;
};

export function generateSteps(input: NumberOfIslandsInput): VizStep<NumberOfIslandsState>[] {
  const { grid } = input;
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  const steps: VizStep<NumberOfIslandsState>[] = [];

  const status: CellStatus[][] = grid.map((row) =>
    row.map((v) => (v === 1 ? "unvisited" : "water"))
  );
  const scanned: boolean[][] = grid.map((row) => row.map(() => false));

  let count = 0;
  const uid = createStepIdFactory();
  const rippleCell: [number, number] | null = null;

  const base = (partial: Partial<NumberOfIslandsState>): NumberOfIslandsState => ({
    grid,
    status: status.map((r) => [...r]),
    current: null,
    ripple: rippleCell,
    count,
    justIncremented: false,
    scanned: scanned.map((r) => [...r]),
    currentScan: null,
    islandStarted: false,
    done: false,
    ...partial,
  });

  const w = (partial: {
    r?: string;
    c?: string;
    cell?: string;
    count?: string;
    result?: string;
  }): WatchVar[] => [
    { name: "r", value: partial.r ?? "—", tone: partial.r && partial.r !== "—" ? "accent" : "muted" },
    { name: "c", value: partial.c ?? "—", tone: partial.c && partial.c !== "—" ? "accent" : "muted" },
    {
      name: "cell",
      value: partial.cell ?? "—",
      tone: partial.cell ? "neutral" : "muted",
    },
    {
      name: "islands",
      value: partial.count ?? String(count),
      tone: count > 0 ? "success" : "muted",
    },
    ...(partial.result ? [{ name: "return", value: partial.result, tone: "success" as const }] : []),
  ];

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "count = 0. Scan every cell; when we find unvisited land, flood-fill the whole island.",
    highlightLines: { java: [3, 4], python: [3, 4], cpp: [4, 5] },
    watches: w({}),
    state: base({}),
  });

  function dfs(r: number, c: number) {
    if (r < 0 || c < 0 || r >= rows || c >= cols) {
      steps.push({
        id: uid(`dfs-oob-${r}-${c}`),
        op: "READ",
        caption: `Out of bounds at (${r}, ${c}) — backtrack.`,
        highlightLines: { java: [17], python: [13, 14], cpp: [17] },
        watches: w({ r: String(r), c: String(c), cell: "oob" }),
        state: base({ current: [r, c] }),
      });
      return;
    }
    if (status[r][c] !== "unvisited") {
      steps.push({
        id: uid(`dfs-skip-${r}-${c}`),
        op: "READ",
        caption: `(${r}, ${c}) is ${status[r][c] === "water" ? "water" : "already visited"} — backtrack.`,
        highlightLines: { java: [18], python: [15, 16], cpp: [18] },
        watches: w({ r: String(r), c: String(c), cell: String(grid[r][c]) }),
        state: base({ current: [r, c] }),
      });
      return;
    }

    status[r][c] = "exploring";
    steps.push({
      id: uid(`dfs-visit-${r}-${c}`),
      op: "VISIT",
      caption: `Sink (${r}, ${c}) — mark visited and ripple outward.`,
      highlightLines: { java: [19], python: [17], cpp: [19] },
      watches: w({ r: String(r), c: String(c), cell: "1" }),
      state: base({ current: [r, c], ripple: [r, c] }),
    });
    status[r][c] = "visited";

    const dirs: [number, number, string][] = [
      [r + 1, c, "down"],
      [r - 1, c, "up"],
      [r, c + 1, "right"],
      [r, c - 1, "left"],
    ];
    for (const [nr, nc, dir] of dirs) {
      steps.push({
        id: uid(`dfs-probe-${r}-${c}-${dir}`),
        op: "LOOKUP",
        caption: `Probe ${dir} → (${nr}, ${nc}).`,
        highlightLines: { java: [20, 21, 22, 23], python: [18, 19, 20, 21], cpp: [20, 21, 22, 23] },
        watches: w({ r: String(r), c: String(c) }),
        state: base({ current: [r, c] }),
      });
      dfs(nr, nc);
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      scanned[r][c] = true;
      steps.push({
        id: uid(`scan-${r}-${c}`),
        op: "ITERATE",
        caption: `Scan (${r}, ${c}).`,
        highlightLines: { java: [5, 6], python: [5, 6], cpp: [6, 7] },
        watches: w({ r: String(r), c: String(c), cell: String(grid[r][c]) }),
        state: base({ currentScan: [r, c] }),
      });

      if (status[r][c] === "unvisited") {
        steps.push({
          id: uid(`found-${r}-${c}`),
          op: "HIT",
          caption: `Unvisited land at (${r}, ${c}) — start a new island.`,
          highlightLines: { java: [7, 8], python: [7, 8], cpp: [8, 9] },
          watches: w({ r: String(r), c: String(c), cell: "1" }),
          state: base({ currentScan: [r, c], current: [r, c], islandStarted: true }),
        });

        dfs(r, c);

        count++;
        steps.push({
          id: uid(`count-${r}-${c}`),
          op: "WRITE",
          caption: `Island fully sunk. count = ${count}.`,
          highlightLines: { java: [9], python: [9], cpp: [10] },
          watches: w({ r: String(r), c: String(c), count: String(count) }),
          state: base({ currentScan: [r, c], justIncremented: true }),
        });
      } else {
        steps.push({
          id: uid(`skip-${r}-${c}`),
          op: "READ",
          caption:
            status[r][c] === "water"
              ? `(${r}, ${c}) is water — skip.`
              : `(${r}, ${c}) already visited — skip.`,
          highlightLines: { java: [7], python: [7], cpp: [8] },
          watches: w({ r: String(r), c: String(c), cell: String(grid[r][c]) }),
          state: base({ currentScan: [r, c] }),
        });
      }
    }
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Scan complete. Return count = ${count}.`,
    highlightLines: { java: [13], python: [10], cpp: [14] },
    watches: w({ result: String(count) }),
    state: base({ done: true }),
  });

  return steps;
}

export const numberOfIslands: ProblemDefinition<NumberOfIslandsInput, NumberOfIslandsState> = {
  slug: "number-of-islands",
  title: "Number of Islands",
  difficulty: "Medium",
  topics: ["Graph", "BFS", "DFS", "Union-Find"],
  leetcodeId: 200,
  exampleInput: "grid = [[1,1,0,0,0],[1,1,0,0,0],[0,0,1,0,0],[0,0,0,1,1]]",
  statement:
    "Given an m x n 2D binary grid which represents a map of '1's (land) and '0's (water), return the number of islands. An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are surrounded by water.",
  intuition:
    "Walk every cell. When you hit unvisited land, that is a new island — flood-fill (DFS) the whole connected land mass, sinking each cell to visited as you go, then increment the count. Each cell is touched a constant number of times.",
  complexity: {
    time: "O(m·n) — each cell visited once",
    space: "O(m·n) — recursion stack in the worst case",
  },
  codeExplanation:
    "Nested loops scan the grid. On unvisited land, call dfs which bounds-checks, skips water/visited, marks the cell, then recurses into the four neighbours. After dfs returns, increment count. Return count.",
  defaultInput: {
    grid: [
      [1, 1, 0, 0, 0],
      [1, 1, 0, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 0, 1, 1],
    ],
  },
  generateSteps,
  vizSteps: generateSteps({
    grid: [
      [1, 1, 0, 0, 0],
      [1, 1, 0, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 0, 1, 1],
    ],
  }),
  inputSchema: {
    fields: [{ key: "grid", label: "grid (0/1 rows)", type: "number[]" }],
  },
  solutions: {
    java: `class Solution {
    public int numIslands(char[][] grid) {
        int count = 0;
        int rows = grid.length, cols = grid[0].length;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == '1') {
                    dfs(grid, r, c);
                    count++;
                }
            }
        }
        return count;
    }

    private void dfs(char[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) return;
        if (grid[r][c] != '1') return;
        grid[r][c] = '0';
        dfs(grid, r + 1, c);
        dfs(grid, r - 1, c);
        dfs(grid, r, c + 1);
        dfs(grid, r, c - 1);
    }
}`,
    python: `class Solution:
    def numIslands(self, grid: list[list[str]]) -> int:
        rows, cols = len(grid), len(grid[0])
        count = 0
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] == "1":
                    self.dfs(grid, r, c)
                    count += 1
        return count

    def dfs(self, grid, r, c):
        if r < 0 or c < 0 or r >= len(grid) or c >= len(grid[0]):
            return
        if grid[r][c] != "1":
            return
        grid[r][c] = "0"
        self.dfs(grid, r + 1, c)
        self.dfs(grid, r - 1, c)
        self.dfs(grid, r, c + 1)
        self.dfs(grid, r, c - 1)`,
    cpp: `class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        int rows = grid.size(), cols = grid[0].size();
        int count = 0;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == '1') {
                    dfs(grid, r, c);
                    count++;
                }
            }
        }
        return count;
    }
    void dfs(vector<vector<char>>& grid, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)grid.size() || c >= (int)grid[0].size()) return;
        if (grid[r][c] != '1') return;
        grid[r][c] = '0';
        dfs(grid, r + 1, c);
        dfs(grid, r - 1, c);
        dfs(grid, r, c + 1);
        dfs(grid, r, c - 1);
    }
};`,
  },
};
