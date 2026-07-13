import type {
  CatalogProblem,
  DSTopic,
  InputSchema,
  Language,
  ProblemDefinition,
  VizStep,
  WatchVar,
} from "@/lib/types";
import { primaryTopic } from "@/lib/catalogTags";
import { createStepIdFactory } from "@/lib/uniqueStepId";
import { defaultApproachId, topicApproachSpecs } from "./approachesByTopic";

export type GenericTopicState = {
  topic: DSTopic;
  title: string;
  phase: "init" | "scan" | "process" | "done";
  /** Array / string track */
  values: (number | string)[];
  current: number[];
  visited: number[];
  found: number[];
  window: [number, number] | null;
  pointers: { id: string; label: string; index: number }[];
  /** Hash map */
  buckets: { key: string; value?: string | number }[][];
  probeKey: string | null;
  putKey: string | null;
  hitKey: string | null;
  /** Stack / queue */
  stack: { id: string; value: number | string }[];
  queue: { id: string; value: number | string }[];
  /** Linked list */
  listNodes: { id: string; value: number | string }[];
  listActive: string[];
  listPointers: { id: string; label: string; nodeId: string | null }[];
  /** Tree / heap */
  treeNodes: { id: string; value: number | string; x: number; y: number }[];
  treeEdges: [string, string][];
  treeCurrent: string | null;
  treeVisited: string[];
  /** Graph */
  graphNodes: { id: string; x: number; y: number; label?: string; group?: number }[];
  graphEdges: { from: string; to: string }[];
  graphCurrent: string | null;
  graphVisited: string[];
  graphFrontier: string[];
  /** DP */
  dpValues: (number | string | null)[][];
  dpCurrent: [number, number] | null;
  dpAnswer: [number, number] | null;
  /** Intervals */
  intervals: { id: string; start: number; end: number; lane?: number; state?: "idle" | "active" | "merged" | "overlap" | "result" }[];
  /** Grid */
  gridCells: ("idle" | "active" | "visited" | "blocked" | "path" | "water" | "land")[][];
  gridCurrent: [number, number] | null;
  /** Call stack */
  callFrames: { id: string; label: string; detail?: string; returned?: boolean }[];
  callActive: string | null;
  note: string;
};

export type GenericInput = {
  demo: string;
};

const emptyState = (topic: DSTopic, title: string): GenericTopicState => ({
  topic,
  title,
  phase: "init",
  values: [],
  current: [],
  visited: [],
  found: [],
  window: null,
  pointers: [],
  buckets: [],
  probeKey: null,
  putKey: null,
  hitKey: null,
  stack: [],
  queue: [],
  listNodes: [],
  listActive: [],
  listPointers: [],
  treeNodes: [],
  treeEdges: [],
  treeCurrent: null,
  treeVisited: [],
  graphNodes: [],
  graphEdges: [],
  graphCurrent: null,
  graphVisited: [],
  graphFrontier: [],
  dpValues: [],
  dpCurrent: null,
  dpAnswer: null,
  intervals: [],
  gridCells: [],
  gridCurrent: null,
  callFrames: [],
  callActive: null,
  note: "",
});

function watches(partial: Record<string, string>): WatchVar[] {
  return Object.entries(partial).map(([name, value]) => ({
    name,
    value,
    tone: value === "—" ? ("muted" as const) : ("neutral" as const),
  }));
}

function demoForTopic(topic: DSTopic): { values: number[]; label: string } {
  switch (topic) {
    case "String":
      return { values: [1, 2, 3, 4, 5], label: "chars" };
    case "Two Pointers":
    case "Sliding Window":
    case "Sorting":
    case "Array":
    case "Greedy":
    case "Bit Manipulation":
    case "Math":
      return { values: [2, 7, 1, 9, 4, 6], label: "nums" };
    default:
      return { values: [3, 1, 4, 1, 5, 9], label: "nums" };
  }
}

