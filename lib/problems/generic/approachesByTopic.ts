import type { DSTopic, Language } from "@/lib/types";

export type TopicApproachSpec = {
  id: string;
  label: string;
  summary: string;
  /** Viz / step-builder topic family. */
  topic: DSTopic;
  complexity: { time: string; space: string };
  /** Prefer as default when this topic is primary. */
  preferred?: boolean;
};

/** 2–4 named approaches per topic family for Tier B catalog problems. */
export const APPROACHES_BY_TOPIC: Record<DSTopic, TopicApproachSpec[]> = {
  Array: [
    {
      id: "brute-scan",
      label: "Brute scan",
      summary: "Nested or linear scans without auxiliary structures.",
      topic: "Array",
      complexity: { time: "O(n)–O(n²)", space: "O(1)" },
    },
    {
      id: "hash-map",
      label: "Hash Map",
      summary: "Trade space for O(1) lookups while scanning.",
      topic: "Hash Map",
      complexity: { time: "O(n)", space: "O(n)" },
      preferred: true,
    },
    {
      id: "sorting",
      label: "Sorting",
      summary: "Sort first, then two-pointers or binary search.",
      topic: "Sorting",
      complexity: { time: "O(n log n)", space: "O(1)–O(n)" },
    },
  ],
  "Hash Map": [
    {
      id: "brute-scan",
      label: "Brute scan",
      summary: "Compare every pair / count with nested loops.",
      topic: "Array",
      complexity: { time: "O(n²)", space: "O(1)" },
    },
    {
      id: "hash-map",
      label: "Hash Map",
      summary: "Store seen values for O(1) complement / frequency lookups.",
      topic: "Hash Map",
      complexity: { time: "O(n)", space: "O(n)" },
      preferred: true,
    },
    {
      id: "sorting",
      label: "Sorting",
      summary: "Sort then scan — simpler code, slower asymptotics.",
      topic: "Sorting",
      complexity: { time: "O(n log n)", space: "O(1)–O(n)" },
    },
  ],
  "Two Pointers": [
    {
      id: "brute",
      label: "Brute pairs",
      summary: "Check all index pairs.",
      topic: "Array",
      complexity: { time: "O(n²)", space: "O(1)" },
    },
    {
      id: "two-pointers",
      label: "Two Pointers",
      summary: "Move L/R based on sorted order or invariants.",
      topic: "Two Pointers",
      complexity: { time: "O(n)", space: "O(1)" },
      preferred: true,
    },
  ],
  "Sliding Window": [
    {
      id: "brute-window",
      label: "Brute window",
      summary: "Enumerate every subarray / substring.",
      topic: "Array",
      complexity: { time: "O(n²)", space: "O(1)–O(n)" },
    },
    {
      id: "sliding-window",
      label: "Sliding Window",
      summary: "Grow/shrink a contiguous range while maintaining an invariant.",
      topic: "Sliding Window",
      complexity: { time: "O(n)", space: "O(k)" },
      preferred: true,
    },
  ],
  Stack: [
    {
      id: "brute",
      label: "Brute nest check",
      summary: "Recount nesting at each index (slow / awkward).",
      topic: "Array",
      complexity: { time: "O(n²)", space: "O(1)" },
    },
    {
      id: "stack",
      label: "Stack",
      summary: "Push opens, pop on closes — LIFO matches nesting.",
      topic: "Stack",
      complexity: { time: "O(n)", space: "O(n)" },
      preferred: true,
    },
  ],
  Queue: [
    {
      id: "array-scan",
      label: "Array scan",
      summary: "Process with an explicit index list.",
      topic: "Array",
      complexity: { time: "O(n)", space: "O(n)" },
    },
    {
      id: "queue-bfs",
      label: "Queue / BFS",
      summary: "FIFO layer expansion.",
      topic: "BFS",
      complexity: { time: "O(n)", space: "O(n)" },
      preferred: true,
    },
  ],
  Tree: [
    {
      id: "dfs-recursion",
      label: "DFS recursion",
      summary: "Recurse on left/right and combine.",
      topic: "DFS",
      complexity: { time: "O(n)", space: "O(h)" },
      preferred: true,
    },
    {
      id: "bfs",
      label: "BFS levels",
      summary: "Queue level-order traversal.",
      topic: "BFS",
      complexity: { time: "O(n)", space: "O(w)" },
    },
  ],
  BST: [
    {
      id: "bst-search",
      label: "BST search",
      summary: "Prune half the tree at each comparison.",
      topic: "BST",
      complexity: { time: "O(h)–O(n)", space: "O(h)" },
      preferred: true,
    },
    {
      id: "dfs",
      label: "Full DFS",
      summary: "Ignore order and walk every node.",
      topic: "DFS",
      complexity: { time: "O(n)", space: "O(h)" },
    },
  ],
  Heap: [
    {
      id: "sorting",
      label: "Full sort",
      summary: "Sort the array and pick the answer.",
      topic: "Sorting",
      complexity: { time: "O(n log n)", space: "O(1)–O(n)" },
    },
    {
      id: "heap",
      label: "Heap / top-k",
      summary: "Keep a size-k priority queue.",
      topic: "Heap",
      complexity: { time: "O(n log k)", space: "O(k)" },
      preferred: true,
    },
  ],
  Graph: [
    {
      id: "dfs",
      label: "DFS",
      summary: "Explore deeply with recursion or an explicit stack.",
      topic: "DFS",
      complexity: { time: "O(V + E)", space: "O(V)" },
    },
    {
      id: "bfs",
      label: "BFS",
      summary: "Layered exploration — shortest unweighted paths.",
      topic: "BFS",
      complexity: { time: "O(V + E)", space: "O(V)" },
      preferred: true,
    },
    {
      id: "union-find",
      label: "Union-Find",
      summary: "Merge components for connectivity queries.",
      topic: "Union-Find",
      complexity: { time: "≈ O(V + E)", space: "O(V)" },
    },
  ],
  DP: [
    {
      id: "recursion",
      label: "Recursion",
      summary: "Naive top-down without memo — exponential.",
      topic: "Recursion",
      complexity: { time: "O(2ⁿ) typical", space: "O(n)" },
    },
    {
      id: "bottom-up",
      label: "Bottom-up DP",
      summary: "Fill a table from base cases.",
      topic: "DP",
      complexity: { time: "O(states)", space: "O(states)" },
      preferred: true,
    },
  ],
  Recursion: [
    {
      id: "recursion",
      label: "Recursion",
      summary: "Break into smaller self-similar calls.",
      topic: "Recursion",
      complexity: { time: "Depends", space: "O(depth)" },
      preferred: true,
    },
    {
      id: "iterative",
      label: "Iterative / stack",
      summary: "Simulate the call stack explicitly.",
      topic: "Stack",
      complexity: { time: "Same order", space: "O(depth)" },
    },
  ],
  Backtracking: [
    {
      id: "brute",
      label: "Enumerate",
      summary: "Generate candidates without pruning.",
      topic: "Array",
      complexity: { time: "Exponential", space: "O(n)" },
    },
    {
      id: "backtracking",
      label: "Backtracking",
      summary: "Choose, recurse, undo — prune dead ends.",
      topic: "Backtracking",
      complexity: { time: "Exponential (pruned)", space: "O(n)" },
      preferred: true,
    },
  ],
  String: [
    {
      id: "brute",
      label: "Brute substrings",
      summary: "Check every i…j range.",
      topic: "String",
      complexity: { time: "O(n²)", space: "O(1)" },
    },
    {
      id: "sliding-window",
      label: "Sliding Window",
      summary: "Maintain a character window / set.",
      topic: "Sliding Window",
      complexity: { time: "O(n)", space: "O(k)" },
      preferred: true,
    },
    {
      id: "hash-map",
      label: "Hash Map",
      summary: "Frequency / last-seen maps.",
      topic: "Hash Map",
      complexity: { time: "O(n)", space: "O(k)" },
    },
  ],
  "Linked List": [
    {
      id: "array-copy",
      label: "Copy to array",
      summary: "Materialize values then solve.",
      topic: "Array",
      complexity: { time: "O(n)", space: "O(n)" },
    },
    {
      id: "pointers",
      label: "Pointer rewire",
      summary: "prev / curr / next in place.",
      topic: "Linked List",
      complexity: { time: "O(n)", space: "O(1)" },
      preferred: true,
    },
  ],
  Intervals: [
    {
      id: "brute",
      label: "Brute overlap",
      summary: "Compare every pair of intervals.",
      topic: "Array",
      complexity: { time: "O(n²)", space: "O(1)" },
    },
    {
      id: "sort-merge",
      label: "Sort + merge",
      summary: "Sort by start, then sweep / merge.",
      topic: "Intervals",
      complexity: { time: "O(n log n)", space: "O(n)" },
      preferred: true,
    },
  ],
  Sorting: [
    {
      id: "brute",
      label: "Unsorted scan",
      summary: "Solve without ordering first.",
      topic: "Array",
      complexity: { time: "Often O(n²)", space: "O(1)" },
    },
    {
      id: "sorting",
      label: "Sort first",
      summary: "Ordering unlocks two-pointers / greedy.",
      topic: "Sorting",
      complexity: { time: "O(n log n)", space: "O(1)–O(n)" },
      preferred: true,
    },
  ],
  Greedy: [
    {
      id: "brute",
      label: "Enumerate choices",
      summary: "Try many combinations.",
      topic: "Array",
      complexity: { time: "Exponential–O(n²)", space: "O(n)" },
    },
    {
      id: "greedy",
      label: "Greedy",
      summary: "Commit to the locally best choice.",
      topic: "Greedy",
      complexity: { time: "O(n) or O(n log n)", space: "O(1)" },
      preferred: true,
    },
  ],
  Trie: [
    {
      id: "hash-map",
      label: "Hash set of words",
      summary: "Store whole strings; weak on prefixes.",
      topic: "Hash Map",
      complexity: { time: "O(n·L)", space: "O(n·L)" },
    },
    {
      id: "trie",
      label: "Trie",
      summary: "Share prefix paths for dictionary queries.",
      topic: "Trie",
      complexity: { time: "O(n·L)", space: "O(alphabet·nodes)" },
      preferred: true,
    },
  ],
  "Union-Find": [
    {
      id: "dfs",
      label: "DFS components",
      summary: "Flood each unvisited node.",
      topic: "DFS",
      complexity: { time: "O(V + E)", space: "O(V)" },
    },
    {
      id: "union-find",
      label: "Union-Find",
      summary: "Union edges; count parents.",
      topic: "Union-Find",
      complexity: { time: "≈ O(V + E)", space: "O(V)" },
      preferred: true,
    },
  ],
  "Bit Manipulation": [
    {
      id: "brute",
      label: "Arithmetic",
      summary: "Use normal math / loops.",
      topic: "Math",
      complexity: { time: "Depends", space: "O(1)" },
    },
    {
      id: "bits",
      label: "Bit tricks",
      summary: "Masks, XOR, shifts for packed state.",
      topic: "Bit Manipulation",
      complexity: { time: "O(1)–O(n)", space: "O(1)" },
      preferred: true,
    },
  ],
  Math: [
    {
      id: "simulation",
      label: "Simulation",
      summary: "Follow the process step by step.",
      topic: "Array",
      complexity: { time: "Depends", space: "O(1)" },
    },
    {
      id: "math",
      label: "Closed form / theory",
      summary: "Use a formula or number-theory insight.",
      topic: "Math",
      complexity: { time: "Often O(1)–O(√n)", space: "O(1)" },
      preferred: true,
    },
  ],
  BFS: [
    {
      id: "dfs",
      label: "DFS",
      summary: "Deep-first exploration (not shortest in unweighted graphs).",
      topic: "DFS",
      complexity: { time: "O(V + E)", space: "O(V)" },
    },
    {
      id: "bfs",
      label: "BFS",
      summary: "Queue levels — shortest unweighted paths.",
      topic: "BFS",
      complexity: { time: "O(V + E)", space: "O(V)" },
      preferred: true,
    },
  ],
  DFS: [
    {
      id: "dfs",
      label: "DFS",
      summary: "Deep recursion or explicit stack.",
      topic: "DFS",
      complexity: { time: "O(V + E)", space: "O(V)" },
      preferred: true,
    },
    {
      id: "bfs",
      label: "BFS",
      summary: "Level-order alternative.",
      topic: "BFS",
      complexity: { time: "O(V + E)", space: "O(V)" },
    },
  ],
};

