import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type ClimbingStairsInput = {
  n: number;
};

export type ClimbingStairsState = {
  n: number;
  dp: (number | null)[];
  focusIndex: number | null;
  fromLeft: number | null;
  fromRight: number | null;
  formula: string | null;
  activeSteps: number;
  flyingTokens: [number, number] | null;
};

export function generateSteps(input: ClimbingStairsInput): VizStep<ClimbingStairsState>[] {
  const { n } = input;
  const dp: (number | null)[] = Array(n + 1).fill(null);
  const steps: VizStep<ClimbingStairsState>[] = [];
  const uid = createStepIdFactory();

  const base = (partial: Partial<ClimbingStairsState>): ClimbingStairsState => ({
    n,
    dp: [...dp],
    focusIndex: null,
    fromLeft: null,
    fromRight: null,
    formula: null,
    activeSteps: 0,
    flyingTokens: null,
    ...partial,
  });

  const w = (partial: { i?: string; a?: string; b?: string; dpi?: string }): WatchVar[] => [
    { name: "i", value: partial.i ?? "—", tone: partial.i ? "accent" : "muted" },
    { name: "dp[i-1]", value: partial.a ?? "—", tone: partial.a ? "neutral" : "muted" },
    { name: "dp[i-2]", value: partial.b ?? "—", tone: partial.b ? "neutral" : "muted" },
    { name: "dp[i]", value: partial.dpi ?? "—", tone: partial.dpi ? "success" : "muted" },
  ];

  steps.push({
    id: uid("alloc"),
    op: "ALLOC",
    caption: `n = ${n}. Allocate dp[0..${n}].`,
    highlightLines: { java: [3, 4], python: [4], cpp: [4, 5] },
    watches: w({}),
    state: base({}),
  });

  if (n >= 1) {
    dp[1] = 1;
    steps.push({
      id: uid("base1"),
      op: "BASE",
      caption: "dp[1] = 1 — only one single step.",
      highlightLines: { java: [5], python: [5], cpp: [6] },
      watches: w({ i: "1", dpi: "1" }),
      state: base({ dp: [...dp], focusIndex: 1, formula: "dp[1] = 1", activeSteps: 1 }),
    });
  }

  if (n >= 2) {
    dp[2] = 2;
    steps.push({
      id: uid("base2"),
      op: "BASE",
      caption: "dp[2] = 2 — (1+1) or a single 2-step.",
      highlightLines: { java: [6], python: [5], cpp: [7] },
      watches: w({ i: "2", dpi: "2" }),
      state: base({ dp: [...dp], focusIndex: 2, formula: "dp[2] = 2", activeSteps: 2 }),
    });
  }

  for (let i = 3; i <= n; i++) {
    dp[i] = (dp[i - 1] ?? 0) + (dp[i - 2] ?? 0);
    const a = dp[i - 1]!;
    const b = dp[i - 2]!;
    const val = dp[i]!;

    steps.push({
      id: uid(`i${i}-read`),
      op: "READ",
      caption: `i = ${i}. Read dp[${i - 1}]=${a} and dp[${i - 2}]=${b}.`,
      highlightLines: { java: [7, 8], python: [6, 7], cpp: [8, 9] },
      watches: w({ i: String(i), a: String(a), b: String(b) }),
      state: base({ dp: [...dp], focusIndex: i, fromLeft: i - 1, fromRight: i - 2, formula: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}]`, activeSteps: i - 1, flyingTokens: [i - 1, i - 2] }),
    });

    steps.push({
      id: uid(`i${i}-write`),
      op: i === n ? "RETURN" : "WRITE",
      caption: `dp[${i}] = ${a} + ${b} = ${val}.${i === n ? ` Return ${val}.` : ""}`,
      highlightLines: i === n ? { java: [8, 10], python: [7, 8], cpp: [9, 11] } : { java: [8], python: [7], cpp: [9] },
      watches: w({ i: String(i), a: String(a), b: String(b), dpi: String(val) }),
      state: base({ dp: [...dp], focusIndex: i, fromLeft: i - 1, fromRight: i - 2, formula: `dp[${i}] = ${a} + ${b} = ${val}`, activeSteps: i }),
    });
  }

  return steps;
}

export const climbingStairs: ProblemDefinition<ClimbingStairsInput, ClimbingStairsState> = {
  slug: "climbing-stairs",
  title: "Climbing Stairs",
  difficulty: "Easy",
  topics: ["DP", "Math"],
  leetcodeId: 70,
  exampleInput: "n = 5",
  statement:
    "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
  intuition:
    "To reach step i you either came from i−1 (one step) or i−2 (two steps). So ways(i) = ways(i−1) + ways(i−2) — the Fibonacci recurrence. Base cases: 1 way to stand on step 1, 2 ways to reach step 2.",
  complexity: {
    time: "O(n) — fill the DP array once",
    space: "O(n) — or O(1) with two rolling variables",
  },
  codeExplanation:
    "Create dp[0..n]. Set dp[1]=1, dp[2]=2. For i from 3 to n, dp[i] = dp[i-1] + dp[i-2]. Return dp[n].",
  defaultInput: { n: 5 },
  generateSteps,
  vizSteps: generateSteps({ n: 5 }),
  inputSchema: {
    fields: [{ key: "n", label: "n", type: "number", min: 1, max: 12 }],
  },
  solutions: {
    java: `class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int[] dp = new int[n + 1];
        dp[1] = 1;
        dp[2] = 2;
        for (int i = 3; i <= n; i++) {
            dp[i] = dp[i - 1] + dp[i - 2];
        }
        return dp[n];
    }
}`,
    python: `class Solution:
    def climbStairs(self, n: int) -> int:
        if n <= 2:
            return n
        dp = [0] * (n + 1)
        dp[1], dp[2] = 1, 2
        for i in range(3, n + 1):
            dp[i] = dp[i - 1] + dp[i - 2]
        return dp[n]`,
    cpp: `class Solution {
public:
    int climbStairs(int n) {
        if (n <= 2) return n;
        vector<int> dp(n + 1);
        dp[1] = 1;
        dp[2] = 2;
        for (int i = 3; i <= n; i++) {
            dp[i] = dp[i - 1] + dp[i - 2];
        }
        return dp[n];
    }
};`,
  },
};
