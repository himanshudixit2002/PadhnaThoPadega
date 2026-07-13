import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type MinStackInput = {
  ops: string;
};

type ParsedOp =
  | { kind: "push"; val: number }
  | { kind: "pop" }
  | { kind: "top" }
  | { kind: "getMin" };

function parseOps(raw: string): ParsedOp[] {
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map<ParsedOp>((t) => {
      const lower = t.toLowerCase();
      if (lower.startsWith("push")) {
        const val = Number(t.slice(4).trim());
        return { kind: "push", val: Number.isFinite(val) ? val : 0 };
      }
      if (lower.startsWith("pop")) return { kind: "pop" };
      if (lower.startsWith("top")) return { kind: "top" };
      if (lower.startsWith("getmin")) return { kind: "getMin" };
      return { kind: "push", val: 0 };
    });
}

export type MinStackState = {
  ops: string[];
  vals: number[];
  mins: number[]; // includes the sentinel at the bottom
  activeOp: string | null;
  activeVal: number | null;
  currentMin: number | null;
  popped: number | null;
  phase: "init" | "push" | "pop" | "top" | "getMin" | "done";
  topValue: number | null;
  resultValue: number | null;
  justPushed: boolean;
  glowMin: boolean;
  done: boolean;
};

export function generateSteps(input: MinStackInput): VizStep<MinStackState>[] {
  const parsed = parseOps(input.ops);
  const steps: VizStep<MinStackState>[] = [];
  const vals: number[] = [];
  const mins: number[] = [Infinity];
  const uid = createStepIdFactory();
  const opsLabels = parsed.map((p) =>
    p.kind === "push" ? `push ${p.val}` : p.kind
  );

  const base = (partial: Partial<MinStackState>): MinStackState => ({
    ops: opsLabels,
    vals: [...vals],
    mins: [...mins],
    activeOp: null,
    activeVal: null,
    currentMin: mins.length > 1 ? mins[mins.length - 1] : null,
    popped: null,
    phase: "init",
    topValue: vals.length ? vals[vals.length - 1] : null,
    resultValue: null,
    justPushed: false,
    glowMin: false,
    done: false,
    ...partial,
  });

  const w = (partial: {
    op?: string;
    val?: string;
    top?: string;
    min?: string;
    result?: string;
  }): WatchVar[] => [
    { name: "op", value: partial.op ?? "—", tone: partial.op ? "accent" : "muted" },
    {
      name: "top",
      value: partial.top ?? (vals.length ? String(vals[vals.length - 1]) : "∅"),
      tone: "neutral",
    },
    {
      name: "getMin",
      value: partial.min ?? (mins.length > 1 ? String(mins[mins.length - 1]) : "∞"),
      tone: mins.length > 1 ? "success" : "muted",
    },
    ...(partial.result ? [{ name: "return", value: partial.result, tone: "success" as const }] : []),
  ];

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Create two stacks: vals for values, mins tracking the running minimum. Seed mins with ∞.",
    highlightLines: { java: [5, 6], python: [3, 4], cpp: [5] },
    watches: w({}),
    state: base({ phase: "init" }),
  });

  parsed.forEach((op, idx) => {
    const label = opsLabels[idx];

    if (op.kind === "push") {
      steps.push({
        id: uid(`op${idx}-push-enter`),
        op: "PUSH",
        caption: `push(${op.val}) — push onto vals, then push the new running min onto mins.`,
        highlightLines: { java: [9, 10], python: [6, 7], cpp: [6, 7] },
        watches: w({ op: label, val: String(op.val) }),
        state: base({ phase: "push", activeOp: label, activeVal: op.val }),
      });

      vals.push(op.val);
      mins.push(Math.min(mins[mins.length - 1], op.val));
      steps.push({
        id: uid(`op${idx}-push-done`),
        op: "PUSH",
        caption: `vals ← ${op.val}; mins ← ${mins[mins.length - 1]} (min of previous min and ${op.val}).`,
        highlightLines: { java: [10, 11], python: [7, 8], cpp: [7, 8] },
        watches: w({ op: label, val: String(op.val) }),
        state: base({
          phase: "push",
          activeOp: label,
          activeVal: op.val,
          justPushed: true,
        }),
      });
    } else if (op.kind === "pop") {
      const poppedVal = vals.length ? vals[vals.length - 1] : null;
      steps.push({
        id: uid(`op${idx}-pop-enter`),
        op: "WRITE",
        caption: `pop() — eject the top of both stacks.`,
        highlightLines: { java: [14, 15], python: [10, 11], cpp: [10, 11] },
        watches: w({ op: label }),
        state: base({ phase: "pop", activeOp: label, popped: poppedVal }),
      });
      vals.pop();
      mins.pop();
      steps.push({
        id: uid(`op${idx}-pop-done`),
        op: "WRITE",
        caption: poppedVal !== null
          ? `Ejected ${poppedVal} from vals; mins popped in sync.`
          : `Stacks empty — nothing to pop.`,
        highlightLines: { java: [15, 16], python: [11, 12], cpp: [11, 12] },
        watches: w({ op: label }),
        state: base({ phase: "pop", activeOp: label, popped: poppedVal }),
      });
    } else if (op.kind === "top") {
      const top = vals.length ? vals[vals.length - 1] : null;
      steps.push({
        id: uid(`op${idx}-top`),
        op: "READ",
        caption: top !== null ? `top() → ${top} (peek vals).` : `top() → ∅ (empty).`,
        highlightLines: { java: [19, 20], python: [14, 15], cpp: [14] },
        watches: w({ op: label, result: top !== null ? String(top) : "∅" }),
        state: base({ phase: "top", activeOp: label, topValue: top, resultValue: top }),
      });
    } else {
      const min = mins.length > 1 ? mins[mins.length - 1] : null;
      steps.push({
        id: uid(`op${idx}-getmin`),
        op: "LOOKUP",
        caption: min !== null ? `getMin() → ${min} (peek mins).` : `getMin() → ∞ (empty).`,
        highlightLines: { java: [23, 24], python: [17, 18], cpp: [15] },
        watches: w({ op: label, result: min !== null ? String(min) : "∞" }),
        state: base({
          phase: "getMin",
          activeOp: label,
          resultValue: min,
          glowMin: true,
        }),
      });
    }
  });

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: "All operations applied. mins.peek() always mirrors the minimum of vals.",
    highlightLines: { java: [23, 24], python: [17, 18], cpp: [15] },
    watches: w({}),
    state: base({ phase: "done", done: true }),
  });

  return steps;
}

