import type { Language, ProblemApproach, ProblemDefinition, VizStep } from "@/lib/types";
import { primaryTopic } from "@/lib/catalogTags";
import {
  generateGenericSteps,
  intuitionFor,
  patternSolutions,
  type GenericInput,
} from "@/lib/problems/generic/buildGenericProblem";
import { topicApproachSpecs } from "@/lib/problems/generic/approachesByTopic";
import { createStepIdFactory } from "@/lib/uniqueStepId";
import type { TwoSumInput, TwoSumState } from "@/lib/problems/two-sum";
import { generateSteps as generateTwoSumHash } from "@/lib/problems/two-sum";
import type { ClimbingStairsInput, ClimbingStairsState } from "@/lib/problems/climbing-stairs";
import { generateSteps as generateClimbingDp } from "@/lib/problems/climbing-stairs";
import type { ContainsDuplicateInput, ContainsDuplicateState } from "@/lib/problems/contains-duplicate";
import { generateSteps as generateContainsHash } from "@/lib/problems/contains-duplicate";
import type { ValidAnagramInput, ValidAnagramState } from "@/lib/problems/valid-anagram";
import { generateSteps as generateAnagramCount } from "@/lib/problems/valid-anagram";
import type { MoveZeroesInput, MoveZeroesState } from "@/lib/problems/move-zeroes";
import { generateSteps as generateMoveZeroesTwoPtr } from "@/lib/problems/move-zeroes";
import type { BuySellStockInput, BuySellStockState } from "@/lib/problems/best-time-to-buy-and-sell-stock";
import { generateSteps as generateBuySellOnePass } from "@/lib/problems/best-time-to-buy-and-sell-stock";
import type { LongestSubstringInput, LongestSubstringState } from "@/lib/problems/longest-substring-without-repeating-characters";
import { generateSteps as generateLongestWindow } from "@/lib/problems/longest-substring-without-repeating-characters";
import type { KthLargestInput, KthLargestState } from "@/lib/problems/kth-largest-element-in-an-array";
import { generateSteps as generateKthHeap } from "@/lib/problems/kth-largest-element-in-an-array";
import {
  buildEdges as buildLevelEdges,
  type LevelOrderInput,
  type LevelOrderState,
} from "@/lib/problems/binary-tree-level-order";
import { generateSteps as generateLevelOrderBfs } from "@/lib/problems/binary-tree-level-order";
import type { ReverseLinkedListInput, ReverseLinkedListState } from "@/lib/problems/reverse-linked-list";
import { generateSteps as generateReverseIterative } from "@/lib/problems/reverse-linked-list";
import type { MaxDepthInput, MaxDepthState } from "@/lib/problems/maximum-depth-of-binary-tree";
import { generateSteps as generateMaxDepthRecursion } from "@/lib/problems/maximum-depth-of-binary-tree";
import type { NumberOfIslandsInput, NumberOfIslandsState, CellStatus } from "@/lib/problems/number-of-islands";
import { generateSteps as generateIslandsDfs } from "@/lib/problems/number-of-islands";
import type { ValidParenthesesInput, ValidParenthesesState } from "@/lib/problems/valid-parentheses";
import { generateSteps as generateValidParenthesesStack } from "@/lib/problems/valid-parentheses";
import type { MergeIntervalsInput, MergeIntervalsState, IntervalBar } from "@/lib/problems/merge-intervals";
import { generateSteps as generateMergeSort } from "@/lib/problems/merge-intervals";
import type { MinStackInput, MinStackState } from "@/lib/problems/min-stack";
import { generateSteps as generateMinStackAux } from "@/lib/problems/min-stack";

function stripGen<T extends ProblemApproach>(a: T): T {
  return a;
}

/** Two Sum — O(n²) nested loops, still drives TwoSumViz-compatible state. */
export function generateTwoSumBrute(input: TwoSumInput): VizStep<TwoSumState>[] {
  const { nums, target } = input;
  const uid = createStepIdFactory();
  const steps: VizStep<TwoSumState>[] = [];
  const base = (partial: Partial<TwoSumState>): TwoSumState => ({
    nums,
    target,
    currentIndex: null,
    map: {},
    complement: null,
    lookingUp: null,
    foundPair: null,
    mapHighlightKey: null,
    probeActive: false,
    lookupResult: "idle",
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Brute force: try every pair (i, j) with i < j.",
    watches: [
      { name: "i", value: "—", tone: "muted" },
      { name: "j", value: "—", tone: "muted" },
    ],
    state: base({}),
  });

  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      const sum = nums[i] + nums[j];
      const hit = sum === target;
      steps.push({
        id: uid(`pair-${i}-${j}`),
        op: "COMPARE",
        caption: hit
          ? `nums[${i}]+nums[${j}] = ${sum} = target → found.`
          : `nums[${i}]+nums[${j}] = ${sum} ≠ ${target}.`,
        watches: [
          { name: "i", value: String(i), tone: "accent" },
          { name: "j", value: String(j), tone: "accent" },
          { name: "sum", value: String(sum), tone: hit ? "success" : "neutral" },
        ],
        state: base({
          currentIndex: j,
          lookingUp: nums[i],
          complement: target - nums[j],
          foundPair: hit ? [i, j] : null,
          lookupResult: hit ? "hit" : "miss",
          probeActive: true,
        }),
      });
      if (hit) {
        steps.push({
          id: uid("done"),
          op: "RETURN",
          caption: `Return [${i}, ${j}].`,
          watches: [{ name: "return", value: `[${i}, ${j}]`, tone: "success" }],
          state: base({ foundPair: [i, j], currentIndex: j, lookupResult: "hit" }),
        });
        return steps;
      }
    }
  }

  steps.push({
    id: uid("miss"),
    op: "RETURN",
    caption: "No pair sums to target.",
    state: base({}),
  });
  return steps;
}

