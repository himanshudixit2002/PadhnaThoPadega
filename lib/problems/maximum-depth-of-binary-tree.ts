import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type TreeNodeViz = {
  id: string;
  val: number;
  x: number;
  y: number;
  left?: string | null;
  right?: string | null;
};

export type MaxDepthInput = {
  nodes: TreeNodeViz[];
  rootId: string | null;
};

export type CallFrame = {
  id: string;
  label: string;
  depth: number;
  returnValue: number | null;
};

export type MaxDepthState = {
  nodes: TreeNodeViz[];
  edges: [string, string][];
  callStack: CallFrame[];
  current: string | null;
  visiting: string | null;
  returning: string | null;
  returnValue: number | null;
  maxDepth: number;
  rays: string[];
  done: boolean;
};

function buildEdges(nodes: TreeNodeViz[]): [string, string][] {
  const edges: [string, string][] = [];
  for (const node of nodes) {
    if (node.left) edges.push([node.id, node.left]);
    if (node.right) edges.push([node.id, node.right]);
  }
  return edges;
}

export function generateSteps(input: MaxDepthInput): VizStep<MaxDepthState>[] {
  const { nodes, rootId } = input;
  const edges = buildEdges(nodes);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const steps: VizStep<MaxDepthState>[] = [];
  const callStack: CallFrame[] = [];
  const uid = createStepIdFactory();
  let maxDepth = 0;

  const base = (partial: Partial<MaxDepthState>): MaxDepthState => ({
    nodes,
    edges,
    callStack: callStack.map((f) => ({ ...f })),
    current: null,
    visiting: null,
    returning: null,
    returnValue: null,
    maxDepth,
    rays: [],
    done: false,
    ...partial,
  });

  const w = (partial: {
    frame?: string;
    depth?: string;
    ret?: string;
    max?: string;
    result?: string;
  }): WatchVar[] => [
    {
      name: "callStack",
      value: callStack.length
        ? `[ ${callStack.map((f) => f.label).join(", ")} ]`
        : "[]",
      tone: "neutral",
    },
    {
      name: "depth",
      value: partial.depth ?? (callStack.length ? String(callStack.length) : "0"),
      tone: "accent",
    },
    {
      name: "return",
      value: partial.ret ?? "—",
      tone: partial.ret && partial.ret !== "—" ? "success" : "muted",
    },
    {
      name: "maxDepth",
      value: partial.max ?? String(maxDepth),
      tone: maxDepth > 0 ? "success" : "muted",
    },
    ...(partial.result ? [{ name: "answer", value: partial.result, tone: "success" as const }] : []),
  ];

  if (rootId === null || !byId.get(rootId)) {
    steps.push({
      id: uid("empty"),
      op: "BASE",
      caption: "Root is null. Depth = 0.",
      highlightLines: { java: [3], python: [3, 4], cpp: [4] },
      watches: w({ result: "0" }),
      state: base({ done: true }),
    });
    return steps;
  }

  const rays: string[] = [];
  let callSeq = 0;

  function dfs(id: string | null, depth: number): number {
    const node = id ? byId.get(id) : undefined;
    const label = node ? `maxDepth(${node.val})` : `maxDepth(null)`;
    // Unique per call — sibling nulls share depth/stack length and must not collide.
    const frameId = id ?? `null-${depth}-${++callSeq}`;
    const frame: CallFrame = { id: frameId, label, depth, returnValue: null };
    callStack.push(frame);

    steps.push({
      id: uid(`enter-${frameId}`),
      op: "VISIT",
      caption: node
        ? `Enter maxDepth(${node.val}). Not null — recurse into children.`
        : `Enter maxDepth(null). Base case → return 0.`,
      highlightLines: node ? undefined : { java: [3], python: [3, 4], cpp: [4] },
      watches: w({ depth: String(callStack.length) }),
      state: base({ current: id, visiting: id }),
    });

    if (!node) {
      frame.returnValue = 0;
      callStack.pop();
      steps.push({
        id: uid(`base-${frameId}`),
        op: "BASE",
        caption: `null → return 0.`,
        highlightLines: { java: [3], python: [3, 4], cpp: [4] },
        watches: w({ ret: "0", depth: String(callStack.length + 1) }),
        state: base({ returning: null, returnValue: 0 }),
      });
      return 0;
    }

    steps.push({
      id: uid(`left-${id}`),
      op: "READ",
      caption: `Recurse left into ${node.left ? byId.get(node.left)?.val : "null"}.`,
      highlightLines: { java: [4], python: [5], cpp: [5] },
      watches: w({ depth: String(callStack.length) }),
      state: base({ current: id, visiting: node.left ?? null }),
    });
    const leftDepth = dfs(node.left ?? null, depth + 1);
    frame.returnValue = leftDepth;

    steps.push({
      id: uid(`right-${id}`),
      op: "READ",
      caption: `Recurse right into ${node.right ? byId.get(node.right)?.val : "null"}. Left returned ${leftDepth}.`,
      highlightLines: { java: [5], python: [5], cpp: [5] },
      watches: w({ depth: String(callStack.length), ret: `left=${leftDepth}` }),
      state: base({ current: id, visiting: node.right ?? null }),
    });
    const rightDepth = dfs(node.right ?? null, depth + 1);

    const ret = Math.max(leftDepth, rightDepth) + 1;
    frame.returnValue = ret;
    if (ret > maxDepth) maxDepth = ret;
    if (!rays.includes(id as string)) rays.push(id as string);

    steps.push({
      id: uid(`ret-${id}`),
      op: "RETURN",
      caption: `max(${leftDepth}, ${rightDepth}) + 1 = ${ret}. Return ${ret} up the stack.`,
      highlightLines: { java: [6], python: [5], cpp: [5] },
      watches: w({ ret: String(ret), depth: String(callStack.length), max: String(maxDepth) }),
      state: base({ returning: id, returnValue: ret, rays: [...rays] }),
    });

    callStack.pop();
    return ret;
  }

  const answer = dfs(rootId, 1);

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Top-level call returns ${answer}. Maximum depth = ${answer}.`,
    highlightLines: { java: [6], python: [5], cpp: [5] },
    watches: w({ result: String(answer), max: String(maxDepth) }),
    state: base({ done: true, rays: [...rays], maxDepth }),
  });

  return steps;
}

const DEFAULT_NODES: TreeNodeViz[] = [
  { id: "3", val: 3, x: 200, y: 40, left: "9", right: "20" },
  { id: "9", val: 9, x: 110, y: 130 },
  { id: "20", val: 20, x: 290, y: 130, left: "15", right: "7" },
  { id: "15", val: 15, x: 230, y: 220 },
  { id: "7", val: 7, x: 350, y: 220 },
];

export const maximumDepthOfBinaryTree: ProblemDefinition<MaxDepthInput, MaxDepthState> = {
  slug: "maximum-depth-of-binary-tree",
  title: "Maximum Depth of Binary Tree",
  difficulty: "Easy",
  topics: ["Tree", "DFS", "Recursion"],
  leetcodeId: 104,
  exampleInput: "root = [3, 9, 20, null, null, 15, 7]",
  statement:
    "Given the root of a binary tree, return its maximum depth — the number of nodes along the longest path from the root down to the farthest leaf.",
  intuition:
    "The depth of a node is 1 plus the deeper of its two subtrees. A null child has depth 0. Recurse left and right, take the max, add 1. The call stack mirrors the descent.",
  complexity: {
    time: "O(n) — every node visited once",
    space: "O(h) — recursion stack, h = height",
  },
  codeExplanation:
    "Base case: if root is null return 0. Otherwise return max(maxDepth(root.left), maxDepth(root.right)) + 1.",
  defaultInput: { nodes: DEFAULT_NODES, rootId: "3" },
  generateSteps,
  vizSteps: generateSteps({ nodes: DEFAULT_NODES, rootId: "3" }),
  inputSchema: {
    fields: [
      { key: "nodes", label: "tree nodes (JSON with x/y/left/right)", type: "string" },
      { key: "rootId", label: "root id", type: "string" },
    ],
  },
  solutions: {
    java: `class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        int left = maxDepth(root.left);
        int right = maxDepth(root.right);
        return Math.max(left, right) + 1;
    }
}`,
    python: `class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0
        return max(self.maxDepth(root.left), self.maxDepth(root.right)) + 1`,
    cpp: `class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (!root) return 0;
        return max(maxDepth(root->left), maxDepth(root->right)) + 1;
    }
};`,
  },
};
