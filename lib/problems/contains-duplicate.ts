import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type ContainsDuplicateInput = {
  nums: number[];
};

export type ContainsDuplicateState = {
  nums: number[];
  currentIndex: number | null;
  seen: number[];
  current: number | null;
  foundDuplicate: boolean;
  duplicateValue: number | null;
  duplicateIndices: [number, number] | null;
  lookupResult: "idle" | "hit" | "miss";
  justAdded: number | null;
  done: boolean;
};

export function generateSteps(input: ContainsDuplicateInput): VizStep<ContainsDuplicateState>[] {
  const { nums } = input;
  const steps: VizStep<ContainsDuplicateState>[] = [];
  const seen = new Set<number>();
  const seenList: number[] = [];
  const uid = createStepIdFactory();

  const base = (partial: Partial<ContainsDuplicateState>): ContainsDuplicateState => ({
    nums,
    currentIndex: null,
    seen: [...seenList],
    current: null,
    foundDuplicate: false,
    duplicateValue: null,
    duplicateIndices: null,
    lookupResult: "idle",
    justAdded: null,
    done: false,
    ...partial,
  });

  const w = (partial: {
    i?: string;
    num?: string;
    seen?: string;
    result?: string;
  }): WatchVar[] => [
    { name: "i", value: partial.i ?? "—", tone: partial.i && partial.i !== "—" ? "accent" : "muted" },
    { name: "num", value: partial.num ?? "—", tone: partial.num ? "neutral" : "muted" },
    {
      name: "seen",
      value: partial.seen ?? (seenList.length ? `{ ${seenList.join(", ")} }` : "{}"),
      tone: "neutral",
    },
    ...(partial.result ? [{ name: "return", value: partial.result, tone: "success" as const }] : []),
  ];

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Create an empty hash set. We bloom each value into it as we scan.",
    highlightLines: { java: [3], python: [3], cpp: [4] },
    watches: w({}),
    state: base({}),
  });

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    const hit = seen.has(num);

    steps.push({
      id: uid(`i${i}-enter`),
      op: "ITERATE",
      caption: `i = ${i}. Inspect nums[${i}] = ${num}.`,
      highlightLines: { java: [4], python: [4], cpp: [5] },
      watches: w({ i: String(i), num: String(num) }),
      state: base({ currentIndex: i, current: num }),
    });

    steps.push({
      id: uid(`i${i}-lookup`),
      op: "LOOKUP",
      caption: `Is ${num} already in the set?`,
      highlightLines: { java: [5], python: [5], cpp: [6] },
      watches: w({ i: String(i), num: String(num) }),
      state: base({
        currentIndex: i,
        current: num,
        lookupResult: hit ? "hit" : "miss",
      }),
    });

    if (hit) {
      const firstIdx = nums.indexOf(num);
      steps.push({
        id: uid(`i${i}-hit`),
        op: "HIT",
        caption: `Collision! ${num} is already in the set (first seen at index ${firstIdx}). Return true.`,
        highlightLines: { java: [6], python: [6], cpp: [7] },
        watches: w({ i: String(i), num: String(num), result: "true" }),
        state: base({
          currentIndex: i,
          current: num,
          foundDuplicate: true,
          duplicateValue: num,
          duplicateIndices: [firstIdx, i],
          lookupResult: "hit",
        }),
      });
      steps.push({
        id: uid("done-true"),
        op: "RETURN",
        caption: `Duplicate found → return true.`,
        highlightLines: { java: [6], python: [6], cpp: [7] },
        watches: w({ i: String(i), num: String(num), result: "true" }),
        state: base({
          currentIndex: i,
          current: num,
          foundDuplicate: true,
          duplicateValue: num,
          duplicateIndices: [firstIdx, i],
          lookupResult: "hit",
          done: true,
        }),
      });
      return steps;
    }

    steps.push({
      id: uid(`i${i}-miss`),
      op: "MISS",
      caption: `Miss — ${num} is not yet in the set.`,
      highlightLines: { java: [5], python: [5], cpp: [6] },
      watches: w({ i: String(i), num: String(num) }),
      state: base({ currentIndex: i, current: num, lookupResult: "miss" }),
    });

    seen.add(num);
    seenList.push(num);
    steps.push({
      id: uid(`i${i}-store`),
      op: "PUT",
      caption: `Bloom ${num} into the set, then continue.`,
      highlightLines: { java: [8], python: [7], cpp: [9] },
      watches: w({ i: String(i), num: String(num) }),
      state: base({ currentIndex: i, current: num, justAdded: num }),
    });
  }

  steps.push({
    id: uid("done-false"),
    op: "RETURN",
    caption: "Scanned everything, no duplicates. Return false.",
    highlightLines: { java: [10], python: [8], cpp: [11] },
    watches: w({ result: "false" }),
    state: base({ done: true }),
  });

  return steps;
}

export const containsDuplicate: ProblemDefinition<ContainsDuplicateInput, ContainsDuplicateState> = {
  slug: "contains-duplicate",
  title: "Contains Duplicate",
  difficulty: "Easy",
  topics: ["Array", "Hash Map"],
  leetcodeId: 217,
  exampleInput: "nums = [1, 2, 3, 1]",
  statement:
    "Given an integer array nums, return true if any value appears at least twice in the array, and false if every element is distinct.",
  intuition:
    "A hash set answers 'have I seen this before?' in O(1). Walk the array once; if the current value is already in the set, you have a duplicate. Otherwise add it and keep going.",
  complexity: {
    time: "O(n) — one pass with O(1) set lookups",
    space: "O(n) — set may hold every element",
  },
  codeExplanation:
    "Initialize an empty HashSet. For each num, if the set already contains num, return true. Otherwise add num. If the loop finishes, return false.",
  defaultInput: { nums: [1, 2, 3, 1] },
  generateSteps,
  vizSteps: generateSteps({ nums: [1, 2, 3, 1] }),
  inputSchema: {
    fields: [{ key: "nums", label: "nums", type: "number[]" }],
  },
  solutions: {
    java: `class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            if (seen.contains(num)) {
                return true;
            }
            seen.add(num);
        }
        return false;
    }
}`,
    python: `class Solution:
    def containsDuplicate(self, nums: list[int]) -> bool:
        seen = set()
        for num in nums:
            if num in seen:
                return True
            seen.add(num)
        return False`,
    cpp: `class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        for (int num : nums) {
            if (seen.count(num)) {
                return true;
            }
            seen.insert(num);
        }
        return false;
    }
};`,
  },
};