export const minStack: ProblemDefinition<MinStackInput, MinStackState> = {
  slug: "min-stack",
  title: "Min Stack",
  difficulty: "Medium",
  topics: ["Stack"],
  leetcodeId: 155,
  exampleInput: 'ops = "push -2, push 0, push -3, getMin, pop, getMin, top"',
  statement:
    "Design a stack that supports push, pop, top, and retrieving the minimum element in constant time. Implement the MinStack class with push(x), pop(), top(), and getMin() all in O(1).",
  intuition:
    "Keep a second stack mins that, at every depth, holds the minimum of everything below and including that depth. push pushes onto both stacks (mins gets the smaller of its current top and the new value); pop pops both. getMin just peeks mins.",
  complexity: {
    time: "O(1) per operation",
    space: "O(n) — two parallel stacks",
  },
  codeExplanation:
    "Maintain vals and mins. Seed mins with ∞. push(v) appends v to vals and min(mins.top, v) to mins. pop removes from both. top returns vals.peek; getMin returns mins.peek.",
  defaultInput: { ops: "push -2, push 0, push -3, getMin, pop, getMin, top" },
  generateSteps,
  vizSteps: generateSteps({ ops: "push -2, push 0, push -3, getMin, pop, getMin, top" }),
  inputSchema: {
    fields: [{ key: "ops", label: "ops (push N / pop / top / getMin, comma separated)", type: "string" }],
  },
  solutions: {
    java: `class MinStack {
    private Deque<Integer> vals = new ArrayDeque<>();
    private Deque<Integer> mins = new ArrayDeque<>();

    public MinStack() {
        mins.push(Integer.MAX_VALUE);
    }

    public void push(int val) {
        vals.push(val);
        mins.push(Math.min(mins.peek(), val));
    }

    public void pop() {
        vals.pop();
        mins.pop();
    }

    public int top() {
        return vals.peek();
    }

    public int getMin() {
        return mins.peek();
    }
}`,
    python: `class MinStack:
    def __init__(self):
        self.vals = []
        self.mins = [float("inf")]

    def push(self, val: int) -> None:
        self.vals.append(val)
        self.mins.append(min(self.mins[-1], val))

    def pop(self) -> None:
        self.vals.pop()
        self.mins.pop()

    def top(self) -> int:
        return self.vals[-1]

    def getMin(self) -> int:
        return self.mins[-1]`,
    cpp: `class MinStack {
    stack<int> vals;
    stack<int> mins;
public:
    MinStack() { mins.push(INT_MAX); }
    void push(int val) {
        vals.push(val);
        mins.push(min(mins.top(), val));
    }
    void pop() {
        vals.pop();
        mins.pop();
    }
    int top() { return vals.top(); }
    int getMin() { return mins.top(); }
};`,
  },
};
