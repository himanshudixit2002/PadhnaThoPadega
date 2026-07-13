import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type LongestSubstringInput = {
  s: string;
};

export type LongestSubstringState = {
  s: string;
  left: number;
  right: number | null;
  lastSeen: Record<string, number>;
  best: number;
  bestLeft: number;
  bestRight: number;
  currentChar: string | null;
  repeatChar: string | null;
  contracting: boolean;
  justUpdatedBest: boolean;
  done: boolean;
};

export function generateSteps(input: LongestSubstringInput): VizStep<LongestSubstringState>[] {
  const { s } = input;
  const steps: VizStep<LongestSubstringState>[] = [];
  const lastSeen: Record<string, number> = {};
  const uid = createStepIdFactory();
  let left = 0;
  let best = 0;
  let bestLeft = 0;
  let bestRight = -1;

  const base = (partial: Partial<LongestSubstringState>): LongestSubstringState => ({
    s,
    left,
    right: null,
    lastSeen: { ...lastSeen },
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

  const w = (partial: {
    right?: string;
    c?: string;
    left?: string;
    best?: string;
    window?: string;
    result?: string;
  }): WatchVar[] => [
    {
      name: "right",
      value: partial.right ?? "—",
      tone: partial.right && partial.right !== "—" ? "accent" : "muted",
    },
    { name: "c", value: partial.c ?? "—", tone: partial.c ? "accent" : "muted" },
    { name: "left", value: partial.left ?? String(left), tone: "neutral" },
    {
      name: "lastSeen",
      value: Object.keys(lastSeen).length
        ? `{ ${Object.entries(lastSeen)
            .map(([k, v]) => `${k}:${v}`)
            .join(", ")} }`
        : "{}",
      tone: "neutral",
    },
    {
      name: "best",
      value: partial.best ?? String(best),
      tone: best > 0 ? "success" : "muted",
    },
    {
      name: "window",
      value: partial.window ?? (left <= (partial.right ? Number(partial.right) : -1) ? `s[${left}..${partial.right ?? ""}]` : "—"),
      tone: "neutral",
    },
    ...(partial.result ? [{ name: "return", value: partial.result, tone: "success" as const }] : []),
  ];

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Empty last-seen map. left = 0, best = 0. The window starts containing nothing.",
    highlightLines: { java: [3, 4], python: [3, 4, 5], cpp: [4, 5] },
    watches: w({}),
    state: base({}),
  });

  for (let right = 0; right < s.length; right++) {
    const c = s[right];

    steps.push({
      id: uid(`r${right}-enter`),
      op: "ITERATE",
      caption: `right = ${right}, char = '${c}'.`,
      highlightLines: { java: [5, 6], python: [6], cpp: [6, 7] },
      watches: w({ right: String(right), c }),
      state: base({ right, currentChar: c }),
    });

    const prev = lastSeen[c];
    const isRepeat = prev !== undefined && prev >= left;

    steps.push({
      id: uid(`r${right}-lookup`),
      op: "LOOKUP",
      caption: isRepeat
        ? `'${c}' last seen at ${prev}, inside the window → repeat.`
        : prev === undefined
          ? `'${c}' not seen yet.`
          : `'${c}' last seen at ${prev} but before left=${left} → not in window.`,
      highlightLines: { java: [7], python: [7], cpp: [8] },
      watches: w({ right: String(right), c }),
      state: base({ right, currentChar: c, repeatChar: isRepeat ? c : null, contracting: isRepeat }),
    });

    if (isRepeat) {
      left = prev + 1;
      steps.push({
        id: uid(`r${right}-contract`),
        op: "MISS",
        caption: `Contract: jump left to ${left} (just past the previous '${c}').`,
        highlightLines: { java: [8], python: [8], cpp: [9] },
        watches: w({ right: String(right), c, left: String(left) }),
        state: base({ right, currentChar: c, repeatChar: c, contracting: true }),
      });
    }

    lastSeen[c] = right;
    steps.push({
      id: uid(`r${right}-put`),
      op: "PUT",
      caption: `Record lastSeen['${c}'] = ${right}.`,
      highlightLines: { java: [10], python: [9], cpp: [11] },
      watches: w({ right: String(right), c }),
      state: base({ right, currentChar: c }),
    });

    const len = right - left + 1;
    const updated = len > best;
    if (updated) {
      best = len;
      bestLeft = left;
      bestRight = right;
    }
    steps.push({
      id: uid(`r${right}-best`),
      op: "COMPUTE",
      caption: `Window s[${left}..${right}] length ${len}. ${updated ? `New best = ${best}.` : `best stays ${best}.`}`,
      highlightLines: { java: [11], python: [10], cpp: [12] },
      watches: w({ right: String(right), c, left: String(left), best: String(best), window: `s[${left}..${right}]` }),
      state: base({ right, currentChar: c, justUpdatedBest: updated }),
    });
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption:
      best > 0
        ? `Return best = ${best} (substring "${s.slice(bestLeft, bestRight + 1)}" at [${bestLeft}..${bestRight}]).`
        : "Empty string. Return 0.",
    highlightLines: { java: [13], python: [11], cpp: [14] },
    watches: w({ result: String(best) }),
    state: base({ done: true }),
  });

  return steps;
}

export const longestSubstring: ProblemDefinition<LongestSubstringInput, LongestSubstringState> = {
  slug: "longest-substring-without-repeating-characters",
  title: "Longest Substring Without Repeating Characters",
  difficulty: "Medium",
  topics: ["Sliding Window", "Hash Map", "String"],
  leetcodeId: 3,
  exampleInput: 's = "abcabcbb"',
  statement:
    "Given a string s, find the length of the longest substring without repeating characters.",
  intuition:
    "Grow a window to the right one character at a time. Keep a map of the most recent index of each character. When the new character already lives inside the window, jump the left edge past that previous occurrence. Track the largest window seen.",
  complexity: {
    time: "O(n) — each index visited once as right advances",
    space: "O(min(n, 26+52)) — last-seen map bounded by the alphabet",
  },
  codeExplanation:
    "Maintain lastSeen and left. For each right with char c, if c was seen at an index ≥ left, move left to that index + 1. Update lastSeen[c] = right and best = max(best, right − left + 1). Return best.",
  defaultInput: { s: "abcabcbb" },
  generateSteps,
  vizSteps: generateSteps({ s: "abcabcbb" }),
  inputSchema: {
    fields: [{ key: "s", label: "s", type: "string" }],
  },
  solutions: {
    java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (last.containsKey(c) && last.get(c) >= left) {
                left = last.get(c) + 1;
            }
            last.put(c, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
    python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last = {}
        left = 0
        best = 0
        for right, c in enumerate(s):
            if c in last and last[c] >= left:
                left = last[c] + 1
            last[c] = right
            best = max(best, right - left + 1)
        return best`,
    cpp: `class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_map<char, int> last;
        int left = 0, best = 0;
        for (int right = 0; right < (int)s.size(); right++) {
            char c = s[right];
            if (last.count(c) && last[c] >= left) {
                left = last[c] + 1;
            }
            last[c] = right;
            best = max(best, right - left + 1);
        }
        return best;
    }
};`,
  },
};
