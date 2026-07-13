import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type TreeNodeViz = {
  id: string;
  val: number;
  x: number;
  y: number;
  left?: string;
  right?: string;
};

export type LevelOrderInput = {
  nodes: TreeNodeViz[];
  rootId: string;
};

export type LevelOrderState = {
  nodes: TreeNodeViz[];
  edges: [string, string][];
  queue: string[];
  current: string | null;
  level: number;
  result: number[][];
  visitingLevel: string[];
  pulseIds: string[];
};

export function buildEdges(nodes: TreeNodeViz[]): [string, string][] {
  const edges: [string, string][] = [];
  for (const node of nodes) {
    if (node.left) edges.push([node.id, node.left]);
    if (node.right) edges.push([node.id, node.right]);
  }
  return edges;
}

export function generateSteps(input: LevelOrderInput): VizStep<LevelOrderState>[] {
  const { nodes, rootId } = input;
  const edges = buildEdges(nodes);
  const steps: VizStep<LevelOrderState>[] = [];
  const queue: string[] = [];
  const result: number[][] = [];
  const uid = createStepIdFactory();
  let level = 0;

  const base = (partial: Partial<LevelOrderState>): LevelOrderState => ({
    nodes,
    edges,
    queue: [...queue],
    current: null,
    level,
    result: result.map(r => [...r]),
    visitingLevel: [],
    pulseIds: [],
    ...partial,
  });

  const w = (partial: { level?: string; queue?: string; current?: string; result?: string }): WatchVar[] => [
    { name: "level", value: partial.level ?? String(level), tone: partial.level ? "accent" : "accent" },
    { name: "queue", value: partial.queue ?? (queue.length ? `[ ${queue.map(id => nodes.find(n => n.id === id)?.val).join(", ")} ]` : "[]"), tone: "neutral" },
    { name: "node", value: partial.current ?? "—", tone: partial.current ? "accent" : "muted" },
    { name: "result", value: partial.result ?? (result.map(r => `[${r.join(", ")}]`).join(", ") || "[]"), tone: "success" },
  ];

  if (!nodes.find(n => n.id === rootId)) {
    steps.push({
      id: uid("empty"),
      op: "RETURN",
      caption: "Root is null. Return [].",
      highlightLines: { java: [3], python: [3], cpp: [4] },
      watches: w({ result: "[]" }),
      state: base({}),
    });
    return steps;
  }

  queue.push(rootId);
  steps.push({
    id: uid("seed"),
    op: "ENQUEUE",
    caption: `Seed the queue with root ${nodes.find(n => n.id === rootId)!.val}.`,
    highlightLines: { java: [4, 5], python: [4], cpp: [5, 6] },
    watches: w({ queue: `[ ${nodes.find(n => n.id === rootId)!.val} ]`, result: "[]" }),
    state: base({ pulseIds: [rootId] }),
  });

  while (queue.length > 0) {
    const size = queue.length;
    const levelList: number[] = [];
    const visiting: string[] = [];

    steps.push({
      id: uid(`level${level}-size`),
      op: "LEVEL",
      caption: `Level ${level} size = ${size}. Prepare an empty level list.`,
      highlightLines: { java: [7, 8], python: [5, 6], cpp: [8, 9] },
      watches: w({ level: String(level) }),
      state: base({}),
    });

    for (let i = 0; i < size; i++) {
      const nodeId = queue.shift()!;
      const node = nodes.find(n => n.id === nodeId)!;
      levelList.push(node.val);
      visiting.push(nodeId);

      steps.push({
        id: uid(`level${level}-visit-${nodeId}`),
        op: "VISIT",
        caption: `Dequeue ${node.val} and record its value.`,
        highlightLines: { java: [10, 11], python: [8, 9], cpp: [11, 12] },
        watches: w({ current: String(node.val), level: String(level) }),
        state: base({ current: nodeId, visitingLevel: [...visiting] }),
      });

      const children: string[] = [];
      if (node.left) {
        queue.push(node.left);
        children.push(node.left);
      }
      if (node.right) {
        queue.push(node.right);
        children.push(node.right);
      }

      if (children.length) {
        steps.push({
          id: uid(`level${level}-enqueue-${nodeId}`),
          op: "ENQUEUE",
          caption: `Enqueue children ${children.map(id => nodes.find(n => n.id === id)!.val).join(", ")}.`,
          highlightLines: { java: [12, 13], python: [10, 11], cpp: [13, 14] },
          watches: w({ current: String(node.val), level: String(level) }),
          state: base({ current: nodeId, visitingLevel: [...visiting], pulseIds: children }),
        });
      }
    }

    result.push([...levelList]);
    level++;

    steps.push({
      id: uid(`level${level - 1}-done`),
      op: levelList.length ? "LEVEL" : "RETURN",
      caption: `Level ${level - 1} complete → ${result.map(r => `[${r.join(", ")}]`).join(", ")}.`,
      highlightLines: { java: [15], python: [13], cpp: [16] },
      watches: w({ level: String(level - 1), result: result.map(r => `[${r.join(", ")}]`).join(", ") }),
      state: base({ level: level - 1, visitingLevel: [...visiting] }),
    });
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `Queue empty. Return ${result.map(r => `[${r.join(", ")}]`).join(", ")}.`,
    highlightLines: { java: [17], python: [14], cpp: [18] },
    watches: w({ result: result.map(r => `[${r.join(", ")}]`).join(", ") }),
    state: base({ level: level - 1 }),
  });

  return steps;
}