export function patternSolutions(topic: DSTopic, title: string): Record<Language, string> {
  const name = title.replace(/[^a-zA-Z0-9]/g, "").slice(0, 40) || "solve";
  const comment = `// Pattern sketch for ${topic} problems — adapt to the statement.`;
  switch (topic) {
    case "Hash Map":
      return {
        java: `${comment}
class Solution {
  public int ${name}(int[] nums) {
    Map<Integer, Integer> map = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
      // look up / update map
      map.put(nums[i], i);
    }
    return -1;
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
class Solution:
    def ${name}(self, nums: list[int]) -> int:
        mp = {}
        for i, x in enumerate(nums):
            # look up / update map
            mp[x] = i
        return -1`,
        cpp: `${comment}
class Solution {
public:
  int ${name}(vector<int>& nums) {
    unordered_map<int,int> mp;
    for (int i = 0; i < (int)nums.size(); i++) {
      mp[nums[i]] = i;
    }
    return -1;
  }
};`,
      };
    case "Stack":
      return {
        java: `${comment}
class Solution {
  public boolean ${name}(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
      if (/* open */) st.push(c);
      else if (st.isEmpty() || /* mismatch */) return false;
      else st.pop();
    }
    return st.isEmpty();
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
class Solution:
    def ${name}(self, s: str) -> bool:
        st = []
        for c in s:
            if True:  # open
                st.append(c)
            elif not st:
                return False
            else:
                st.pop()
        return not st`,
        cpp: `${comment}
class Solution {
public:
  bool ${name}(string s) {
    stack<char> st;
    for (char c : s) {
      if (true) st.push(c);
      else if (st.empty()) return false;
      else st.pop();
    }
    return st.empty();
  }
};`,
      };
    case "Linked List":
      return {
        java: `${comment}
class Solution {
  public ListNode ${name}(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
      ListNode next = curr.next;
      curr.next = prev;
      prev = curr;
      curr = next;
    }
    return prev;
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
class Solution:
    def ${name}(self, head):
        prev, curr = None, head
        while curr:
            nxt = curr.next
            curr.next = prev
            prev, curr = curr, nxt
        return prev`,
        cpp: `${comment}
class Solution {
public:
  ListNode* ${name}(ListNode* head) {
    ListNode *prev = nullptr, *curr = head;
    while (curr) {
      ListNode* next = curr->next;
      curr->next = prev;
      prev = curr;
      curr = next;
    }
    return prev;
  }
};`,
      };
    case "Tree":
    case "BST":
    case "DFS":
    case "Recursion":
      return {
        java: `${comment}
class Solution {
  public int ${name}(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(${name}(root.left), ${name}(root.right));
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
class Solution:
    def ${name}(self, root) -> int:
        if not root:
            return 0
        return 1 + max(self.${name}(root.left), self.${name}(root.right))`,
        cpp: `${comment}
class Solution {
public:
  int ${name}(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(${name}(root->left), ${name}(root->right));
  }
};`,
      };
    case "BFS":
    case "Queue":
      return {
        java: `${comment}
class Solution {
  public void ${name}(TreeNode root) {
    if (root == null) return;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
      TreeNode node = q.poll();
      if (node.left != null) q.offer(node.left);
      if (node.right != null) q.offer(node.right);
    }
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
from collections import deque
class Solution:
    def ${name}(self, root) -> None:
        if not root:
            return
        q = deque([root])
        while q:
            node = q.popleft()
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)`,
        cpp: `${comment}
class Solution {
public:
  void ${name}(TreeNode* root) {
    if (!root) return;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
      TreeNode* node = q.front(); q.pop();
      if (node->left) q.push(node->left);
      if (node->right) q.push(node->right);
    }
  }
};`,
      };
    case "DP":
      return {
        java: `${comment}
class Solution {
  public int ${name}(int n) {
    int[] dp = new int[n + 1];
    dp[0] = 1;
    for (int i = 1; i <= n; i++) {
      // dp[i] = f(dp[i-1], …)
      dp[i] = dp[i - 1];
    }
    return dp[n];
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
class Solution:
    def ${name}(self, n: int) -> int:
        dp = [0] * (n + 1)
        dp[0] = 1
        for i in range(1, n + 1):
            dp[i] = dp[i - 1]
        return dp[n]`,
        cpp: `${comment}
class Solution {
public:
  int ${name}(int n) {
    vector<int> dp(n + 1);
    dp[0] = 1;
    for (int i = 1; i <= n; i++) dp[i] = dp[i - 1];
    return dp[n];
  }
};`,
      };
    case "Graph":
    case "Union-Find":
      return {
        java: `${comment}
class Solution {
  public int ${name}(int n, int[][] edges) {
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    // union edges, count components / detect cycles
    return n;
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
class Solution:
    def ${name}(self, n: int, edges: list[list[int]]) -> int:
        parent = list(range(n))
        # union edges, count components / detect cycles
        return n`,
        cpp: `${comment}
class Solution {
public:
  int ${name}(int n, vector<vector<int>>& edges) {
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    return n;
  }
};`,
      };
    case "Heap":
      return {
        java: `${comment}
class Solution {
  public int ${name}(int[] nums, int k) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int x : nums) {
      pq.offer(x);
      if (pq.size() > k) pq.poll();
    }
    return pq.peek();
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
import heapq
class Solution:
    def ${name}(self, nums: list[int], k: int) -> int:
        heap = []
        for x in nums:
            heapq.heappush(heap, x)
            if len(heap) > k:
                heapq.heappop(heap)
        return heap[0]`,
        cpp: `${comment}
class Solution {
public:
  int ${name}(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : nums) {
      pq.push(x);
      if ((int)pq.size() > k) pq.pop();
    }
    return pq.top();
  }
};`,
      };
    case "Intervals":
      return {
        java: `${comment}
class Solution {
  public int[][] ${name}(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
    List<int[]> out = new ArrayList<>();
    for (int[] iv : intervals) {
      if (out.isEmpty() || out.get(out.size()-1)[1] < iv[0]) out.add(iv);
      else out.get(out.size()-1)[1] = Math.max(out.get(out.size()-1)[1], iv[1]);
    }
    return out.toArray(new int[0][]);
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
class Solution:
    def ${name}(self, intervals: list[list[int]]) -> list[list[int]]:
        intervals.sort()
        out = []
        for s, e in intervals:
            if not out or out[-1][1] < s:
                out.append([s, e])
            else:
                out[-1][1] = max(out[-1][1], e)
        return out`,
        cpp: `${comment}
class Solution {
public:
  vector<vector<int>> ${name}(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> out;
    for (auto& iv : intervals) {
      if (out.empty() || out.back()[1] < iv[0]) out.push_back(iv);
      else out.back()[1] = max(out.back()[1], iv[1]);
    }
    return out;
  }
};`,
      };
    case "Sliding Window":
    case "Two Pointers":
      return {
        java: `${comment}
class Solution {
  public int ${name}(int[] nums) {
    int left = 0, best = 0;
    for (int right = 0; right < nums.length; right++) {
      // expand window with right
      while (/* invalid */) left++;
      best = Math.max(best, right - left + 1);
    }
    return best;
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
class Solution:
    def ${name}(self, nums: list[int]) -> int:
        left = best = 0
        for right in range(len(nums)):
            while False:  # shrink while invalid
                left += 1
            best = max(best, right - left + 1)
        return best`,
        cpp: `${comment}
class Solution {
public:
  int ${name}(vector<int>& nums) {
    int left = 0, best = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
      while (false) left++;
      best = max(best, right - left + 1);
    }
    return best;
  }
};`,
      };
    default:
      return {
        java: `${comment}
class Solution {
  public int ${name}(int[] nums) {
    for (int i = 0; i < nums.length; i++) {
      // process nums[i]
    }
    return 0;
  }
}`,
        python: `# Pattern sketch for ${topic} problems — adapt to the statement.
class Solution:
    def ${name}(self, nums: list[int]) -> int:
        for i, x in enumerate(nums):
            pass  # process x
        return 0`,
        cpp: `${comment}
class Solution {
public:
  int ${name}(vector<int>& nums) {
    for (int i = 0; i < (int)nums.size(); i++) {
      // process nums[i]
    }
    return 0;
  }
};`,
      };
  }
}