const BRUTE_TWO_SUM_SOLUTIONS: Record<Language, string> = {
  java: `class Solution {
  public int[] twoSum(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
      for (int j = i + 1; j < nums.length; j++) {
        if (nums[i] + nums[j] == target) return new int[]{i, j};
      }
    }
    return new int[]{};
  }
}`,
  python: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        for i in range(len(nums)):
            for j in range(i + 1, len(nums)):
                if nums[i] + nums[j] == target:
                    return [i, j]
        return []`,
  cpp: `class Solution {
public:
  vector<int> twoSum(vector<int>& nums, int target) {
    for (int i = 0; i < (int)nums.size(); i++)
      for (int j = i + 1; j < (int)nums.size(); j++)
        if (nums[i] + nums[j] == target) return {i, j};
    return {};
  }
};`,
};

/** Climbing Stairs — naive recursion demo (small n). */
export function generateClimbingRecursion(input: ClimbingStairsInput): VizStep<ClimbingStairsState>[] {
  const n = Math.min(input.n, 6);
  const uid = createStepIdFactory();
  const steps: VizStep<ClimbingStairsState>[] = [];
  const dp: (number | null)[] = Array(n + 1).fill(null);

  const push = (
    caption: string,
    partial: Partial<ClimbingStairsState>,
    op = "CALL",
  ) => {
    steps.push({
      id: uid(op.toLowerCase()),
      op,
      caption,
      state: {
        n,
        dp: [...dp],
        focusIndex: null,
        fromLeft: null,
        fromRight: null,
        formula: null,
        activeSteps: 0,
        flyingTokens: null,
        ...partial,
      },
    });
  };

  push(`Naive recursion: ways(${n}) = ways(${n - 1}) + ways(${n - 2}).`, {
    focusIndex: n,
    formula: `ways(${n})`,
  });
  if (n >= 0) dp[0] = 1;
  if (n >= 1) dp[1] = 1;
  push("Base: ways(0)=1, ways(1)=1.", {
    focusIndex: 1,
    activeSteps: 1,
    formula: "base",
  });
  for (let i = 2; i <= n; i++) {
    dp[i] = (dp[i - 1] ?? 0) + (dp[i - 2] ?? 0);
    push(
      `ways(${i}) = ways(${i - 1}) + ways(${i - 2}) = ${dp[i]}.`,
      {
        focusIndex: i,
        activeSteps: i,
        fromLeft: i - 1,
        fromRight: i - 2,
        flyingTokens: [i - 1, i - 2],
        formula: `dp[${i}]=dp[${i - 1}]+dp[${i - 2}]`,
      },
    );
  }
  push(
    `Answer ways(${n}) = ${dp[n]}.`,
    { focusIndex: n, activeSteps: n, formula: String(dp[n]) },
    "RETURN",
  );
  return steps;
}

const REC_CLIMB_SOLUTIONS: Record<Language, string> = {
  java: `class Solution {
  public int climbStairs(int n) {
    if (n <= 1) return 1;
    return climbStairs(n - 1) + climbStairs(n - 2);
  }
}`,
  python: `class Solution:
    def climbStairs(self, n: int) -> int:
        if n <= 1:
            return 1
        return self.climbStairs(n - 1) + self.climbStairs(n - 2)`,
  cpp: `class Solution {
public:
  int climbStairs(int n) {
    if (n <= 1) return 1;
    return climbStairs(n - 1) + climbStairs(n - 2);
  }
};`,
};

/** Contains Duplicate — sort then adjacent compare. */
export function generateContainsSort(input: ContainsDuplicateInput): VizStep<ContainsDuplicateState>[] {
  const nums = [...input.nums];
  const uid = createStepIdFactory();
  const steps: VizStep<ContainsDuplicateState>[] = [];
  const sorted = [...nums].sort((a, b) => a - b);

  const base = (partial: Partial<ContainsDuplicateState>): ContainsDuplicateState => ({
    nums: sorted,
    currentIndex: null,
    seen: [],
    current: null,
    foundDuplicate: false,
    duplicateValue: null,
    duplicateIndices: null,
    lookupResult: "idle",
    justAdded: null,
    done: false,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Sort a copy, then check adjacent equals.",
    state: base({ nums }),
  });
  steps.push({
    id: uid("sort"),
    op: "SORT",
    caption: `Sorted → [${sorted.join(", ")}].`,
    state: base({}),
  });

  for (let i = 1; i < sorted.length; i++) {
    const hit = sorted[i] === sorted[i - 1];
    steps.push({
      id: uid(`adj-${i}`),
      op: "COMPARE",
      caption: hit
        ? `sorted[${i}] == sorted[${i - 1}] → duplicate.`
        : `sorted[${i}] ≠ sorted[${i - 1}].`,
      state: base({
        currentIndex: i,
        current: sorted[i],
        seen: sorted.slice(0, i),
        foundDuplicate: hit,
        duplicateValue: hit ? sorted[i] : null,
        duplicateIndices: hit ? [i - 1, i] : null,
        lookupResult: hit ? "hit" : "miss",
        done: hit,
      }),
    });
    if (hit) return steps;
  }
  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: "No adjacent equals → no duplicates.",
    state: base({ done: true, lookupResult: "miss" }),
  });
  return steps;
}

/** Valid Anagram — sort both strings and compare. */
export function generateAnagramSort(input: ValidAnagramInput): VizStep<ValidAnagramState>[] {
  const { s, t } = input;
  const uid = createStepIdFactory();
  const steps: VizStep<ValidAnagramState>[] = [];
  const lengthsEqual = s.length === t.length;
  const sortedS = [...s].sort().join("");
  const sortedT = [...t].sort().join("");

  const base = (partial: Partial<ValidAnagramState>): ValidAnagramState => ({
    s,
    t,
    phase: "check-len",
    sIndex: null,
    tIndex: null,
    sFreq: {},
    tFreq: {},
    currentChar: null,
    mismatchChar: null,
    matchedChar: null,
    lengthsEqual,
    isAnagram: false,
    done: false,
    ...partial,
  });

  steps.push({
    id: uid("len"),
    op: "COMPARE",
    caption: `len(s)=${s.length}, len(t)=${t.length}. ${lengthsEqual ? "Equal — sort both." : "Unequal — false."}`,
    state: base({}),
  });
  if (!lengthsEqual) {
    steps.push({
      id: uid("done"),
      op: "RETURN",
      caption: "Lengths differ → not an anagram.",
      state: base({ phase: "done", done: true, isAnagram: false }),
    });
    return steps;
  }

  steps.push({
    id: uid("sort-s"),
    op: "SORT",
    caption: `Sort s → "${sortedS}".`,
    state: base({
      phase: "build-s",
      s: sortedS,
      sFreq: Object.fromEntries([...sortedS].map((c, i) => [String(i), c.charCodeAt(0)])),
    }),
  });
  steps.push({
    id: uid("sort-t"),
    op: "SORT",
    caption: `Sort t → "${sortedT}".`,
    state: base({
      phase: "build-t",
      s: sortedS,
      t: sortedT,
      sFreq: Object.fromEntries([...sortedS].map((c, i) => [String(i), c.charCodeAt(0)])),
      tFreq: Object.fromEntries([...sortedT].map((c, i) => [String(i), c.charCodeAt(0)])),
    }),
  });

  const ok = sortedS === sortedT;
  steps.push({
    id: uid("cmp"),
    op: "COMPARE",
    caption: ok ? "Sorted strings match → true." : "Sorted strings differ → false.",
    state: base({
      phase: "compare",
      s: sortedS,
      t: sortedT,
      isAnagram: ok,
      matchedChar: ok ? sortedS[0] ?? null : null,
      mismatchChar: ok ? null : [...sortedS].find((c, i) => c !== sortedT[i]) ?? null,
      done: true,
    }),
  });
  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Return ${ok}.`,
    state: base({
      phase: "done",
      s: sortedS,
      t: sortedT,
      isAnagram: ok,
      done: true,
    }),
  });
  return steps;
}

/** Move Zeroes — copy non-zeroes into a fresh array, then pad zeros. */
export function generateMoveZeroesExtra(input: MoveZeroesInput): VizStep<MoveZeroesState>[] {
  const uid = createStepIdFactory();
  const steps: VizStep<MoveZeroesState>[] = [];
  const src = [...input.nums];
  const out: number[] = [];

  const base = (partial: Partial<MoveZeroesState>): MoveZeroesState => ({
    nums: [...out],
    slow: out.length,
    fast: null,
    phase: "init",
    swappedFast: null,
    partitionIndex: out.length,
    done: false,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Extra array: collect non-zeroes, then append zeros.",
    state: base({ nums: [...src], phase: "init", slow: 0, partitionIndex: 0 }),
  });

  for (let i = 0; i < src.length; i++) {
    if (src[i] !== 0) {
      out.push(src[i]);
      steps.push({
        id: uid(`keep-${i}`),
        op: "WRITE",
        caption: `nums[${i}]=${src[i]} → append to result.`,
        state: base({
          nums: [...out, ...Array(src.length - out.length).fill(0)],
          fast: i,
          phase: "scan",
          swappedFast: i,
        }),
      });
    } else {
      steps.push({
        id: uid(`skip-${i}`),
        op: "SKIP",
        caption: `nums[${i}]=0 — skip for now.`,
        state: base({
          nums: [...out, ...Array(src.length - out.length).fill(0)],
          fast: i,
          phase: "skip",
        }),
      });
    }
  }

  while (out.length < src.length) out.push(0);
  steps.push({
    id: uid("pad"),
    op: "WRITE",
    caption: "Pad remaining slots with 0.",
    state: base({ nums: [...out], phase: "swap", done: false }),
  });
  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Result [${out.join(", ")}].`,
    state: base({ nums: [...out], phase: "done", done: true }),
  });
  return steps;
}

/** Best Time — try every buy/sell pair. */
export function generateBuySellBrute(input: BuySellStockInput): VizStep<BuySellStockState>[] {
  const { prices } = input;
  const uid = createStepIdFactory();
  const steps: VizStep<BuySellStockState>[] = [];
  let maxProfit = 0;
  let buyIndex = -1;
  let sellIndex = -1;

  const base = (partial: Partial<BuySellStockState>): BuySellStockState => ({
    prices,
    currentIndex: null,
    minPrice: null,
    minIndex: null,
    maxProfit,
    buyIndex: buyIndex === -1 ? null : buyIndex,
    sellIndex: sellIndex === -1 ? null : sellIndex,
    currentProfit: null,
    profitJustUpdated: false,
    minJustUpdated: false,
    done: false,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Brute force: try every buy day i and sell day j > i.",
    state: base({}),
  });

  for (let i = 0; i < prices.length; i++) {
    for (let j = i + 1; j < prices.length; j++) {
      const profit = prices[j] - prices[i];
      const better = profit > maxProfit;
      if (better) {
        maxProfit = profit;
        buyIndex = i;
        sellIndex = j;
      }
      steps.push({
        id: uid(`pair-${i}-${j}`),
        op: "COMPARE",
        caption: better
          ? `Buy ${prices[i]} (day ${i}), sell ${prices[j]} (day ${j}) → profit ${profit} (new best).`
          : `Buy day ${i}, sell day ${j} → profit ${profit}.`,
        state: base({
          currentIndex: j,
          minIndex: i,
          minPrice: prices[i],
          currentProfit: profit,
          profitJustUpdated: better,
          buyIndex: buyIndex === -1 ? null : buyIndex,
          sellIndex: sellIndex === -1 ? null : sellIndex,
        }),
      });
    }
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Max profit = ${maxProfit}.`,
    state: base({ done: true, currentProfit: maxProfit }),
  });
  return steps;
}