const DEFAULT_NODES: TreeNodeViz[] = [
  { id: "3", val: 3, x: 200, y: 40, left: "9", right: "20" },
  { id: "9", val: 9, x: 100, y: 120 },
  { id: "20", val: 20, x: 300, y: 120, left: "15", right: "7" },
  { id: "15", val: 15, x: 250, y: 200 },
  { id: "7", val: 7, x: 350, y: 200 },
];

export const binaryTreeLevelOrder: ProblemDefinition<LevelOrderInput, LevelOrderState> = {
  slug: "binary-tree-level-order",
  title: "Binary Tree Level Order Traversal",
  difficulty: "Medium",
  topics: ["Tree", "BFS"],
  leetcodeId: 102,
  exampleInput: "root = [3, 9, 20, null, null, 15, 7]",
  statement:
    "Given the root of a binary tree, return the level order traversal of its nodes' values (i.e., from left to right, level by level).",
  intuition:
    "Breadth-first search naturally visits nodes level by level. Use a queue: for each level, process exactly the nodes currently in the queue, enqueue their children for the next level, and append the level’s values to the result.",
  complexity: {
    time: "O(n) — each node enqueued and dequeued once",
    space: "O(n) — queue holds up to one full level",
  },
  codeExplanation:
    "If root is null, return []. Seed the queue with root. While the queue is not empty, record size = queue.size(), then pop that many nodes into a level list and push their children. Append the level list to the answer.",
  defaultInput: { nodes: DEFAULT_NODES, rootId: "3" },
  generateSteps,
  vizSteps: generateSteps({ nodes: DEFAULT_NODES, rootId: "3" }),
  inputSchema: {
    fields: [
      { key: "nodes", label: "tree nodes (JSON array with x/y/left/right)", type: "string" },
      { key: "rootId", label: "root id", type: "string" },
    ],
  },
  solutions: {
    java: `class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> result = new ArrayList<>();
        if (root == null) return result;
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        while (!queue.isEmpty()) {
            int size = queue.size();
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.offer(node.left);
                if (node.right != null) queue.offer(node.right);
            }
            result.add(level);
        }
        return result;
    }
}`,
    python: `class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> list[list[int]]:
        if not root:
            return []
        result, queue = [], deque([root])
        while queue:
            level = []
            for _ in range(len(queue)):
                node = queue.popleft()
                level.append(node.val)
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
            result.append(level)
        return result`,
    cpp: `class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> result;
        if (!root) return result;
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            int size = q.size();
            vector<int> level;
            for (int i = 0; i < size; i++) {
                TreeNode* node = q.front(); q.pop();
                level.push_back(node->val);
                if (node->left) q.push(node->left);
                if (node->right) q.push(node->right);
            }
            result.push_back(level);
        }
        return result;
    }
};`,
  },
};
