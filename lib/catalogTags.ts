import type { DSTopic } from "./types";

/** Map LeetCode topic tag strings → our DSTopic union (unknown tags omitted). */
const TAG_MAP: Record<string, DSTopic> = {
  Array: "Array",
  String: "String",
  "Hash Table": "Hash Map",
  "Hash Map": "Hash Map",
  Stack: "Stack",
  Queue: "Queue",
  "Linked List": "Linked List",
  Tree: "Tree",
  "Binary Tree": "Tree",
  "Binary Search Tree": "BST",
  "Binary Search": "BST",
  Heap: "Heap",
  "Heap (Priority Queue)": "Heap",
  "Priority Queue": "Heap",
  Graph: "Graph",
  "Depth-First Search": "DFS",
  "Breadth-First Search": "BFS",
  "Union Find": "Union-Find",
  "Union-Find": "Union-Find",
  "Dynamic Programming": "DP",
  "Two Pointers": "Two Pointers",
  "Sliding Window": "Sliding Window",
  Sorting: "Sorting",
  Greedy: "Greedy",
  Recursion: "Recursion",
  Backtracking: "Backtracking",
  Trie: "Trie",
  Math: "Math",
  "Bit Manipulation": "Bit Manipulation",
  "Interval": "Intervals",
  Intervals: "Intervals",
  Matrix: "Array",
  Simulation: "Array",
  Counting: "Hash Map",
  "Prefix Sum": "Array",
  "Monotonic Stack": "Stack",
  "Monotonic Queue": "Queue",
  Design: "Hash Map",
  Database: "Array",
  Shell: "String",
  Concurrency: "Array",
  "Divide and Conquer": "Recursion",
  Memoization: "DP",
  "Shortest Path": "Graph",
  "Topological Sort": "Graph",
  "Strongly Connected Component": "Graph",
  "Eulerian Circuit": "Graph",
  "Minimum Spanning Tree": "Graph",
  Geometry: "Math",
  "Number Theory": "Math",
  Combinatorics: "Math",
  "Game Theory": "Math",
  "Probability and Statistics": "Math",
  "Rolling Hash": "String",
  "String Matching": "String",
  "Hash Function": "Hash Map",
  "Data Stream": "Heap",
  Iterator: "Array",
  "Doubly-Linked List": "Linked List",
  "Ordered Set": "BST",
  "Segment Tree": "Tree",
  "Binary Indexed Tree": "Tree",
  "Line Sweep": "Intervals",
  "Merge Sort": "Sorting",
  "Quickselect": "Sorting",
  "Counting Sort": "Sorting",
  "Radix Sort": "Sorting",
  "Bucket Sort": "Sorting",
  Brainteaser: "Math",
  Interactive: "Array",
};

export function mapLeetCodeTag(tag: string): DSTopic | null {
  return TAG_MAP[tag] ?? null;
}

export function mapLeetCodeTags(tags: string[]): DSTopic[] {
  const out: DSTopic[] = [];
  const seen = new Set<DSTopic>();
  for (const tag of tags) {
    const mapped = mapLeetCodeTag(tag);
    if (mapped && !seen.has(mapped)) {
      seen.add(mapped);
      out.push(mapped);
    }
  }
  return out;
}

/** Prefer a concrete data-structure topic for generic viz selection. */
const PRIMARY_PRIORITY: DSTopic[] = [
  "Linked List",
  "Tree",
  "BST",
  "Heap",
  "Graph",
  "Union-Find",
  "Trie",
  "DP",
  "Stack",
  "Queue",
  "Hash Map",
  "Intervals",
  "Sliding Window",
  "Two Pointers",
  "BFS",
  "DFS",
  "Backtracking",
  "Recursion",
  "Sorting",
  "String",
  "Array",
  "Greedy",
  "Bit Manipulation",
  "Math",
];

export function primaryTopic(topics: DSTopic[]): DSTopic {
  for (const t of PRIMARY_PRIORITY) {
    if (topics.includes(t)) return t;
  }
  return topics[0] ?? "Array";
}