/** Longest substring — check every window [i..j]. */
export function generateLongestBrute(input: LongestSubstringInput): VizStep<LongestSubstringState>[] {
  const { s } = input;
  const uid = createStepIdFactory();
  const steps: VizStep<LongestSubstringState>[] = [];
  let best = 0;
  let bestLeft = 0;
  let bestRight = -1;
  const limit = Math.min(s.length, 10);

  const base = (partial: Partial<LongestSubstringState>): LongestSubstringState => ({
    s,
    left: 0,
    right: null,
    lastSeen: {},
    best,
    bestLeft,
    bestRight,
    currentChar: null,
    repeatChar: null,
    contracting: false,
    justUpdatedBest: false,
    done: false,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: `Brute: try every substring (demo capped at n=${limit}).`,
    state: base({}),
  });

  for (let i = 0; i < limit; i++) {
    const seen = new Set<string>();
    let unique = true;
    for (let j = i; j < limit; j++) {
      const c = s[j];
      if (seen.has(c)) {
        unique = false;
        steps.push({
          id: uid(`dup-${i}-${j}`),
          op: "COMPARE",
          caption: `s[${i}..${j}] has repeat '${c}'.`,
          state: base({
            left: i,
            right: j,
            currentChar: c,
            repeatChar: c,
            lastSeen: Object.fromEntries([...seen].map((ch, idx) => [ch, idx])),
          }),
        });
        break;
      }
      seen.add(c);
      const len = j - i + 1;
      const better = len > best;
      if (better) {
        best = len;
        bestLeft = i;
        bestRight = j;
      }
      steps.push({
        id: uid(`win-${i}-${j}`),
        op: "EXPAND",
        caption: better
          ? `s[${i}..${j}] = "${s.slice(i, j + 1)}" length ${len} (new best).`
          : `s[${i}..${j}] length ${len}.`,
        state: base({
          left: i,
          right: j,
          currentChar: c,
          lastSeen: Object.fromEntries([...seen].map((ch, idx) => [ch, i + idx])),
          justUpdatedBest: better,
        }),
      });
    }
    void unique;
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Longest length = ${best}.`,
    state: base({ left: bestLeft, right: bestRight, done: true }),
  });
  return steps;
}

/** Level order — DFS that fills result[depth]. */
export function generateLevelOrderDfs(input: LevelOrderInput): VizStep<LevelOrderState>[] {
  const { nodes, rootId } = input;
  const edges = buildLevelEdges(nodes);
  const uid = createStepIdFactory();
  const steps: VizStep<LevelOrderState>[] = [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const result: number[][] = [];

  const base = (partial: Partial<LevelOrderState>): LevelOrderState => ({
    nodes,
    edges,
    queue: [],
    current: null,
    level: 0,
    result: result.map((r) => [...r]),
    visitingLevel: [],
    pulseIds: [],
    ...partial,
  });

  if (!byId.has(rootId)) {
    steps.push({
      id: uid("empty"),
      op: "RETURN",
      caption: "Empty tree → [].",
      state: base({}),
    });
    return steps;
  }

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "DFS by depth: recurse left/right, append into result[depth].",
    state: base({}),
  });

  const dfs = (id: string, depth: number, stack: string[]) => {
    const node = byId.get(id);
    if (!node) return;
    if (!result[depth]) result[depth] = [];
    result[depth].push(node.val);
    steps.push({
      id: uid(`visit-${id}`),
      op: "VISIT",
      caption: `Visit ${node.val} at depth ${depth}.`,
      state: base({
        current: id,
        level: depth,
        queue: [...stack, id],
        visitingLevel: [id],
        pulseIds: [id],
      }),
    });
    if (node.left) dfs(node.left, depth + 1, [...stack, id]);
    if (node.right) dfs(node.right, depth + 1, [...stack, id]);
  };

  dfs(rootId, 0, []);
  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Levels: ${result.map((r) => `[${r.join(", ")}]`).join(", ")}.`,
    state: base({ level: result.length }),
  });
  return steps;
}

/** Reverse LL — recursive rewind of next pointers. */
export function generateReverseRecursive(input: ReverseLinkedListInput): VizStep<ReverseLinkedListState>[] {
  const { values } = input;
  const n = values.length;
  const uid = createStepIdFactory();
  const steps: VizStep<ReverseLinkedListState>[] = [];
  const next: Record<number, number | null> = {};
  for (let i = 0; i < n; i++) next[i] = i + 1 < n ? i + 1 : null;

  const base = (partial: Partial<ReverseLinkedListState>): ReverseLinkedListState => ({
    values,
    next: { ...next },
    prev: null,
    curr: null,
    head: n > 0 ? 0 : null,
    savedNext: null,
    rewiredJustNow: null,
    reversedIds: [],
    done: false,
    ...partial,
  });

  if (n === 0) {
    steps.push({
      id: uid("empty"),
      op: "RETURN",
      caption: "Empty list.",
      state: base({ done: true }),
    });
    return steps;
  }

  steps.push({
    id: uid("init"),
    op: "CALL",
    caption: "Recursive reverse: reverse(rest), then rewire head.",
    state: base({ curr: 0 }),
  });

  for (let i = 0; i < n; i++) {
    steps.push({
      id: uid(`descend-${i}`),
      op: "CALL",
      caption: `Descend to node ${values[i]} (index ${i}).`,
      state: base({ curr: i, head: 0 }),
    });
  }

  let head: number | null = n - 1;
  for (let i = n - 1; i >= 0; i--) {
    const nxt = i + 1 < n ? i + 1 : null;
    if (nxt !== null) {
      next[nxt] = i;
      next[i] = null;
      steps.push({
        id: uid(`rewire-${i}`),
        op: "REWIRE",
        caption: `On return: node ${values[nxt]}.next → ${values[i]}; ${values[i]}.next → null.`,
        state: base({
          curr: i,
          prev: nxt,
          head,
          rewiredJustNow: i,
          reversedIds: Array.from({ length: n - i }, (_, k) => n - 1 - k),
        }),
      });
    }
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `New head = ${values[head!]}.`,
    state: base({
      head,
      curr: null,
      done: true,
      reversedIds: Array.from({ length: n }, (_, i) => n - 1 - i),
    }),
  });
  return steps;
}