export function intuitionFor(topic: DSTopic): string {
  const map: Partial<Record<DSTopic, string>> = {
    Array: "Scan indices with care — most array patterns reduce to a single pass with auxiliary state.",
    "Hash Map": "Trade space for time: store what you've seen so you can answer lookups in O(1).",
    Stack: "Use LIFO order to match nests, undo work, or keep a monotonic candidate frontier.",
    Queue: "Process in arrival order — the classic engine behind BFS layers.",
    Tree: "Recurse on left/right (or iterate with a stack/queue) and combine child results.",
    BST: "Ordered keys let you prune half the tree at each comparison.",
    Heap: "Keep only the frontier you care about (top-k, running median) in a priority queue.",
    Graph: "Model entities as nodes/edges, then traverse or union components.",
    DP: "Define subproblems, recurrence, and base cases; fill bottom-up or memoize.",
    "Two Pointers": "Move two indices in coordinated fashion over a sorted or paired sequence.",
    "Sliding Window": "Grow and shrink a contiguous range while maintaining an invariant.",
    Intervals: "Sort by start/end, then merge or sweep for overlaps.",
    Sorting: "Ordering often unlocks two-pointers, greedy, or binary search follow-ups.",
    Greedy: "Prove a local choice never hurts the global optimum, then commit.",
    Recursion: "Break the problem into smaller instances of itself; watch the base case.",
    Backtracking: "Try a choice, recurse, then undo — explore the decision tree.",
    String: "Treat characters as an array; windows, stacks, and maps are common tools.",
    "Linked List": "Rewire pointers carefully — often with prev/curr/next or fast/slow.",
    Trie: "Prefix trees share path nodes for dictionary and autocomplete queries.",
    "Union-Find": "Merge sets lazily with path compression for connectivity queries.",
    "Bit Manipulation": "Use masks and shifts for sets, parity, and packed state.",
    Math: "Number theory, formulas, or modular arithmetic often replace brute force.",
    BFS: "Explore level by level with a queue — shortest unweighted paths live here.",
    DFS: "Dive deep first — natural for paths, components, and recursive structure.",
  };
  return map[topic] ?? "Identify the core data structure, then walk a small demo input step by step.";
}

