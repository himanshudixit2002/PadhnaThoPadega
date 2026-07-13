import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type KthLargestInput = {
  nums: number[];
  k: number;
};

export type KthLargestState = {
  nums: number[];
  k: number;
  heap: number[];
  currentNum: number | null;
  inserting: number | null;
  evicted: number | null;
  activeIndex: number | null;
  swapPair: [number, number] | null;
  result: number | null;
  done: boolean;
};

export function generateSteps(input: KthLargestInput): VizStep<KthLargestState>[] {
  const { nums, k } = input;
  const steps: VizStep<KthLargestState>[] = [];
  const heap: number[] = [];
  let result: number | null = null;
  const uid = createStepIdFactory();

  const base = (partial: Partial<KthLargestState>): KthLargestState => ({
    nums,
    k,
    heap: [...heap],
    currentNum: null,
    inserting: null,
    evicted: null,
    activeIndex: null,
    swapPair: null,
    result,
    done: false,
    ...partial,
  });

  const w = (partial: {
    i?: string;
    num?: string;
    size?: string;
    root?: string;
    result?: string;
  }): WatchVar[] => [
    { name: "i", value: partial.i ?? "—", tone: partial.i && partial.i !== "—" ? "accent" : "muted" },
    { name: "num", value: partial.num ?? "—", tone: partial.num ? "neutral" : "muted" },
    {
      name: "heap",
      value: `[${heap.join(", ")}]`,
      tone: "neutral",
    },
    {
      name: "size",
      value: partial.size ?? String(heap.length),
      tone: heap.length > k ? "danger" : "neutral",
    },
    {
      name: "root",
      value: partial.root ?? (heap.length ? String(heap[0]) : "—"),
      tone: heap.length ? "accent" : "muted",
    },
    ...(partial.result ? [{ name: "return", value: partial.result, tone: "success" as const }] : []),
  ];

  const siftUp = (startVal: number) => {
    let i = heap.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      steps.push({
        id: uid(`siftup-cmp-${i}-${parent}`),
        op: "COMPARE",
        caption: `Sift-up: compare heap[${i}]=${heap[i]} with parent heap[${parent}]=${heap[parent]}.`,
        highlightLines: { java: [5], python: [6], cpp: [6] },
        watches: w({}),
        state: base({ inserting: startVal, activeIndex: i, swapPair: [i, parent] }),
      });
      if (heap[i] < heap[parent]) {
        [heap[i], heap[parent]] = [heap[parent], heap[i]];
        steps.push({
          id: uid(`siftup-swap-${i}-${parent}`),
          op: "WRITE",
          caption: `${heap[parent]} < ${heap[i]} → swap up.`,
          highlightLines: { java: [5], python: [6], cpp: [6] },
          watches: w({}),
          state: base({ inserting: startVal, activeIndex: parent, swapPair: [i, parent] }),
        });
        i = parent;
      } else {
        steps.push({
          id: uid(`siftup-stop-${i}`),
          op: "COMPARE",
          caption: `heap[${i}] ≥ parent — sift-up done.`,
          highlightLines: { java: [5], python: [6], cpp: [6] },
          watches: w({}),
          state: base({ inserting: startVal, activeIndex: i }),
        });
        break;
      }
    }
  };

  const siftDown = () => {
    let i = 0;
    while (true) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let smallest = i;
      if (left < heap.length && heap[left] < heap[smallest]) smallest = left;
      if (right < heap.length && heap[right] < heap[smallest]) smallest = right;
      if (smallest === i) {
        steps.push({
          id: uid(`siftdown-stop-${i}`),
          op: "COMPARE",
          caption: `heap[${i}] is the smallest among it and its children — sift-down done.`,
          highlightLines: { java: [7], python: [8], cpp: [8] },
          watches: w({}),
          state: base({ activeIndex: i }),
        });
        break;
      }
      steps.push({
        id: uid(`siftdown-cmp-${i}-${smallest}`),
        op: "COMPARE",
        caption: `Sift-down: child heap[${smallest}]=${heap[smallest]} is smaller than heap[${i}]=${heap[i]}.`,
        highlightLines: { java: [7], python: [8], cpp: [8] },
        watches: w({}),
        state: base({ activeIndex: i, swapPair: [i, smallest] }),
      });
      [heap[i], heap[smallest]] = [heap[smallest], heap[i]];
      steps.push({
        id: uid(`siftdown-swap-${i}-${smallest}`),
        op: "WRITE",
        caption: `Swap down → heap becomes [${heap.join(", ")}].`,
        highlightLines: { java: [7], python: [8], cpp: [8] },
        watches: w({}),
        state: base({ activeIndex: smallest, swapPair: [i, smallest] }),
      });
      i = smallest;
    }
  };

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: `Keep a min-heap of size ≤ ${k}. Its root will be the ${k}th largest at the end.`,
    highlightLines: { java: [3], python: [3, 4], cpp: [4] },
    watches: w({}),
    state: base({}),
  });

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];

    steps.push({
      id: uid(`i${i}-enter`),
      op: "ITERATE",
      caption: `i = ${i}, num = ${num}.`,
      highlightLines: { java: [4], python: [5], cpp: [5] },
      watches: w({ i: String(i), num: String(num) }),
      state: base({ currentNum: num }),
    });

    heap.push(num);
    steps.push({
      id: uid(`i${i}-offer`),
      op: "PUSH",
      caption: `Offer ${num} → heap = [${heap.join(", ")}]. Sift it up to restore the heap property.`,
      highlightLines: { java: [5], python: [6], cpp: [6] },
      watches: w({ i: String(i), num: String(num) }),
      state: base({ currentNum: num, inserting: num, activeIndex: heap.length - 1 }),
    });
    siftUp(num);

    if (heap.length > k) {
      const evicted = heap[0];
      steps.push({
        id: uid(`i${i}-oversize`),
        op: "COMPARE",
        caption: `size = ${heap.length} > k = ${k}. The root (${evicted}) is the smallest in the heap — too small for top-${k}.`,
        highlightLines: { java: [6], python: [7], cpp: [7] },
        watches: w({ i: String(i), num: String(num), size: String(heap.length), root: String(evicted) }),
        state: base({ currentNum: num }),
      });

      const last = heap.pop()!;
      heap[0] = last;
      steps.push({
        id: uid(`i${i}-poll`),
        op: "WRITE",
        caption: `Poll ${evicted} (eject it). Move last element ${last} to the root and sift down.`,
        highlightLines: { java: [7], python: [8], cpp: [8] },
        watches: w({ i: String(i), num: String(num), root: String(last) }),
        state: base({ currentNum: num, evicted, activeIndex: 0 }),
      });
      siftDown();
    }
  }

  result = heap.length ? heap[0] : null;
  steps.push({
    id: "done",
    op: "RETURN",
    caption:
      result !== null
        ? `Heap holds the top-${k} values; the root is the smallest of them → ${k}th largest = ${result}.`
        : `Empty input.`,
    highlightLines: { java: [10], python: [9], cpp: [11] },
    watches: w({ result: result !== null ? String(result) : "—" }),
    state: base({ done: true, result }),
  });

  return steps;
}