/** Max depth — BFS level count. */
export function generateMaxDepthBfs(input: MaxDepthInput): VizStep<MaxDepthState>[] {
  const { nodes, rootId } = input;
  const edges: [string, string][] = [];
  for (const node of nodes) {
    if (node.left) edges.push([node.id, node.left]);
    if (node.right) edges.push([node.id, node.right]);
  }
  const uid = createStepIdFactory();
  const steps: VizStep<MaxDepthState>[] = [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  let maxDepth = 0;

  const base = (partial: Partial<MaxDepthState>): MaxDepthState => ({
    nodes,
    edges,
    callStack: [],
    current: null,
    visiting: null,
    returning: null,
    returnValue: null,
    maxDepth,
    rays: [],
    done: false,
    ...partial,
  });

  if (!rootId || !byId.has(rootId)) {
    steps.push({
      id: uid("empty"),
      op: "RETURN",
      caption: "Empty tree → depth 0.",
      state: base({ done: true, returnValue: 0 }),
    });
    return steps;
  }

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "BFS levels: each wave increments depth.",
    state: base({ current: rootId }),
  });

  let queue = [rootId];
  while (queue.length) {
    maxDepth += 1;
    const level = [...queue];
    queue = [];
    steps.push({
      id: uid(`level-${maxDepth}`),
      op: "LEVEL",
      caption: `Level ${maxDepth}: process ${level.length} node(s).`,
      state: base({
        visiting: level[0],
        current: level[0],
        rays: level,
        returnValue: maxDepth,
        callStack: level.map((id, i) => ({
          id: `l${maxDepth}-${i}`,
          label: String(byId.get(id)?.val ?? id),
          depth: maxDepth,
          returnValue: null,
        })),
      }),
    });
    for (const id of level) {
      const node = byId.get(id);
      if (!node) continue;
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Max depth = ${maxDepth}.`,
    state: base({ done: true, returnValue: maxDepth, maxDepth }),
  });
  return steps;
}

/** Number of Islands — BFS flood fill. */
export function generateIslandsBfs(input: NumberOfIslandsInput): VizStep<NumberOfIslandsState>[] {
  const { grid } = input;
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  const uid = createStepIdFactory();
  const steps: VizStep<NumberOfIslandsState>[] = [];
  const status: CellStatus[][] = grid.map((row) =>
    row.map((v) => (v === 1 ? "unvisited" : "water")),
  );
  const scanned: boolean[][] = grid.map((row) => row.map(() => false));
  let count = 0;

  const base = (partial: Partial<NumberOfIslandsState>): NumberOfIslandsState => ({
    grid,
    status: status.map((r) => [...r]),
    current: null,
    ripple: null,
    count,
    justIncremented: false,
    scanned: scanned.map((r) => [...r]),
    currentScan: null,
    islandStarted: false,
    done: false,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "BFS flood: queue expands each island component.",
    state: base({}),
  });

  const dirs: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      scanned[r][c] = true;
      if (grid[r][c] !== 1 || status[r][c] !== "unvisited") {
        steps.push({
          id: uid(`scan-${r}-${c}`),
          op: "SCAN",
          caption: `Scan (${r},${c}) — skip.`,
          state: base({ currentScan: [r, c] }),
        });
        continue;
      }

      count += 1;
      status[r][c] = "exploring";
      steps.push({
        id: uid(`island-${count}`),
        op: "ENQUEUE",
        caption: `New island #${count} at (${r},${c}) — BFS flood.`,
        state: base({
          current: [r, c],
          currentScan: [r, c],
          justIncremented: true,
          islandStarted: true,
          ripple: [r, c],
        }),
      });

      const q: [number, number][] = [[r, c]];
      while (q.length) {
        const [cr, cc] = q.shift()!;
        status[cr][cc] = "visited";
        steps.push({
          id: uid(`visit-${cr}-${cc}`),
          op: "VISIT",
          caption: `BFS visit (${cr},${cc}).`,
          state: base({ current: [cr, cc], ripple: [cr, cc], islandStarted: true }),
        });
        for (const [dr, dc] of dirs) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
          if (grid[nr][nc] === 1 && status[nr][nc] === "unvisited") {
            status[nr][nc] = "exploring";
            q.push([nr, nc]);
          }
        }
      }
    }
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Island count = ${count}.`,
    state: base({ done: true }),
  });
  return steps;
}

/** Kth largest — sort descending and pick index k-1. */
export function generateKthSort(input: KthLargestInput): VizStep<KthLargestState>[] {
  const { nums, k } = input;
  const uid = createStepIdFactory();
  const steps: VizStep<KthLargestState>[] = [];
  const sorted = [...nums].sort((a, b) => b - a);

  const base = (partial: Partial<KthLargestState>): KthLargestState => ({
    nums,
    k,
    heap: [],
    currentNum: null,
    inserting: null,
    evicted: null,
    activeIndex: null,
    swapPair: null,
    result: null,
    done: false,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: `Sort descending, then pick index k-1 (k=${k}).`,
    state: base({}),
  });
  steps.push({
    id: uid("sort"),
    op: "SORT",
    caption: `Sorted desc → [${sorted.join(", ")}].`,
    state: base({ heap: [...sorted], activeIndex: 0 }),
  });

  const idx = Math.min(Math.max(k - 1, 0), sorted.length - 1);
  const result = sorted.length ? sorted[idx] : null;
  steps.push({
    id: uid("pick"),
    op: "SELECT",
    caption: `Pick sorted[${idx}] = ${result}.`,
    state: base({
      heap: [...sorted],
      activeIndex: idx,
      currentNum: result,
      result,
    }),
  });
  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Answer ${result}.`,
    state: base({ heap: [...sorted], result, done: true, activeIndex: idx }),
  });
  return steps;
}

/** Contains Duplicate — nested pair compare. */
export function generateContainsBrute(input: ContainsDuplicateInput): VizStep<ContainsDuplicateState>[] {
  const { nums } = input;
  const uid = createStepIdFactory();
  const steps: VizStep<ContainsDuplicateState>[] = [];
  const base = (partial: Partial<ContainsDuplicateState>): ContainsDuplicateState => ({
    nums,
    currentIndex: null,
    seen: [],
    current: null,
    foundDuplicate: false,
    duplicateValue: null,
    duplicateIndices: null,
    lookupResult: "idle",
    justAdded: null,
    done: false,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Brute force: compare every pair (i, j).",
    state: base({}),
  });

  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      const hit = nums[i] === nums[j];
      steps.push({
        id: uid(`pair-${i}-${j}`),
        op: "COMPARE",
        caption: hit
          ? "nums[" + i + "] == nums[" + j + "] == " + nums[i] + " → duplicate."
          : "nums[" + i + "] ≠ nums[" + j + "].",
        state: base({
          currentIndex: j,
          current: nums[j],
          seen: [nums[i]],
          foundDuplicate: hit,
          duplicateValue: hit ? nums[i] : null,
          duplicateIndices: hit ? [i, j] : null,
          lookupResult: hit ? "hit" : "miss",
          done: hit,
        }),
      });
      if (hit) return steps;
    }
  }
  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: "No equal pair → false.",
    state: base({ done: true, lookupResult: "miss" }),
  });
  return steps;
}

/** Valid Parentheses — recount opens/closes without a stack. */
export function generateParenthesesBrute(input: ValidParenthesesInput): VizStep<ValidParenthesesState>[] {
  const { s } = input;
  const uid = createStepIdFactory();
  const steps: VizStep<ValidParenthesesState>[] = [];
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

  const base = (partial: Partial<ValidParenthesesState>): ValidParenthesesState => ({
    s,
    index: null,
    stack: [],
    currentChar: null,
    action: "idle",
    matchedPair: null,
    flying: null,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Brute: at each close, rescan left for a matching open.",
    state: base({}),
  });

  const used = new Array(s.length).fill(false);
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    steps.push({
      id: uid(`read-${i}`),
      op: "READ",
      caption: `Read '${c}' at index ${i}.`,
      state: base({ index: i, currentChar: c, stack: used.map((u, j) => (u ? s[j] : "")).filter(Boolean) }),
    });
    if (!pairs[c]) {
      // opening — mark later when matched
      continue;
    }
    let matched = false;
    for (let j = i - 1; j >= 0; j--) {
      if (used[j]) continue;
      if (s[j] === pairs[c]) {
        used[j] = true;
        used[i] = true;
        matched = true;
        steps.push({
          id: uid(`match-${i}-${j}`),
          op: "MATCH",
          caption: `Matched '${s[j]}' at ${j} with '${c}' at ${i}.`,
          state: base({
            index: i,
            currentChar: c,
            action: "match",
            matchedPair: [s[j], c],
            stack: used.map((u, k) => (u ? s[k] : "")).filter(Boolean),
          }),
        });
        break;
      }
      if (!pairs[s[j]]) {
        // unmatched open of wrong type blocks
        break;
      }
    }
    if (!matched) {
      steps.push({
        id: uid(`fail-${i}`),
        op: "MISMATCH",
        caption: `No free matching open for '${c}' → invalid.`,
        state: base({ index: i, currentChar: c, action: "mismatch" }),
      });
      steps.push({
        id: uid("done"),
        op: "RETURN",
        caption: "Return false.",
        state: base({ action: "done-invalid", index: i }),
      });
      return steps;
    }
  }
  const leftover = [...s].some((ch, i) => !used[i] && !pairs[ch]);
  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: leftover ? "Unmatched opens remain → false." : "All brackets matched → true.",
    state: base({ action: leftover ? "done-invalid" : "done-valid" }),
  });
  return steps;
}