export function complexityFor(topic: DSTopic): { time: string; space: string } {
  const map: Partial<Record<DSTopic, { time: string; space: string }>> = {
    Array: { time: "Often O(n)", space: "O(1)–O(n) auxiliary" },
    "Hash Map": { time: "O(n) average", space: "O(n)" },
    Stack: { time: "O(n)", space: "O(n)" },
    Queue: { time: "O(n)", space: "O(n)" },
    Tree: { time: "O(n) nodes", space: "O(h) recursion / queue" },
    BST: { time: "O(h)–O(n)", space: "O(h)" },
    Heap: { time: "O(n log k) typical", space: "O(k)" },
    Graph: { time: "O(V + E)", space: "O(V + E)" },
    DP: { time: "O(n) or O(n·m) states", space: "O(states)" },
    "Two Pointers": { time: "O(n)", space: "O(1)" },
    "Sliding Window": { time: "O(n)", space: "O(k) for the window map" },
    Intervals: { time: "O(n log n) sort + O(n)", space: "O(n)" },
  };
  return map[topic] ?? { time: "Depends on the approach — often O(n) or O(n log n)", space: "Depends on auxiliary structures" };
}

function seedDemo(topic: DSTopic, title: string): GenericTopicState {
  const s = emptyState(topic, title);
  const { values } = demoForTopic(topic);

  switch (topic) {
    case "Hash Map": {
      s.values = values;
      s.buckets = Array.from({ length: 4 }, () => [] as { key: string; value?: string | number }[]);
      break;
    }
    case "Stack": {
      s.values = ["(", "[", "]", ")"];
      break;
    }
    case "Queue":
    case "BFS": {
      s.graphNodes = [
        { id: "0", x: 80, y: 120, label: "A" },
        { id: "1", x: 200, y: 60, label: "B" },
        { id: "2", x: 200, y: 180, label: "C" },
        { id: "3", x: 320, y: 120, label: "D" },
      ];
      s.graphEdges = [
        { from: "0", to: "1" },
        { from: "0", to: "2" },
        { from: "1", to: "3" },
        { from: "2", to: "3" },
      ];
      s.queue = [];
      break;
    }
    case "Linked List": {
      s.listNodes = values.slice(0, 5).map((v, i) => ({ id: `n${i}`, value: v }));
      break;
    }
    case "Tree":
    case "BST":
    case "Heap":
    case "DFS":
    case "Recursion":
    case "Backtracking":
    case "Trie": {
      s.treeNodes = [
        { id: "1", value: 4, x: 200, y: 40 },
        { id: "2", value: 2, x: 110, y: 120 },
        { id: "3", value: 6, x: 290, y: 120 },
        { id: "4", value: 1, x: 60, y: 200 },
        { id: "5", value: 3, x: 160, y: 200 },
        { id: "6", value: 5, x: 240, y: 200 },
        { id: "7", value: 7, x: 340, y: 200 },
      ];
      s.treeEdges = [
        ["1", "2"],
        ["1", "3"],
        ["2", "4"],
        ["2", "5"],
        ["3", "6"],
        ["3", "7"],
      ];
      if (topic === "Recursion" || topic === "DFS" || topic === "Backtracking") {
        s.callFrames = [];
      }
      break;
    }
    case "Graph":
    case "Union-Find": {
      s.graphNodes = [
        { id: "0", x: 70, y: 100, label: "0", group: 0 },
        { id: "1", x: 180, y: 50, label: "1", group: 0 },
        { id: "2", x: 180, y: 160, label: "2", group: 1 },
        { id: "3", x: 300, y: 100, label: "3", group: 1 },
        { id: "4", x: 360, y: 180, label: "4", group: 2 },
      ];
      s.graphEdges = [
        { from: "0", to: "1" },
        { from: "0", to: "2" },
        { from: "2", to: "3" },
      ];
      break;
    }
    case "DP": {
      s.dpValues = [[null, null, null, null, null, null]];
      s.values = [0, 1, 2, 3, 4, 5];
      break;
    }
    case "Intervals": {
      s.intervals = [
        { id: "a", start: 1, end: 3, lane: 0, state: "idle" },
        { id: "b", start: 2, end: 6, lane: 1, state: "idle" },
        { id: "c", start: 8, end: 10, lane: 0, state: "idle" },
        { id: "d", start: 15, end: 18, lane: 0, state: "idle" },
      ];
      break;
    }
    case "String": {
      s.values = ["a", "b", "c", "a", "b", "c", "b", "b"];
      break;
    }
    default: {
      // Grid-ish topics fall through to array; Matrix-like use grid when Array + Graph-y
      if (topic === "Array" && title.toLowerCase().includes("matrix")) {
        s.gridCells = [
          ["land", "land", "water"],
          ["land", "water", "water"],
          ["land", "land", "land"],
        ];
      } else {
        s.values = values;
      }
      break;
    }
  }
  return s;
}