export const kthLargestElement: ProblemDefinition<KthLargestInput, KthLargestState> = {
  slug: "kth-largest-element-in-an-array",
  title: "Kth Largest Element in an Array",
  difficulty: "Medium",
  topics: ["Heap", "Sorting"],
  leetcodeId: 215,
  exampleInput: "nums = [3, 2, 1, 5, 6, 4], k = 2",
  statement:
    "Given an integer array nums and an integer k, return the kth largest element in the array. Note that it is the kth largest element in the sorted order, not the kth distinct element.",
  intuition:
    "Keep a min-heap of size k holding the k largest values seen so far. For each number, push it; if the heap grows past k, evict the smallest (the root). When the scan ends, the root is the kth largest — the smallest among the top k.",
  complexity: {
    time: "O(n log k) — n heap operations on a heap of size k",
    space: "O(k) — the heap",
  },
  codeExplanation:
    "Use a min-heap. For each num, offer it; if size > k, poll the smallest. At the end, peek the root, which is the kth largest.",
  defaultInput: { nums: [3, 2, 1, 5, 6, 4], k: 2 },
  generateSteps,
  vizSteps: generateSteps({ nums: [3, 2, 1, 5, 6, 4], k: 2 }),
  inputSchema: {
    fields: [
      { key: "nums", label: "nums", type: "number[]" },
      { key: "k", label: "k", type: "number" },
    ],
  },
  solutions: {
    java: `class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int num : nums) {
            heap.offer(num);
            if (heap.size() > k) {
                heap.poll();
            }
        }
        return heap.peek();
    }
}`,
    python: `class Solution:
    def findKthLargest(self, nums: list[int], k: int) -> int:
        import heapq
        heap = []
        for num in nums:
            heapq.heappush(heap, num)
            if len(heap) > k:
                heapq.heappop(heap)
        return heap[0]`,
    cpp: `class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        priority_queue<int, vector<int>, greater<int>> heap;
        for (int num : nums) {
            heap.push(num);
            if ((int)heap.size() > k) {
                heap.pop();
            }
        }
        return heap.top();
    }
};`,
  },
};
