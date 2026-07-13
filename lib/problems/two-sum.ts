import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type TwoSumInput = {
  nums: number[];
  target: number;
};

export type TwoSumState = {
  nums: number[];
  target: number;
  currentIndex: number | null;
  map: Record<string, number>;
  complement: number | null;
  lookingUp: number | null;
  foundPair: [number, number] | null;
  mapHighlightKey: string | null;
  probeActive: boolean;
  lookupResult: "idle" | "miss" | "hit";
};

export function generateSteps(input: TwoSumInput): VizStep<TwoSumState>[] {
  const { nums, target } = input;
  const steps: VizStep<TwoSumState>[] = [];
  const map: Record<string, number> = {};
  const uid = createStepIdFactory();

  const base = (partial: Partial<TwoSumState>): TwoSumState => ({
    nums,
    target,
    currentIndex: null,
    map: { ...map },
    complement: null,
    lookingUp: null,
    foundPair: null,
    mapHighlightKey: null,
    probeActive: false,
    lookupResult: "idle",
    ...partial,
  });

  const watches = (partial: {
    i?: string;
    num?: string;
    complement?: string;
    result?: string;
  }): WatchVar[] => [
    { name: "i", value: partial.i ?? "—", tone: partial.i && partial.i !== "—" ? "accent" : "muted" },
    { name: "nums[i]", value: partial.num ?? "—", tone: partial.num && partial.num !== "—" ? "neutral" : "muted" },
    { name: "complement", value: partial.complement ?? "—", tone: partial.complement && partial.complement !== "—" ? "accent" : "muted" },
    { name: "map", value: partial.result ? "{ ... }" : Object.keys(map).length ? `{ ${Object.entries(map).map(([k, v]) => `${k}→${v}`).join(", ")} }` : "{}", tone: "neutral" },
    ...(partial.result
      ? [{ name: "return", value: partial.result, tone: "success" as const }]
      : []),
  ];

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Create an empty hash map. We will store value → index as we scan.",
    highlightLines: { java: [3], python: [2], cpp: [3] },
    watches: watches({}),
    state: base({}),
  });

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    const complement = target - num;
    const key = String(num);
    const compKey = String(complement);
    const found = map[compKey] !== undefined;

    steps.push({
      id: uid(`i${i}-enter`),
      op: "ITERATE",
      caption: `i = ${i}. Current value nums[${i}] = ${num}.`,
      highlightLines: { java: [4], python: [3], cpp: [4] },
      watches: watches({ i: String(i), num: String(num) }),
      state: base({ currentIndex: i }),
    });

    steps.push({
      id: uid(`i${i}-complement`),
      op: "COMPUTE",
      caption: `complement = ${target} − ${num} = ${complement}.`,
      highlightLines: { java: [5], python: [4], cpp: [5] },
      watches: watches({ i: String(i), num: String(num), complement: String(complement) }),
      state: base({ currentIndex: i, complement }),
    });

    steps.push({
      id: uid(`i${i}-lookup`),
      op: "LOOKUP",
      caption: `Probe the map for key ${complement}…`,
      highlightLines: { java: [6], python: [5], cpp: [6] },
      watches: watches({ i: String(i), num: String(num), complement: String(complement) }),
      state: base({
        currentIndex: i,
        complement,
        lookingUp: complement,
        probeActive: true,
        lookupResult: found ? "hit" : "miss",
      }),
    });

    if (found) {
      const pair: [number, number] = [map[compKey], i];
      steps.push({
        id: uid(`i${i}-hit`),
        op: "HIT",
        caption: `Hit! Map has ${complement} at index ${map[compKey]}.`,
        highlightLines: { java: [6], python: [5], cpp: [6] },
        watches: watches({ i: String(i), num: String(num), complement: String(complement) }),
        state: base({
          currentIndex: i,
          complement,
          lookingUp: complement,
          probeActive: true,
          lookupResult: "hit",
        }),
      });
      steps.push({
        id: uid("return"),
        op: "RETURN",
        caption: `Return [${pair[0]}, ${pair[1]}] because nums[${pair[0]}] + nums[${pair[1]}] = ${nums[pair[0]]} + ${nums[pair[1]]} = ${target}.`,
        highlightLines: { java: [7], python: [6], cpp: [7] },
        watches: watches({ i: String(i), num: String(num), complement: String(complement), result: `[${pair[0]}, ${pair[1]}]` }),
        state: base({
          currentIndex: i,
          complement,
          lookingUp: complement,
          foundPair: pair,
          lookupResult: "hit",
        }),
      });
      return steps;
    }

    steps.push({
      id: uid(`i${i}-miss`),
      op: "MISS",
      caption: `Miss — ${complement} is not in the map yet.`,
      highlightLines: { java: [6], python: [5], cpp: [6] },
      watches: watches({ i: String(i), num: String(num), complement: String(complement) }),
      state: base({
        currentIndex: i,
        complement,
        lookingUp: complement,
        probeActive: true,
        lookupResult: "miss",
      }),
    });

    map[key] = i;
    steps.push({
      id: uid(`i${i}-store`),
      op: "PUT",
      caption: `Store ${num} → ${i} in the map, then continue.`,
      highlightLines: { java: [9], python: [7], cpp: [9] },
      watches: watches({ i: String(i), num: String(num), complement: String(complement) }),
      state: base({
        currentIndex: i,
        complement,
        map: { ...map },
        mapHighlightKey: key,
      }),
    });
  }

  steps.push({
    id: uid("no-solution"),
    op: "RETURN",
    caption: "No pair found. Return [].",
    highlightLines: { java: [11], python: [8], cpp: [11] },
    watches: watches({ result: "[]" }),
    state: base({}),
  });

  return steps;
}

export const twoSum: ProblemDefinition<TwoSumInput, TwoSumState> = {
  slug: "two-sum",
  title: "Two Sum",
  difficulty: "Easy",
  topics: ["Array", "Hash Map", "Two Pointers"],
  leetcodeId: 1,
  exampleInput: "nums = [2, 7, 11, 15], target = 9",
  statement:
    "Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. You may assume that each input has exactly one solution, and you may not use the same element twice.",
  intuition:
    "Instead of checking every pair (O(n²)), walk the array once and store each value's index in a hash map. For the current number x, look up whether target − x was already seen. If yes, you have the answer in constant time.",
  complexity: {
    time: "O(n) — one pass over the array with O(1) hash lookups",
    space: "O(n) — hash map stores up to n elements",
  },
  codeExplanation:
    "Initialize an empty HashMap from value → index. For each index i, compute complement = target − nums[i]. If the map already contains the complement, return [map.get(complement), i]. Otherwise store nums[i] → i and continue.",
  defaultInput: { nums: [2, 7, 11, 15], target: 9 },
  generateSteps,
  vizSteps: generateSteps({ nums: [2, 7, 11, 15], target: 9 }),
  inputSchema: {
    fields: [
      { key: "nums", label: "nums", type: "number[]" },
      { key: "target", label: "target", type: "number" },
    ],
  },
  solutions: {
    java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[] {};
    }
}`,
    python: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in seen:
                return [seen[complement], i]
            seen[num] = i
        return []`,
    cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> map;
        for (int i = 0; i < (int)nums.size(); i++) {
            int complement = target - nums[i];
            if (map.count(complement)) {
                return {map[complement], i};
            }
            map[nums[i]] = i;
        }
        return {};
    }
};`,
  },
};