export function generateGenericSteps(
  entry: Pick<CatalogProblem, "title" | "topics" | "slug">,
  _input?: GenericInput,
  opts?: { forceTopic?: DSTopic },
): VizStep<GenericTopicState>[] {
  const topic = opts?.forceTopic ?? primaryTopic(entry.topics);
  const uid = createStepIdFactory();
  const steps: VizStep<GenericTopicState>[] = [];
  let state = seedDemo(topic, entry.title);

  const push = (
    partial: Partial<GenericTopicState>,
    caption: string,
    op: string,
    w: Record<string, string>,
  ) => {
    state = { ...state, ...partial };
    steps.push({
      id: uid(op.toLowerCase()),
      op,
      caption,
      watches: watches(w),
      highlightLines: { java: [3, 4], python: [3, 4], cpp: [3, 4] },
      state: { ...state },
    });
  };

  push({ phase: "init", note: "Start" }, `Pattern viz for “${entry.title}” (${topic}). Walk a small demo.`, "INIT", {
    topic,
    phase: "init",
  });

  switch (topic) {
    case "Hash Map": {
      const vals = state.values as number[];
      for (let i = 0; i < Math.min(vals.length, 5); i++) {
        const key = String(vals[i]);
        const b = Math.abs(vals[i]) % 4;
        const buckets = state.buckets.map((c) => [...c]);
        push(
          { phase: "scan", current: [i], probeKey: key },
          `Probe bucket for key ${key} (hash % 4 = ${b}).`,
          "LOOKUP",
          { i: String(i), key, bucket: String(b) },
        );
        // Real hash-map semantics: overwrite if the key already exists in the bucket,
        // instead of appending a duplicate entry (which would collide in React keys).
        const existing = buckets[b].findIndex((e) => e.key === key);
        if (existing >= 0) {
          buckets[b] = buckets[b].map((e, idx) => (idx === existing ? { key, value: i } : e));
        } else {
          buckets[b] = [...buckets[b], { key, value: i }];
        }
        push(
          { buckets, putKey: key, probeKey: null, visited: [...state.visited, i], current: [i] },
          `PUT ${key} → ${i} into bucket ${b}.`,
          "PUT",
          { map: `{…${key}:${i}}` },
        );
        state.buckets = buckets;
        state.visited = [...state.visited, i];
      }
      push({ phase: "done", found: [0], hitKey: String(vals[0]), putKey: null }, "Lookup pattern complete — adapt the map invariant to this problem.", "DONE", {
        result: "pattern",
      });
      break;
    }
    case "Stack": {
      const chars = state.values as string[];
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        if (c === "(" || c === "[") {
          const stack = [...state.stack, { id: `s${i}`, value: c }];
          push({ stack, current: [i], phase: "process" }, `Push '${c}'. Stack depth ${stack.length}.`, "PUSH", {
            top: c,
            depth: String(stack.length),
          });
          state.stack = stack;
        } else {
          const stack = state.stack.slice(0, -1);
          push({ stack, current: [i], phase: "process" }, `Pop to match '${c}'.`, "POP", {
            matched: c,
            depth: String(stack.length),
          });
          state.stack = stack;
        }
        state.visited = [...state.visited, i];
      }
      push({ phase: "done", found: state.stack.length === 0 ? [0] : [] }, "Stack emptied ↔ nesting matched in this demo.", "DONE", {
        empty: String(state.stack.length === 0),
      });
      break;
    }
    case "Linked List": {
      const nodes = state.listNodes;
      for (let i = 0; i < nodes.length; i++) {
        push(
          {
            phase: "scan",
            listActive: [nodes[i].id],
            listPointers: [
              { id: "curr", label: "curr", nodeId: nodes[i].id },
              { id: "prev", label: "prev", nodeId: i > 0 ? nodes[i - 1].id : null },
            ],
          },
          `Visit node ${nodes[i].value}; keep prev/curr pointers.`,
          "WALK",
          { curr: String(nodes[i].value) },
        );
      }
      push({ phase: "done", listActive: nodes.map((n) => n.id) }, "Pointer walk complete — rewire links for the real transform.", "DONE", {
        nodes: String(nodes.length),
      });
      break;
    }
    case "Tree":
    case "BST":
    case "Heap":
    case "Trie": {
      const order = ["1", "2", "4", "5", "3", "6", "7"];
      const visited: string[] = [];
      for (const id of order) {
        visited.push(id);
        push(
          { phase: "scan", treeCurrent: id, treeVisited: [...visited] },
          `Visit node ${state.treeNodes.find((n) => n.id === id)?.value ?? id}.`,
          "VISIT",
          { node: id, visited: String(visited.length) },
        );
      }
      push({ phase: "done", treeCurrent: null }, "Traversal demo finished — plug in this problem's combine/prune logic.", "DONE", {
        nodes: String(visited.length),
      });
      break;
    }
    case "DFS":
    case "Recursion":
    case "Backtracking": {
      const frames = [
        { id: "f0", label: "f(root)", detail: "descend" },
        { id: "f1", label: "f(left)", detail: "descend" },
        { id: "f2", label: "f(leaf)", detail: "base" },
      ];
      for (let i = 0; i < frames.length; i++) {
        const callFrames = frames.slice(0, i + 1);
        push(
          {
            phase: "process",
            callFrames,
            callActive: frames[i].id,
            treeCurrent: String(i + 1),
            treeVisited: Array.from({ length: i + 1 }, (_, j) => String(j + 1)),
          },
          `Call ${frames[i].label} — depth ${i + 1}.`,
          "CALL",
          { depth: String(i + 1) },
        );
      }
      for (let i = frames.length - 1; i >= 0; i--) {
        const callFrames = frames.slice(0, i).map((f, idx) =>
          idx === i - 1 ? { ...f, returned: true, detail: "return" } : f,
        );
        push(
          { callFrames, callActive: i > 0 ? frames[i - 1].id : null },
          `Return from ${frames[i].label}.`,
          "RETURN",
          { depth: String(i) },
        );
      }
      push({ phase: "done", callFrames: [], callActive: null }, "Recursion unwound — map frames to this problem's state.", "DONE", {
        result: "ok",
      });
      break;
    }
    case "BFS":
    case "Queue": {
      const order = ["0", "1", "2", "3"];
      const visited: string[] = [];
      let queue = [{ id: "q0", value: "A" }];
      push({ queue, graphFrontier: ["0"], phase: "init" }, "Enqueue start. BFS expands layer by layer.", "ENQUEUE", {
        front: "A",
      });
      for (const id of order) {
        visited.push(id);
        queue = queue.slice(1);
        const label = state.graphNodes.find((n) => n.id === id)?.label ?? id;
        push(
          {
            phase: "scan",
            graphCurrent: id,
            graphVisited: [...visited],
            graphFrontier: order.filter((x) => !visited.includes(x)).slice(0, 2),
            queue: [...queue],
          },
          `Dequeue ${label}; visit neighbors.`,
          "DEQUEUE",
          { node: label },
        );
        if (id === "0") queue = [{ id: "q1", value: "B" }, { id: "q2", value: "C" }];
        if (id === "1") queue = [{ id: "q2", value: "C" }, { id: "q3", value: "D" }];
        if (id === "2") queue = [{ id: "q3", value: "D" }];
        if (id === "3") queue = [];
        state.queue = queue;
      }
      push({ phase: "done", graphCurrent: null, queue: [] }, "BFS demo complete.", "DONE", { visited: String(visited.length) });
      break;
    }
    case "Graph":
    case "Union-Find": {
      const comps = [
        ["0", "1"],
        ["2", "3"],
        ["4"],
      ];
      for (let i = 0; i < comps.length; i++) {
        push(
          {
            phase: "process",
            graphVisited: comps.slice(0, i + 1).flat(),
            graphCurrent: comps[i][0],
            graphFrontier: comps[i],
          },
          `Component ${i + 1}: nodes ${comps[i].join(", ")}.`,
          "UNION",
          { components: String(i + 1) },
        );
      }
      push({ phase: "done", graphCurrent: null }, "Connectivity demo — adapt find/union or DFS for the statement.", "DONE", {
        components: "3",
      });
      break;
    }
    case "DP": {
      const row: (number | null)[] = [1, null, null, null, null, null];
      for (let i = 1; i <= 5; i++) {
        row[i] = (row[i - 1] ?? 0) + (i > 1 ? (row[i - 2] ?? 0) : 0);
        push(
          {
            phase: "process",
            dpValues: [[...row]],
            dpCurrent: [0, i],
            current: [i],
          },
          `dp[${i}] = ${row[i]} from prior subproblems.`,
          "WRITE",
          { i: String(i), dp: String(row[i]) },
        );
      }
      push({ phase: "done", dpCurrent: null, dpAnswer: [0, 5] }, "Table filled — replace the recurrence with this problem's.", "DONE", {
        answer: String(row[5]),
      });
      break;
    }
    case "Intervals": {
      for (let i = 0; i < state.intervals.length; i++) {
        const intervals = state.intervals.map((iv, j) => ({
          ...iv,
          state: (j === i ? "active" : j < i ? "merged" : "idle") as typeof iv.state,
        }));
        push({ intervals, phase: "scan" }, `Consider interval [${state.intervals[i].start}, ${state.intervals[i].end}].`, "SCAN", {
          i: String(i),
        });
        state.intervals = intervals;
      }
      push(
        {
          phase: "done",
          intervals: state.intervals.map((iv) => ({ ...iv, state: "result" as const })),
        },
        "Merge/sweep demo done.",
        "DONE",
        { intervals: String(state.intervals.length) },
      );
      break;
    }
    case "Sliding Window":
    case "Two Pointers": {
      const vals = state.values;
      let left = 0;
      for (let right = 0; right < Math.min(vals.length, 6); right++) {
        if (right - left + 1 > 3) left++;
        push(
          {
            phase: "scan",
            current: [right],
            visited: Array.from({ length: right + 1 }, (_, i) => i),
            window: [left, right],
            pointers: [
              { id: "L", label: "L", index: left },
              { id: "R", label: "R", index: right },
            ],
          },
          `Window [${left}, ${right}] — maintain the invariant as R grows.`,
          "WINDOW",
          { L: String(left), R: String(right) },
        );
      }
      push({ phase: "done", found: [left, Math.min(vals.length, 6) - 1] }, "Window pattern complete.", "DONE", {
        best: "demo",
      });
      break;
    }
    default: {
      // Array / String / Sorting / Greedy / Math / Bit / grid
      if (state.gridCells.length) {
        for (let r = 0; r < state.gridCells.length; r++) {
          for (let c = 0; c < state.gridCells[r].length; c++) {
            if (state.gridCells[r][c] === "water") continue;
            const cells = state.gridCells.map((row) => [...row]);
            cells[r][c] = "active";
            push({ gridCells: cells, gridCurrent: [r, c], phase: "scan" }, `Visit cell (${r}, ${c}).`, "VISIT", {
              r: String(r),
              c: String(c),
            });
            cells[r][c] = "visited";
            state.gridCells = cells;
          }
        }
        push({ phase: "done", gridCurrent: null }, "Grid scan demo complete.", "DONE", { result: "ok" });
      } else {
        const vals = state.values;
        for (let i = 0; i < vals.length; i++) {
          push(
            {
              phase: "scan",
              current: [i],
              visited: Array.from({ length: i + 1 }, (_, j) => j),
              pointers: [{ id: "i", label: "i", index: i }],
            },
            `i = ${i}, value = ${vals[i]}.`,
            "ITERATE",
            { i: String(i), value: String(vals[i]) },
          );
        }
        push({ phase: "done", found: [vals.length - 1], current: [] }, "Linear scan demo — specialize for this problem.", "DONE", {
          n: String(vals.length),
        });
      }
    }
  }

  return steps;
}

