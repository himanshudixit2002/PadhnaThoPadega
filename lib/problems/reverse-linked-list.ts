import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type ReverseLinkedListInput = {
  values: number[];
};

export type ReverseLinkedListState = {
  values: number[];
  next: Record<number, number | null>;
  prev: number | null;
  curr: number | null;
  head: number | null;
  savedNext: number | null;
  rewiredJustNow: number | null;
  reversedIds: number[];
  done: boolean;
};

export function generateSteps(input: ReverseLinkedListInput): VizStep<ReverseLinkedListState>[] {
  const { values } = input;
  const n = values.length;
  const steps: VizStep<ReverseLinkedListState>[] = [];
  const uid = createStepIdFactory();

  const next: Record<number, number | null> = {};
  for (let i = 0; i < n; i++) next[i] = i + 1 < n ? i + 1 : null;

  let prev: number | null = null;
  let curr: number | null = n > 0 ? 0 : null;
  let head: number | null = n > 0 ? 0 : null;

  const base = (partial: Partial<ReverseLinkedListState>): ReverseLinkedListState => ({
    values,
    next: { ...next },
    prev,
    curr,
    head,
    savedNext: null,
    rewiredJustNow: null,
    reversedIds: [],
    done: false,
    ...partial,
  });

  const w = (partial: {
    curr?: string;
    prev?: string;
    next?: string;
    head?: string;
    result?: string;
  }): WatchVar[] => [
    { name: "curr", value: partial.curr ?? (curr !== null ? String(curr) : "null"), tone: curr !== null ? "accent" : "muted" },
    { name: "prev", value: partial.prev ?? (prev !== null ? String(prev) : "null"), tone: prev !== null ? "neutral" : "muted" },
    {
      name: "nextTmp",
      value: partial.next ?? "—",
      tone: partial.next && partial.next !== "—" ? "accent" : "muted",
    },
    {
      name: "head",
      value: partial.head ?? (head !== null ? String(head) : "null"),
      tone: "success",
    },
    ...(partial.result ? [{ name: "return", value: partial.result, tone: "success" as const }] : []),
  ];

  const reversedIds: number[] = [];

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "prev = null, curr = head. We will flip each next pointer as we walk.",
    highlightLines: { java: [3, 4], python: [3, 4], cpp: [4, 5] },
    watches: w({}),
    state: base({}),
  });

  while (curr !== null) {
    steps.push({
      id: uid(`c${curr}-while`),
      op: "ITERATE",
      caption: `curr = node ${curr} (${values[curr]}). Not null — enter the loop.`,
      highlightLines: { java: [5], python: [5], cpp: [6] },
      watches: w({ curr: String(curr) }),
      state: base({ curr }),
    });

    const savedNext = next[curr];
    steps.push({
      id: uid(`c${curr}-save`),
      op: "READ",
      caption: `Save nextTmp = curr.next = ${savedNext === null ? "null" : savedNext}.`,
      highlightLines: { java: [6], python: [6], cpp: [7] },
      watches: w({ curr: String(curr), next: savedNext === null ? "null" : String(savedNext) }),
      state: base({ curr, savedNext }),
    });

    next[curr] = prev;
    steps.push({
      id: uid(`c${curr}-rewire`),
      op: "WRITE",
      caption: `Rewire curr.next → prev (${prev === null ? "null" : prev}). The arrow now points backward.`,
      highlightLines: { java: [7], python: [7], cpp: [8] },
      watches: w({ curr: String(curr), next: savedNext === null ? "null" : String(savedNext) }),
      state: base({ curr, savedNext, rewiredJustNow: curr }),
    });

    reversedIds.push(curr);
    prev = curr;
    steps.push({
      id: uid(`c${curr}-prev`),
      op: "PUT",
      caption: `Advance prev = curr = ${curr}.`,
      highlightLines: { java: [8], python: [8], cpp: [9] },
      watches: w({ curr: String(curr), prev: String(curr), next: savedNext === null ? "null" : String(savedNext) }),
      state: base({ curr, savedNext, prev }),
    });

    curr = savedNext;
    steps.push({
      id: uid(`c${curr === null ? "X" : curr}-advance`),
      op: "ITERATE",
      caption: `Advance curr = nextTmp = ${curr === null ? "null → loop ends" : curr}.`,
      highlightLines: { java: [9], python: [9], cpp: [10] },
      watches: w({ curr: curr === null ? "null" : String(curr), prev: String(prev) }),
      state: base({ curr, prev }),
    });
  }

  head = prev;
  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `curr is null. Return prev = node ${prev} (${prev !== null ? values[prev] : "null"}) — the new head. List reversed.`,
    highlightLines: { java: [11], python: [10], cpp: [12] },
    watches: w({ curr: "null", head: prev !== null ? String(prev) : "null", result: prev !== null ? `node ${prev}` : "null" }),
    state: base({ curr: null, prev, head, done: true, reversedIds: [...reversedIds] }),
  });

  return steps;
}

export const reverseLinkedList: ProblemDefinition<ReverseLinkedListInput, ReverseLinkedListState> = {
  slug: "reverse-linked-list",
  title: "Reverse Linked List",
  difficulty: "Easy",
  topics: ["Linked List", "Recursion"],
  leetcodeId: 206,
  exampleInput: "head = [1, 2, 3, 4, 5]",
  statement:
    "Given the head of a singly linked list, reverse the list, and return the new head.",
  intuition:
    "Walk the list with two pointers prev and curr. At each step, remember curr.next, flip curr.next to point at prev, then slide prev and curr forward. When curr falls off the end, prev is the new head.",
  complexity: {
    time: "O(n) — one pass over the list",
    space: "O(1) — only three pointers",
  },
  codeExplanation:
    "Set prev = null, curr = head. While curr is not null: save next = curr.next, set curr.next = prev, move prev = curr, move curr = next. Return prev.",
  defaultInput: { values: [1, 2, 3, 4, 5] },
  generateSteps,
  vizSteps: generateSteps({ values: [1, 2, 3, 4, 5] }),
  inputSchema: {
    fields: [{ key: "values", label: "node values", type: "number[]" }],
  },
  solutions: {
    java: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
}`,
    python: `class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None
        curr = head
        while curr:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt
        return prev`,
    cpp: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;
        while (curr) {
            ListNode* next = curr->next;
            curr->next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
};`,
  },
};
