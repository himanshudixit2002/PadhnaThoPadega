import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type ValidParenthesesInput = {
  s: string;
};

export type ValidParenthesesState = {
  s: string;
  index: number | null;
  stack: string[];
  currentChar: string | null;
  action: "idle" | "push" | "match" | "mismatch" | "done-valid" | "done-invalid";
  matchedPair: [string, string] | null;
  flying: string | null;
};

const PAIRS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

export function generateSteps(input: ValidParenthesesInput): VizStep<ValidParenthesesState>[] {
  const { s } = input;
  const steps: VizStep<ValidParenthesesState>[] = [];
  const stack: string[] = [];
  const uid = createStepIdFactory();

  const base = (partial: Partial<ValidParenthesesState>): ValidParenthesesState => ({
    s,
    index: null,
    stack: [...stack],
    currentChar: null,
    action: "idle",
    matchedPair: null,
    flying: null,
    ...partial,
  });

  const w = (partial: { i?: string; c?: string; result?: string }): WatchVar[] => [
    { name: "i", value: partial.i ?? "—", tone: partial.i && partial.i !== "—" ? "accent" : "muted" },
    { name: "c", value: partial.c ?? "—", tone: partial.c && partial.c !== "—" ? "accent" : "muted" },
    { name: "stack", value: stack.length ? `[ ${stack.join(" ")} ]` : "[]", tone: "neutral" },
    ...(partial.result ? [{ name: "return", value: partial.result, tone: "success" as const }] : []),
  ];

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: `Empty stack. Scan s = "${s}" left to right.`,
    highlightLines: { java: [3, 4], python: [2, 3], cpp: [3, 4] },
    watches: w({}),
    state: base({}),
  });

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const open = PAIRS[c] === undefined;

    steps.push({
      id: uid(`read${i}`),
      op: "READ",
      caption: `Read c = '${c}' — ${open ? "opening" : "closing"} bracket.`,
      highlightLines: { java: [7], python: [4], cpp: [8] },
      watches: w({ i: String(i), c }),
      state: base({ index: i, currentChar: c, flying: open ? c : null }),
    });

    if (open) {
      stack.push(c);
      steps.push({
        id: uid(`push${i}`),
        op: "PUSH",
        caption: `Push '${c}' onto the stack.`,
        highlightLines: { java: [8, 9], python: [5, 6], cpp: [9, 10] },
        watches: w({ i: String(i), c }),
        state: base({ index: i, currentChar: c, action: "push" }),
      });
      continue;
    }

    const expected = PAIRS[c];
    const top = stack.length ? stack[stack.length - 1] : null;
    const match = top === expected;

    steps.push({
      id: uid(`match${i}`),
      op: "MATCH",
      caption: match
        ? `'${c}' matches top '${top}'. Pop the stack.`
        : top
          ? `Mismatch: '${c}' expected '${top}'. Return false.`
          : `Stack empty — '${c}' has no pair. Return false.`,
      highlightLines: match
        ? { java: [11, 12], python: [8, 9], cpp: [12, 13] }
        : { java: [8, 9], python: [7], cpp: [8] },
      watches: w({ i: String(i), c }),
      state: base({
        index: i,
        currentChar: c,
        action: match ? "match" : "mismatch",
        matchedPair: match ? [top!, c] : null,
      }),
    });

    if (!match) {
      steps.push({
        id: uid("invalid"),
        op: "RETURN",
        caption: "Return false.",
        highlightLines: { java: [9], python: [7], cpp: [8] },
        watches: w({ result: "false" }),
        state: base({
          index: i,
          currentChar: c,
          action: "done-invalid",
        }),
      });
      return steps;
    }

    stack.pop();
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: `End of string and stack ${stack.length ? "not empty" : "empty"} → return ${stack.length ? "false" : "true"}.`,
    highlightLines: { java: [16], python: [10], cpp: [16] },
    watches: w({ result: stack.length ? "false" : "true" }),
    state: base({
      action: stack.length ? "done-invalid" : "done-valid",
    }),
  });

  return steps;
}

export const validParentheses: ProblemDefinition<ValidParenthesesInput, ValidParenthesesState> = {
  slug: "valid-parentheses",
  title: "Valid Parentheses",
  difficulty: "Easy",
  topics: ["Stack", "String"],
  leetcodeId: 20,
  exampleInput: 's = "()[]{}"',
  statement:
    "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. Open brackets must be closed by the same type of brackets and in the correct order.",
  intuition:
    "A stack mirrors nested structure. Push every opening bracket. When you see a closing bracket, it must match the top of the stack. If it does not — or the stack is empty — the string is invalid. At the end the stack must be empty.",
  complexity: {
    time: "O(n) — each character is pushed/popped at most once",
    space: "O(n) — stack can hold all opening brackets",
  },
  codeExplanation:
    "Map each closing bracket to its opening pair. Iterate characters: if opening, push; if closing, pop and compare. Return false on mismatch or leftover openings.",
  defaultInput: { s: "()[]{}" },
  generateSteps,
  vizSteps: generateSteps({ s: "()[]{}" }),
  inputSchema: {
    fields: [{ key: "s", label: "s", type: "string" }],
  },
  solutions: {
    java: `class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        Map<Character, Character> pairs = Map.of(
            ')', '(', ']', '[', '}', '{'
        );
        for (char c : s.toCharArray()) {
            if (!pairs.containsKey(c)) {
                stack.push(c);
            } else {
                if (stack.isEmpty() || stack.pop() != pairs.get(c)) {
                    return false;
                }
            }
        }
        return stack.isEmpty();
    }
}`,
    python: `class Solution:
    def isValid(self, s: str) -> bool:
        stack = []
        pairs = {')': '(', ']': '[', '}': '{'}
        for c in s:
            if c not in pairs:
                stack.append(c)
            else:
                if not stack or stack.pop() != pairs[c]:
                    return False
        return not stack`,
    cpp: `class Solution {
public:
    bool isValid(string s) {
        stack<char> st;
        unordered_map<char, char> pairs = {
            {')', '('}, {']', '['}, {'}', '{'}
        };
        for (char c : s) {
            if (!pairs.count(c)) {
                st.push(c);
            } else {
                if (st.empty() || st.top() != pairs[c]) return false;
                st.pop();
            }
        }
        return st.empty();
    }
};`,
  },
};