export function buildGenericProblem(entry: CatalogProblem): ProblemDefinition<GenericInput, GenericTopicState> {
  const topic = primaryTopic(entry.topics);
  const statement =
    entry.statement ??
    `${entry.title} (LeetCode #${entry.leetcodeId}). This catalog entry uses pattern visualizations and skeleton solutions — open LeetCode for the full statement and constraints.`;
  const defaultInput: GenericInput = { demo: "default" };
  const inputSchema: InputSchema<GenericInput> = {
    fields: [{ key: "demo", label: "Demo", type: "string" }],
  };

  const specs = topicApproachSpecs(topic);
  const defId = defaultApproachId(topic);
  const approaches = specs.map((spec) => {
    const gen = (_input: GenericInput) =>
      generateGenericSteps(entry, _input, { forceTopic: spec.topic });
    return {
      id: spec.id,
      label: spec.label,
      summary: spec.summary,
      complexity: spec.complexity,
      solutions: patternSolutions(spec.topic, entry.title),
      codeExplanation: `Skeleton ${spec.label} pattern (${spec.topic}). Adapt to the problem statement.`,
      intuition: `${spec.summary} ${intuitionFor(spec.topic)}`,
      kind: "pattern" as const,
      topic: spec.topic,
      generateSteps: gen,
      vizSteps: gen(defaultInput),
    };
  });

  const defaultApproach = approaches.find((a) => a.id === defId) ?? approaches[0];

  return {
    slug: entry.slug,
    title: entry.title,
    difficulty: entry.difficulty,
    topics: entry.topics.length ? entry.topics : [topic],
    leetcodeId: entry.leetcodeId,
    statement,
    intuition: defaultApproach?.intuition ?? intuitionFor(topic),
    complexity: defaultApproach?.complexity ?? complexityFor(topic),
    codeExplanation:
      defaultApproach?.codeExplanation ??
      `Skeleton ${topic} pattern in three languages. Replace the placeholders with logic that matches the problem statement.`,
    solutions: defaultApproach?.solutions ?? patternSolutions(topic, entry.title),
    exampleInput: `Pattern demo (${topic})`,
    defaultInput,
    generateSteps: defaultApproach?.generateSteps ?? ((input) => generateGenericSteps(entry, input)),
    inputSchema,
    vizSteps: defaultApproach?.vizSteps ?? generateGenericSteps(entry, defaultInput),
    interactive: false,
    approaches,
    defaultApproachId: defaultApproach?.id,
  };
}