/** Canonical brute-force chip for every topic pack. */
export const BRUTE_FORCE_SPEC: TopicApproachSpec = {
  id: "brute-force",
  label: "Brute Force",
  summary: "Naive enumeration — try all candidates without clever structures.",
  topic: "Array",
  complexity: { time: "O(n²)–exp", space: "O(1)–O(n)" },
};

const BRUTE_ID_ALIASES = new Set([
  "brute",
  "brute-scan",
  "brute-window",
  "brute-force",
  "array-scan",
  "simulation",
  "unsorted",
]);

function normalizeBruteSpec(s: TopicApproachSpec): TopicApproachSpec {
  if (s.id === "brute-force") return { ...s, label: s.label.startsWith("Brute") ? s.label : "Brute Force" };
  if (BRUTE_ID_ALIASES.has(s.id) || /^brute/i.test(s.id) || s.label.toLowerCase().includes("brute")) {
    return { ...s, id: "brute-force", label: "Brute Force" };
  }
  return s;
}

export function topicApproachSpecs(primary: DSTopic): TopicApproachSpec[] {
  const specs = (APPROACHES_BY_TOPIC[primary] ?? APPROACHES_BY_TOPIC.Array).map(normalizeBruteSpec);
  const seen = new Set<string>();
  const out: TopicApproachSpec[] = [];
  for (const s of specs) {
    if (seen.has(s.id)) continue;
    seen.add(s.id);
    out.push(s);
  }
  if (!seen.has("brute-force")) {
    const topicBrute: TopicApproachSpec = {
      ...BRUTE_FORCE_SPEC,
      topic: primary === "Recursion" || primary === "DP" ? "Recursion" : "Array",
      summary:
        primary === "Tree" || primary === "BST" || primary === "DFS"
          ? "Visit / recount every node without pruning."
          : primary === "Graph" || primary === "BFS" || primary === "Union-Find"
            ? "Enumerate all edges/nodes naively."
            : primary === "DP" || primary === "Recursion"
              ? "Exponential recursion without memoization."
              : primary === "Heap"
                ? "Full sort instead of a size-k heap."
                : primary === "Linked List"
                  ? "Copy to an array then solve."
                  : primary === "Trie"
                    ? "Store whole strings in a hash set."
                    : BRUTE_FORCE_SPEC.summary,
    };
    out.unshift(topicBrute);
  }
  // Prefer optimal as default: keep preferred specs; brute stays available but not preferred
  return out.slice(0, 4);
}

export function defaultApproachId(primary: DSTopic): string {
  const specs = topicApproachSpecs(primary);
  const preferred = specs.find((s) => s.preferred);
  if (preferred) return preferred.id;
  const nonBrute = specs.find((s) => s.id !== "brute-force");
  return nonBrute?.id ?? specs[0]?.id ?? "brute-force";
}

export function skeletonForApproach(
  topic: DSTopic,
  title: string,
  patternSolutions: (topic: DSTopic, title: string) => Record<Language, string>,
): Record<Language, string> {
  return patternSolutions(topic, title);
}