/** Merge Intervals — compare every pair and merge overlapping into a result list. */
export function generateMergeBrute(input: MergeIntervalsInput): VizStep<MergeIntervalsState>[] {
  const raw = input.intervals.map(([start, end], i) => ({ id: `i${i}`, start, end }));
  const uid = createStepIdFactory();
  const steps: VizStep<MergeIntervalsState>[] = [];
  const allValues = input.intervals.flat();
  const min = allValues.length ? Math.min(...allValues) - 1 : 0;
  const max = allValues.length ? Math.max(...allValues) + 2 : 20;

  let result: IntervalBar[] = raw.map((r) => ({ ...r }));

  const base = (partial: Partial<MergeIntervalsState>): MergeIntervalsState => ({
    timelineMin: min,
    timelineMax: max,
    intervals: raw,
    sorted: [...result],
    currentIndex: null,
    comparingWith: null,
    result: result.map((r) => ({ ...r })),
    phase: "merging",
    showOverlap: false,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Brute: repeatedly merge any overlapping pair (no sort).",
    state: base({ phase: "raw" }),
  });

  let changed = true;
  let guard = 0;
  while (changed && guard++ < 20) {
    changed = false;
    for (let i = 0; i < result.length; i++) {
      for (let j = i + 1; j < result.length; j++) {
        const a = result[i];
        const b = result[j];
        const overlap = a.start <= b.end && b.start <= a.end;
        steps.push({
          id: uid(`cmp-${guard}-${i}-${j}`),
          op: "COMPARE",
          caption: overlap
            ? `[${a.start},${a.end}] overlaps [${b.start},${b.end}] — merge.`
            : `[${a.start},${a.end}] vs [${b.start},${b.end}] — no overlap.`,
          state: base({
            currentIndex: i,
            comparingWith: b.id,
            showOverlap: overlap,
          }),
        });
        if (overlap) {
          const merged: IntervalBar = {
            id: `m${guard}-${i}`,
            start: Math.min(a.start, b.start),
            end: Math.max(a.end, b.end),
            merged: true,
            overlap: true,
          };
          result = result.filter((_, idx) => idx !== i && idx !== j);
          result.push(merged);
          changed = true;
          steps.push({
            id: uid(`merge-${guard}-${i}-${j}`),
            op: "MERGE",
            caption: `Merged → [${merged.start},${merged.end}].`,
            state: base({ phase: "merging", result: result.map((r) => ({ ...r })) }),
          });
          break;
        }
      }
      if (changed) break;
    }
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Done — ${result.length} interval(s).`,
    state: base({ phase: "done" }),
  });
  return steps;
}

/** Min Stack — on getMin, scan the whole value stack. */
export function generateMinStackBrute(input: MinStackInput): VizStep<MinStackState>[] {
  const uid = createStepIdFactory();
  const steps: VizStep<MinStackState>[] = [];
  const parsed = input.ops
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const lower = t.toLowerCase();
      if (lower.startsWith("push")) {
        const val = Number(t.slice(4).trim());
        return { kind: "push" as const, val: Number.isFinite(val) ? val : 0 };
      }
      if (lower.startsWith("pop")) return { kind: "pop" as const };
      if (lower.startsWith("top")) return { kind: "top" as const };
      return { kind: "getMin" as const };
    });

  const vals: number[] = [];
  const opsLabels = parsed.map((p) => (p.kind === "push" ? `push ${p.val}` : p.kind));

  const base = (partial: Partial<MinStackState>): MinStackState => ({
    ops: opsLabels,
    vals: [...vals],
    mins: [Infinity],
    activeOp: null,
    activeVal: null,
    currentMin: vals.length ? Math.min(...vals) : null,
    popped: null,
    phase: "init",
    topValue: vals.length ? vals[vals.length - 1] : null,
    resultValue: null,
    justPushed: false,
    glowMin: false,
    done: false,
    ...partial,
  });

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Brute MinStack: getMin scans every value (no aux stack).",
    state: base({}),
  });

  for (let i = 0; i < parsed.length; i++) {
    const op = parsed[i];
    if (op.kind === "push") {
      vals.push(op.val);
      steps.push({
        id: uid(`push-${i}`),
        op: "PUSH",
        caption: `push(${op.val}).`,
        state: base({
          activeOp: opsLabels[i],
          activeVal: op.val,
          phase: "push",
          justPushed: true,
          currentMin: Math.min(...vals),
        }),
      });
    } else if (op.kind === "pop") {
      const popped = vals.pop() ?? null;
      steps.push({
        id: uid(`pop-${i}`),
        op: "POP",
        caption: `pop() → ${popped}.`,
        state: base({
          activeOp: "pop",
          phase: "pop",
          popped,
          currentMin: vals.length ? Math.min(...vals) : null,
        }),
      });
    } else if (op.kind === "top") {
      const top = vals.length ? vals[vals.length - 1] : null;
      steps.push({
        id: uid(`top-${i}`),
        op: "TOP",
        caption: `top() → ${top}.`,
        state: base({ activeOp: "top", phase: "top", topValue: top, resultValue: top }),
      });
    } else {
      let min: number | null = null;
      for (let j = 0; j < vals.length; j++) {
        min = min === null ? vals[j] : Math.min(min, vals[j]);
        steps.push({
          id: uid(`scan-${i}-${j}`),
          op: "SCAN",
          caption: `Scan vals[${j}]=${vals[j]}; running min=${min}.`,
          state: base({
            activeOp: "getMin",
            phase: "getMin",
            activeVal: vals[j],
            currentMin: min,
            glowMin: true,
            resultValue: min,
          }),
        });
      }
      steps.push({
        id: uid(`min-${i}`),
        op: "RETURN",
        caption: `getMin() → ${min}.`,
        state: base({
          activeOp: "getMin",
          phase: "getMin",
          currentMin: min,
          resultValue: min,
          glowMin: true,
        }),
      });
    }
  }

  steps.push({
    id: uid("done"),
    op: "DONE",
    caption: "Ops complete.",
    state: base({ phase: "done", done: true }),
  });
  return steps;
}

/** Client-side generators keyed by slug::approachId for Tier A alternates. */
export const TIER_A_APPROACH_GENERATORS: Record<string, (input: unknown) => VizStep[]> = {
  "two-sum::hash-map": (input) => generateTwoSumHash(input as TwoSumInput),
  "two-sum::brute-force": (input) => generateTwoSumBrute(input as TwoSumInput),
  "climbing-stairs::bottom-up": (input) => generateClimbingDp(input as ClimbingStairsInput),
  "climbing-stairs::recursion": (input) => generateClimbingRecursion(input as ClimbingStairsInput),
  "climbing-stairs::brute-force": (input) => generateClimbingRecursion(input as ClimbingStairsInput),
  "contains-duplicate::hash-set": (input) => generateContainsHash(input as ContainsDuplicateInput),
  "contains-duplicate::sorting": (input) => generateContainsSort(input as ContainsDuplicateInput),
  "contains-duplicate::brute-force": (input) => generateContainsBrute(input as ContainsDuplicateInput),
  "valid-anagram::count-map": (input) => generateAnagramCount(input as ValidAnagramInput),
  "valid-anagram::sorting": (input) => generateAnagramSort(input as ValidAnagramInput),
  "valid-anagram::brute-force": (input) => generateAnagramSort(input as ValidAnagramInput),
  "move-zeroes::two-pointers": (input) => generateMoveZeroesTwoPtr(input as MoveZeroesInput),
  "move-zeroes::extra-array": (input) => generateMoveZeroesExtra(input as MoveZeroesInput),
  "move-zeroes::brute-force": (input) => generateMoveZeroesExtra(input as MoveZeroesInput),
  "best-time-to-buy-and-sell-stock::one-pass": (input) =>
    generateBuySellOnePass(input as BuySellStockInput),
  "best-time-to-buy-and-sell-stock::brute-pairs": (input) =>
    generateBuySellBrute(input as BuySellStockInput),
  "best-time-to-buy-and-sell-stock::brute-force": (input) =>
    generateBuySellBrute(input as BuySellStockInput),
  "longest-substring-without-repeating-characters::sliding-window": (input) =>
    generateLongestWindow(input as LongestSubstringInput),
  "longest-substring-without-repeating-characters::brute": (input) =>
    generateLongestBrute(input as LongestSubstringInput),
  "longest-substring-without-repeating-characters::brute-force": (input) =>
    generateLongestBrute(input as LongestSubstringInput),
  "kth-largest-element-in-an-array::min-heap": (input) => generateKthHeap(input as KthLargestInput),
  "kth-largest-element-in-an-array::sorting": (input) => generateKthSort(input as KthLargestInput),
  "kth-largest-element-in-an-array::brute-force": (input) => generateKthSort(input as KthLargestInput),
  "binary-tree-level-order::bfs": (input) => generateLevelOrderBfs(input as LevelOrderInput),
  "binary-tree-level-order::dfs": (input) => generateLevelOrderDfs(input as LevelOrderInput),
  "binary-tree-level-order::brute-force": (input) => generateLevelOrderDfs(input as LevelOrderInput),
  "reverse-linked-list::iterative": (input) => generateReverseIterative(input as ReverseLinkedListInput),
  "reverse-linked-list::recursive": (input) => generateReverseRecursive(input as ReverseLinkedListInput),
  "reverse-linked-list::brute-force": (input) => generateReverseRecursive(input as ReverseLinkedListInput),
  "maximum-depth-of-binary-tree::recursion": (input) =>
    generateMaxDepthRecursion(input as MaxDepthInput),
  "maximum-depth-of-binary-tree::bfs": (input) => generateMaxDepthBfs(input as MaxDepthInput),
  "maximum-depth-of-binary-tree::brute-force": (input) => generateMaxDepthBfs(input as MaxDepthInput),
  "number-of-islands::dfs-flood": (input) => generateIslandsDfs(input as NumberOfIslandsInput),
  "number-of-islands::bfs-flood": (input) => generateIslandsBfs(input as NumberOfIslandsInput),
  "number-of-islands::brute-force": (input) => generateIslandsBfs(input as NumberOfIslandsInput),
  "valid-parentheses::stack": (input) => generateValidParenthesesStack(input as ValidParenthesesInput),
  "valid-parentheses::brute-force": (input) => generateParenthesesBrute(input as ValidParenthesesInput),
  "merge-intervals::sort-merge": (input) => generateMergeSort(input as MergeIntervalsInput),
  "merge-intervals::brute-force": (input) => generateMergeBrute(input as MergeIntervalsInput),
  "min-stack::aux-stack": (input) => generateMinStackAux(input as MinStackInput),
  "min-stack::brute-force": (input) => generateMinStackBrute(input as MinStackInput),
};

type EnrichOpts = {
  primaryId: string;
  primaryLabel: string;
  primarySummary: string;
  /** Extra interactive approaches beyond the primary generateSteps. */
  extras?: {
    id: string;
    label: string;
    summary: string;
    complexity: { time: string; space: string };
    solutions: Record<Language, string>;
    generateSteps: (input: unknown) => VizStep[];
  }[];
  /** Also append topic-pattern approaches (GenericTopicViz). */
  includePatternAlts?: boolean;
};

/** Attach approaches[] to a Tier A problem definition. */
export function enrichInteractiveProblem<T extends ProblemDefinition>(
  problem: T,
  opts: EnrichOpts,
): T {
  const primaryGen = problem.generateSteps;
  const primary: ProblemApproach = stripGen({
    id: opts.primaryId,
    label: opts.primaryLabel,
    summary: opts.primarySummary,
    complexity: problem.complexity,
    solutions: problem.solutions,
    codeExplanation: problem.codeExplanation,
    intuition: problem.intuition,
    kind: "interactive",
    generateSteps: (input) => primaryGen(input as never),
    vizSteps: problem.vizSteps,
  });

  const approaches: ProblemApproach[] = [primary];

  for (const ex of opts.extras ?? []) {
    if (approaches.some((a) => a.id === ex.id)) continue;
    const vizSteps = ex.generateSteps(problem.defaultInput);
    approaches.push({
      id: ex.id,
      label: ex.label,
      summary: ex.summary,
      complexity: ex.complexity,
      solutions: ex.solutions,
      codeExplanation: `${ex.label} approach.`,
      intuition: ex.summary,
      kind: "interactive",
      generateSteps: ex.generateSteps,
      vizSteps,
    });
  }

  if (opts.includePatternAlts !== false) {
    const topic = primaryTopic(problem.topics);
    const specs = topicApproachSpecs(topic).filter(
      (s) =>
        s.id !== "brute-force" &&
        !approaches.some((a) => a.id === s.id || a.id === `pattern-${s.id}` || a.label === s.label),
    );
    for (const spec of specs.slice(0, 2)) {
      const entry = {
        title: problem.title,
        topics: problem.topics,
        slug: problem.slug,
      };
      const gen = (_input: unknown) =>
        generateGenericSteps(entry, _input as GenericInput, { forceTopic: spec.topic });
      approaches.push({
        id: `pattern-${spec.id}`,
        label: `${spec.label} (pattern)`,
        summary: spec.summary,
        complexity: spec.complexity,
        solutions: patternSolutions(spec.topic, problem.title),
        codeExplanation: `Pattern skeleton — ${spec.label}.`,
        intuition: intuitionFor(spec.topic),
        kind: "pattern",
        topic: spec.topic,
        generateSteps: gen,
        vizSteps: gen({ demo: "default" }),
      });
    }
  }

  // Guarantee a Brute Force interactive chip on every Tier A problem.
  if (!approaches.some((a) => a.id === "brute-force")) {
    const keyed = TIER_A_APPROACH_GENERATORS[`${problem.slug}::brute-force`];
    if (keyed) {
      approaches.splice(1, 0, {
        id: "brute-force",
        label: "Brute Force",
        summary: "Naive enumeration without the optimal structure.",
        complexity: { time: "Often O(n²)", space: "O(1)–O(n)" },
        solutions: problem.solutions,
        codeExplanation: "Brute Force approach.",
        intuition: "Try all candidates.",
        kind: "interactive",
        generateSteps: keyed,
        vizSteps: keyed(problem.defaultInput),
      });
    } else {
      const topic = primaryTopic(problem.topics);
      const entry = { title: problem.title, topics: problem.topics, slug: problem.slug };
      const gen = (_input: unknown) =>
        generateGenericSteps(entry, _input as GenericInput, { forceTopic: "Array" });
      approaches.splice(1, 0, {
        id: "brute-force",
        label: "Brute Force",
        summary: "Naive scan / enumeration pattern for this problem family.",
        complexity: { time: "O(n²)–exp", space: "O(1)–O(n)" },
        solutions: patternSolutions("Array", problem.title),
        codeExplanation: "Brute Force pattern skeleton.",
        intuition: intuitionFor(topic),
        kind: "pattern",
        topic: "Array",
        generateSteps: gen,
        vizSteps: gen({ demo: "default" }),
      });
    }
  }

  return {
    ...problem,
    approaches,
    defaultApproachId: opts.primaryId,
    interactive: true,
  };
}

export function enrichKnownInteractive(problem: ProblemDefinition): ProblemDefinition {
  switch (problem.slug) {
    case "two-sum":
      return enrichInteractiveProblem(problem, {
        primaryId: "hash-map",
        primaryLabel: "Hash Map",
        primarySummary: "One pass: store value→index and look up the complement.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Try every pair (i, j) until the sum matches the target.",
            complexity: { time: "O(n²)", space: "O(1)" },
            solutions: BRUTE_TWO_SUM_SOLUTIONS,
            generateSteps: (input) => generateTwoSumBrute(input as TwoSumInput),
          },
        ],
      });
    case "climbing-stairs":
      return enrichInteractiveProblem(problem, {
        primaryId: "bottom-up",
        primaryLabel: "Bottom-up DP",
        primarySummary: "dp[i] = dp[i-1] + dp[i-2] from the base cases.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Naive top-down recurrence (exponential without memo).",
            complexity: { time: "O(2ⁿ)", space: "O(n)" },
            solutions: REC_CLIMB_SOLUTIONS,
            generateSteps: (input) => generateClimbingRecursion(input as ClimbingStairsInput),
          },
        ],
      });
    case "contains-duplicate":
      return enrichInteractiveProblem(problem, {
        primaryId: "hash-set",
        primaryLabel: "Hash Set",
        primarySummary: "Insert while scanning; collide → duplicate.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Compare every pair (i, j) for equality.",
            complexity: { time: "O(n²)", space: "O(1)" },
            solutions: {
              java: `class Solution {
  public boolean containsDuplicate(int[] nums) {
    for (int i = 0; i < nums.length; i++)
      for (int j = i + 1; j < nums.length; j++)
        if (nums[i] == nums[j]) return true;
    return false;
  }
}`,
              python: `class Solution:
    def containsDuplicate(self, nums: list[int]) -> bool:
        for i in range(len(nums)):
            for j in range(i + 1, len(nums)):
                if nums[i] == nums[j]:
                    return True
        return False`,
              cpp: `class Solution {
public:
  bool containsDuplicate(vector<int>& nums) {
    for (int i = 0; i < (int)nums.size(); i++)
      for (int j = i + 1; j < (int)nums.size(); j++)
        if (nums[i] == nums[j]) return true;
    return false;
  }
};`,
            },
            generateSteps: (input) => generateContainsBrute(input as ContainsDuplicateInput),
          },
          {
            id: "sorting",
            label: "Sorting",
            summary: "Sort, then check adjacent equals.",
            complexity: { time: "O(n log n)", space: "O(1)–O(n)" },
            solutions: {
              java: `class Solution {
  public boolean containsDuplicate(int[] nums) {
    Arrays.sort(nums);
    for (int i = 1; i < nums.length; i++)
      if (nums[i] == nums[i-1]) return true;
    return false;
  }
}`,
              python: `class Solution:
    def containsDuplicate(self, nums: list[int]) -> bool:
        nums.sort()
        return any(nums[i] == nums[i-1] for i in range(1, len(nums)))`,
              cpp: `class Solution {
public:
  bool containsDuplicate(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    for (int i = 1; i < (int)nums.size(); i++)
      if (nums[i] == nums[i-1]) return true;
    return false;
  }
};`,
            },
            generateSteps: (input) => generateContainsSort(input as ContainsDuplicateInput),
          },
        ],
      });
    case "valid-anagram":
      return enrichInteractiveProblem(problem, {
        primaryId: "count-map",
        primaryLabel: "Count map",
        primarySummary: "Frequency counters must match.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Sort both strings and compare.",
            complexity: { time: "O(n log n)", space: "O(n)" },
            solutions: {
              java: `class Solution {
  public boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    char[] a = s.toCharArray(), b = t.toCharArray();
    Arrays.sort(a); Arrays.sort(b);
    return Arrays.equals(a, b);
  }
}`,
              python: `class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        return sorted(s) == sorted(t)`,
              cpp: `class Solution {
public:
  bool isAnagram(string s, string t) {
    sort(s.begin(), s.end());
    sort(t.begin(), t.end());
    return s == t;
  }
};`,
            },
            generateSteps: (input) => generateAnagramSort(input as ValidAnagramInput),
          },
        ],
      });
    case "move-zeroes":
      return enrichInteractiveProblem(problem, {
        primaryId: "two-pointers",
        primaryLabel: "Two pointers",
        primarySummary: "Slow writes non-zeroes; fast scans.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Collect non-zeroes into a new array, then pad zeros.",
            complexity: { time: "O(n)", space: "O(n)" },
            solutions: {
              java: `class Solution {
  public void moveZeroes(int[] nums) {
    int[] out = new int[nums.length];
    int w = 0;
    for (int x : nums) if (x != 0) out[w++] = x;
    System.arraycopy(out, 0, nums, 0, nums.length);
  }
}`,
              python: `class Solution:
    def moveZeroes(self, nums: list[int]) -> None:
        out = [x for x in nums if x != 0]
        nums[:] = out + [0] * (len(nums) - len(out))`,
              cpp: `class Solution {
public:
  void moveZeroes(vector<int>& nums) {
    vector<int> out;
    for (int x : nums) if (x) out.push_back(x);
    out.resize(nums.size());
    nums = out;
  }
};`,
            },
            generateSteps: (input) => generateMoveZeroesExtra(input as MoveZeroesInput),
          },
        ],
      });
    case "best-time-to-buy-and-sell-stock":
      return enrichInteractiveProblem(problem, {
        primaryId: "one-pass",
        primaryLabel: "One pass",
        primarySummary: "Track min so far and best profit.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Try every buy day i and sell day j > i.",
            complexity: { time: "O(n²)", space: "O(1)" },
            solutions: {
              java: `class Solution {
  public int maxProfit(int[] prices) {
    int best = 0;
    for (int i = 0; i < prices.length; i++)
      for (int j = i + 1; j < prices.length; j++)
        best = Math.max(best, prices[j] - prices[i]);
    return best;
  }
}`,
              python: `class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        best = 0
        for i in range(len(prices)):
            for j in range(i + 1, len(prices)):
                best = max(best, prices[j] - prices[i])
        return best`,
              cpp: `class Solution {
public:
  int maxProfit(vector<int>& prices) {
    int best = 0;
    for (int i = 0; i < (int)prices.size(); i++)
      for (int j = i + 1; j < (int)prices.size(); j++)
        best = max(best, prices[j] - prices[i]);
    return best;
  }
};`,
            },
            generateSteps: (input) => generateBuySellBrute(input as BuySellStockInput),
          },
        ],
      });
    case "longest-substring-without-repeating-characters":
      return enrichInteractiveProblem(problem, {
        primaryId: "sliding-window",
        primaryLabel: "Sliding window",
        primarySummary: "Grow/shrink window with last-seen indices.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Check every substring for uniqueness.",
            complexity: { time: "O(n²)", space: "O(min(n,Σ))" },
            solutions: {
              java: `class Solution {
  public int lengthOfLongestSubstring(String s) {
    int best = 0;
    for (int i = 0; i < s.length(); i++) {
      Set<Character> seen = new HashSet<>();
      for (int j = i; j < s.length(); j++) {
        if (!seen.add(s.charAt(j))) break;
        best = Math.max(best, j - i + 1);
      }
    }
    return best;
  }
}`,
              python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        best = 0
        for i in range(len(s)):
            seen = set()
            for j in range(i, len(s)):
                if s[j] in seen: break
                seen.add(s[j])
                best = max(best, j - i + 1)
        return best`,
              cpp: `class Solution {
public:
  int lengthOfLongestSubstring(string s) {
    int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
      unordered_set<char> seen;
      for (int j = i; j < (int)s.size(); j++) {
        if (!seen.insert(s[j]).second) break;
        best = max(best, j - i + 1);
      }
    }
    return best;
  }
};`,
            },
            generateSteps: (input) => generateLongestBrute(input as LongestSubstringInput),
          },
        ],
      });
    case "kth-largest-element-in-an-array":
      return enrichInteractiveProblem(problem, {
        primaryId: "min-heap",
        primaryLabel: "Min-heap",
        primarySummary: "Size-k heap; root is the kth largest.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Sort descending and pick index k-1.",
            complexity: { time: "O(n log n)", space: "O(1)–O(n)" },
            solutions: {
              java: `class Solution {
  public int findKthLargest(int[] nums, int k) {
    Arrays.sort(nums);
    return nums[nums.length - k];
  }
}`,
              python: `class Solution:
    def findKthLargest(self, nums: list[int], k: int) -> int:
        return sorted(nums, reverse=True)[k - 1]`,
              cpp: `class Solution {
public:
  int findKthLargest(vector<int>& nums, int k) {
    sort(nums.begin(), nums.end(), greater<>());
    return nums[k - 1];
  }
};`,
            },
            generateSteps: (input) => generateKthSort(input as KthLargestInput),
          },
        ],
      });
    case "valid-parentheses":
      return enrichInteractiveProblem(problem, {
        primaryId: "stack",
        primaryLabel: "Stack",
        primarySummary: "Push opens; pop on matching closes.",
      });
    case "binary-tree-level-order":
      return enrichInteractiveProblem(problem, {
        primaryId: "bfs",
        primaryLabel: "BFS",
        primarySummary: "Queue processes the tree level by level.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Recurse with depth; append into result[depth].",
            complexity: { time: "O(n)", space: "O(h)" },
            solutions: {
              java: `class Solution {
  public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    dfs(root, 0, res);
    return res;
  }
  void dfs(TreeNode n, int d, List<List<Integer>> res) {
    if (n == null) return;
    if (res.size() == d) res.add(new ArrayList<>());
    res.get(d).add(n.val);
    dfs(n.left, d + 1, res);
    dfs(n.right, d + 1, res);
  }
}`,
              python: `class Solution:
    def levelOrder(self, root):
        res = []
        def dfs(n, d):
            if not n: return
            if len(res) == d: res.append([])
            res[d].append(n.val)
            dfs(n.left, d + 1)
            dfs(n.right, d + 1)
        dfs(root, 0)
        return res`,
              cpp: `class Solution {
public:
  vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> res;
    dfs(root, 0, res);
    return res;
  }
  void dfs(TreeNode* n, int d, vector<vector<int>>& res) {
    if (!n) return;
    if ((int)res.size() == d) res.push_back({});
    res[d].push_back(n->val);
    dfs(n->left, d + 1, res);
    dfs(n->right, d + 1, res);
  }
};`,
            },
            generateSteps: (input) => generateLevelOrderDfs(input as LevelOrderInput),
          },
        ],
      });
    case "merge-intervals":
      return enrichInteractiveProblem(problem, {
        primaryId: "sort-merge",
        primaryLabel: "Sort + merge",
        primarySummary: "Sort by start, merge overlapping ranges.",
      });
    case "min-stack":
      return enrichInteractiveProblem(problem, {
        primaryId: "aux-stack",
        primaryLabel: "Aux min stack",
        primarySummary: "Parallel stack tracks the running minimum.",
      });
    case "reverse-linked-list":
      return enrichInteractiveProblem(problem, {
        primaryId: "iterative",
        primaryLabel: "Iterative",
        primarySummary: "Rewire prev/curr/next in one pass.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Reverse the rest, then rewire head on the way back.",
            complexity: { time: "O(n)", space: "O(n)" },
            solutions: {
              java: `class Solution {
  public ListNode reverseList(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode newHead = reverseList(head.next);
    head.next.next = head;
    head.next = null;
    return newHead;
  }
}`,
              python: `class Solution:
    def reverseList(self, head):
        if not head or not head.next:
            return head
        new_head = self.reverseList(head.next)
        head.next.next = head
        head.next = None
        return new_head`,
              cpp: `class Solution {
public:
  ListNode* reverseList(ListNode* head) {
    if (!head || !head->next) return head;
    ListNode* nh = reverseList(head->next);
    head->next->next = head;
    head->next = nullptr;
    return nh;
  }
};`,
            },
            generateSteps: (input) => generateReverseRecursive(input as ReverseLinkedListInput),
          },
        ],
      });
    case "maximum-depth-of-binary-tree":
      return enrichInteractiveProblem(problem, {
        primaryId: "recursion",
        primaryLabel: "Recursion",
        primarySummary: "1 + max(depth left, depth right).",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Count waves of a level-order traversal.",
            complexity: { time: "O(n)", space: "O(w)" },
            solutions: {
              java: `class Solution {
  public int maxDepth(TreeNode root) {
    if (root == null) return 0;
    Queue<TreeNode> q = new LinkedList<>();
    q.add(root);
    int d = 0;
    while (!q.isEmpty()) {
      for (int i = q.size(); i > 0; i--) {
        TreeNode n = q.poll();
        if (n.left != null) q.add(n.left);
        if (n.right != null) q.add(n.right);
      }
      d++;
    }
    return d;
  }
}`,
              python: `class Solution:
    def maxDepth(self, root) -> int:
        if not root: return 0
        from collections import deque
        q, d = deque([root]), 0
        while q:
            for _ in range(len(q)):
                n = q.popleft()
                if n.left: q.append(n.left)
                if n.right: q.append(n.right)
            d += 1
        return d`,
              cpp: `class Solution {
public:
  int maxDepth(TreeNode* root) {
    if (!root) return 0;
    queue<TreeNode*> q; q.push(root);
    int d = 0;
    while (!q.empty()) {
      for (int i = q.size(); i > 0; i--) {
        auto* n = q.front(); q.pop();
        if (n->left) q.push(n->left);
        if (n->right) q.push(n->right);
      }
      d++;
    }
    return d;
  }
};`,
            },
            generateSteps: (input) => generateMaxDepthBfs(input as MaxDepthInput),
          },
        ],
      });
    case "number-of-islands":
      return enrichInteractiveProblem(problem, {
        primaryId: "dfs-flood",
        primaryLabel: "DFS flood",
        primarySummary: "Flood each unvisited land cell; count components.",
        extras: [
          {
            id: "brute-force",
            label: "Brute Force",
            summary: "Queue expands each island instead of recursion.",
            complexity: { time: "O(mn)", space: "O(mn)" },
            solutions: {
              java: `class Solution {
  public int numIslands(char[][] grid) {
    int count = 0;
    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
    for (int r = 0; r < grid.length; r++)
      for (int c = 0; c < grid[0].length; c++)
        if (grid[r][c] == '1') {
          count++;
          Queue<int[]> q = new LinkedList<>();
          q.add(new int[]{r,c}); grid[r][c] = '0';
          while (!q.isEmpty()) {
            int[] p = q.poll();
            for (int[] d : dirs) {
              int nr = p[0]+d[0], nc = p[1]+d[1];
              if (nr>=0 && nc>=0 && nr<grid.length && nc<grid[0].length && grid[nr][nc]=='1') {
                grid[nr][nc] = '0'; q.add(new int[]{nr,nc});
              }
            }
          }
        }
    return count;
  }
}`,
              python: `class Solution:
    def numIslands(self, grid):
        if not grid: return 0
        R, C, count = len(grid), len(grid[0]), 0
        for r in range(R):
            for c in range(C):
                if grid[r][c] != "1": continue
                count += 1
                q = [(r, c)]; grid[r][c] = "0"
                while q:
                    cr, cc = q.pop(0)
                    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                        nr, nc = cr+dr, cc+dc
                        if 0<=nr<R and 0<=nc<C and grid[nr][nc]=="1":
                            grid[nr][nc] = "0"; q.append((nr, nc))
        return count`,
              cpp: `class Solution {
public:
  int numIslands(vector<vector<char>>& grid) {
    int count = 0, R = grid.size(), C = R ? grid[0].size() : 0;
    int dirs[4][2] = {{1,0},{-1,0},{0,1},{0,-1}};
    for (int r = 0; r < R; r++)
      for (int c = 0; c < C; c++)
        if (grid[r][c] == '1') {
          count++;
          queue<pair<int,int>> q; q.push({r,c}); grid[r][c] = '0';
          while (!q.empty()) {
            auto [cr, cc] = q.front(); q.pop();
            for (auto& d : dirs) {
              int nr = cr+d[0], nc = cc+d[1];
              if (nr>=0 && nc>=0 && nr<R && nc<C && grid[nr][nc]=='1') {
                grid[nr][nc] = '0'; q.push({nr,nc});
              }
            }
          }
        }
    return count;
  }
};`,
            },
            generateSteps: (input) => generateIslandsBfs(input as NumberOfIslandsInput),
          },
        ],
      });
    default:
      return enrichInteractiveProblem(problem, {
        primaryId: "optimal",
        primaryLabel: problem.topics[0] ?? "Solution",
        primarySummary: problem.intuition.slice(0, 120),
      });
  }
}
