import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type MoveZeroesInput = {
  nums: number[];
};

export type MoveZeroesState = {
  nums: number[];
  slow: number;
  fast: number | null;
  phase: "init" | "scan" | "swap" | "skip" | "done";
  swappedFast: number | null;
  partitionIndex: number;
  done: boolean;
};

export function generateSteps(input: MoveZeroesInput): VizStep<MoveZeroesState>[] {
  const steps: VizStep<MoveZeroesState>[] = [];
  const nums = [...input.nums];
  const uid = createStepIdFactory();
  let slow = 0;

  const base = (partial: Partial<MoveZeroesState>): MoveZeroesState => ({
    nums: [...nums],
    slow,
    fast: null,
    phase: "init",
    swappedFast: null,
    partitionIndex: slow,
    done: false,
    ...partial,
  });

  const w = (partial: {
    slow?: string;
    fast?: string;
    val?: string;
    result?: string;
  }): WatchVar[] => [
    { name: "slow", value: partial.slow ?? String(slow), tone: "accent" },
    {
      name: "fast",
      value: partial.fast ?? "—",
      tone: partial.fast && partial.fast !== "—" ? "accent" : "muted",
    },
    {
      name: "nums[fast]",
      value: partial.val ?? "—",
      tone: partial.val ? "neutral" : "muted",
    },
    {
      name: "nums",
      value: partial.result ?? `[${nums.join(", ")}]`,
      tone: "success",
    },
  ];

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "slow marks the next slot for a non-zero value. Start it at 0.",
    highlightLines: { java: [3], python: [3], cpp: [4] },
    watches: w({}),
    state: base({ phase: "init" }),
  });

  for (let fast = 0; fast < nums.length; fast++) {
    const val = nums[fast];

    steps.push({
      id: uid(`f${fast}-enter`),
      op: "ITERATE",
      caption: `fast = ${fast}, nums[fast] = ${val}.`,
      highlightLines: { java: [4], python: [4], cpp: [5] },
      watches: w({ fast: String(fast), val: String(val) }),
      state: base({ phase: "scan", fast }),
    });

    if (val !== 0) {
      steps.push({
        id: uid(`f${fast}-check`),
        op: "READ",
        caption: `${val} ≠ 0 — swap it into slot slow = ${slow}.`,
        highlightLines: { java: [5], python: [5], cpp: [6] },
        watches: w({ fast: String(fast), val: String(val) }),
        state: base({ phase: "scan", fast }),
      });

      if (fast !== slow) {
        const tmp = nums[slow];
        nums[slow] = nums[fast];
        nums[fast] = tmp;
        steps.push({
          id: uid(`f${fast}-swap`),
          op: "WRITE",
          caption: `Swap nums[${slow}] ↔ nums[${fast}]. Array → [${nums.join(", ")}].`,
          highlightLines: { java: [6, 7, 8], python: [6], cpp: [7] },
          watches: w({ fast: String(fast), val: String(val) }),
          state: base({ phase: "swap", fast, swappedFast: fast }),
        });
      } else {
        steps.push({
          id: uid(`f${fast}-noswap`),
          op: "WRITE",
          caption: `fast === slow, no swap needed — the value is already in place.`,
          highlightLines: { java: [6, 7, 8], python: [6], cpp: [7] },
          watches: w({ fast: String(fast), val: String(val) }),
          state: base({ phase: "swap", fast, swappedFast: fast }),
        });
      }

      slow++;
      steps.push({
        id: uid(`f${fast}-advance`),
        op: "ITERATE",
        caption: `Advance slow → ${slow} (next non-zero slot).`,
        highlightLines: { java: [9], python: [7], cpp: [8] },
        watches: w({ fast: String(fast), val: String(val) }),
        state: base({ phase: "scan", fast }),
      });
    } else {
      steps.push({
        id: uid(`f${fast}-skip`),
        op: "READ",
        caption: `${val} === 0 — leave it; fast moves on. Zeroes cascade right automatically.`,
        highlightLines: { java: [5], python: [5], cpp: [6] },
        watches: w({ fast: String(fast), val: String(val) }),
        state: base({ phase: "skip", fast }),
      });
    }
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Scan complete. All non-zeroes are front-loaded; zeroes fill the tail → [${nums.join(", ")}].`,
    highlightLines: { java: [11], python: [4], cpp: [10] },
    watches: w({ result: `[${nums.join(", ")}]` }),
    state: base({ phase: "done", done: true, partitionIndex: slow }),
  });

  return steps;
}

export const moveZeroes: ProblemDefinition<MoveZeroesInput, MoveZeroesState> = {
  slug: "move-zeroes",
  title: "Move Zeroes",
  difficulty: "Easy",
  topics: ["Array", "Two Pointers"],
  leetcodeId: 283,
  exampleInput: "nums = [0, 1, 0, 3, 12]",
  statement:
    "Given an integer array nums, move all 0's to the end of it while maintaining the relative order of the non-zero elements. The operation must be performed in-place without making a copy of the array.",
  intuition:
    "Use a slow pointer that points at the next slot to receive a non-zero. Walk fast across the array; whenever nums[fast] is non-zero, swap it into slow and bump slow. Zeroes naturally collect on the right.",
  complexity: {
    time: "O(n) — single pass with fast",
    space: "O(1) — in-place swaps",
  },
  codeExplanation:
    "Initialize slow = 0. For each fast, if nums[fast] ≠ 0, swap nums[slow] with nums[fast] and increment slow. Non-zeroes stay in order; zeroes end up after slow.",
  defaultInput: { nums: [0, 1, 0, 3, 12] },
  generateSteps,
  vizSteps: generateSteps({ nums: [0, 1, 0, 3, 12] }),
  inputSchema: {
    fields: [{ key: "nums", label: "nums", type: "number[]" }],
  },
  solutions: {
    java: `class Solution {
    public void moveZeroes(int[] nums) {
        int slow = 0;
        for (int fast = 0; fast < nums.length; fast++) {
            if (nums[fast] != 0) {
                int tmp = nums[slow];
                nums[slow] = nums[fast];
                nums[fast] = tmp;
                slow++;
            }
        }
    }
}`,
    python: `class Solution:
    def moveZeroes(self, nums: list[int]) -> None:
        slow = 0
        for fast in range(len(nums)):
            if nums[fast] != 0:
                nums[slow], nums[fast] = nums[fast], nums[slow]
                slow += 1`,
    cpp: `class Solution {
public:
    void moveZeroes(vector<int>& nums) {
        int slow = 0;
        for (int fast = 0; fast < (int)nums.size(); fast++) {
            if (nums[fast] != 0) {
                swap(nums[slow], nums[fast]);
                slow++;
            }
        }
    }
};`,
  },
};
