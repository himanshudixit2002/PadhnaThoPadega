import type { ProblemDefinition, VizStep, WatchVar } from "@/lib/types";
import { createStepIdFactory } from "@/lib/uniqueStepId";

export type ValidAnagramInput = {
  s: string;
  t: string;
};

export type ValidAnagramState = {
  s: string;
  t: string;
  phase: "check-len" | "build-s" | "build-t" | "compare" | "done";
  sIndex: number | null;
  tIndex: number | null;
  sFreq: Record<string, number>;
  tFreq: Record<string, number>;
  currentChar: string | null;
  mismatchChar: string | null;
  matchedChar: string | null;
  lengthsEqual: boolean;
  isAnagram: boolean;
  done: boolean;
};

export function generateSteps(input: ValidAnagramInput): VizStep<ValidAnagramState>[] {
  const { s, t } = input;
  const steps: VizStep<ValidAnagramState>[] = [];
  const sFreq: Record<string, number> = {};
  const tFreq: Record<string, number> = {};
  const lengthsEqual = s.length === t.length;
  const uid = createStepIdFactory();

  const base = (partial: Partial<ValidAnagramState>): ValidAnagramState => ({
    s,
    t,
    phase: "check-len",
    sIndex: null,
    tIndex: null,
    sFreq: { ...sFreq },
    tFreq: { ...tFreq },
    currentChar: null,
    mismatchChar: null,
    matchedChar: null,
    lengthsEqual,
    isAnagram: false,
    done: false,
    ...partial,
  });

  const w = (partial: {
    c?: string;
    sFreq?: string;
    tFreq?: string;
    result?: string;
  }): WatchVar[] => [
    { name: "c", value: partial.c ?? "—", tone: partial.c ? "accent" : "muted" },
    {
      name: "sFreq",
      value: partial.sFreq ?? (Object.keys(sFreq).length ? formatFreq(sFreq) : "{}"),
      tone: "neutral",
    },
    {
      name: "tFreq",
      value: partial.tFreq ?? (Object.keys(tFreq).length ? formatFreq(tFreq) : "{}"),
      tone: "neutral",
    },
    ...(partial.result ? [{ name: "return", value: partial.result, tone: "success" as const }] : []),
  ];

  steps.push({
    id: uid("len"),
    op: "COMPARE",
    caption: `len(s) = ${s.length}, len(t) = ${t.length}. ${
      lengthsEqual ? "Equal — proceed." : "Unequal — return false."
    }`,
    highlightLines: { java: [3], python: [3, 4], cpp: [4] },
    watches: w({}),
    state: base({ phase: "check-len" }),
  });

  if (!lengthsEqual) {
    steps.push({
      id: uid("done-false"),
      op: "RETURN",
      caption: "Lengths differ, so the strings cannot be anagrams. Return false.",
      highlightLines: { java: [3], python: [4], cpp: [4] },
      watches: w({ result: "false" }),
      state: base({ phase: "done", done: true, isAnagram: false }),
    });
    return steps;
  }

  steps.push({
    id: uid("init"),
    op: "INIT",
    caption: "Create two empty frequency maps a and b.",
    highlightLines: { java: [4, 5], python: [5], cpp: [5] },
    watches: w({}),
    state: base({ phase: "build-s" }),
  });

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    sFreq[c] = (sFreq[c] ?? 0) + 1;
    steps.push({
      id: uid(`s${i}`),
      op: "PUT",
      caption: `s[${i}] = '${c}' → a['${c}'] = ${sFreq[c]}.`,
      highlightLines: { java: [6], python: [6, 7], cpp: [6] },
      watches: w({ c, sFreq: formatFreq(sFreq) }),
      state: base({ phase: "build-s", sIndex: i, currentChar: c }),
    });
  }

  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    tFreq[c] = (tFreq[c] ?? 0) + 1;
    steps.push({
      id: uid(`t${i}`),
      op: "PUT",
      caption: `t[${i}] = '${c}' → b['${c}'] = ${tFreq[c]}.`,
      highlightLines: { java: [7], python: [8, 9], cpp: [7] },
      watches: w({ c, tFreq: formatFreq(tFreq) }),
      state: base({ phase: "build-t", tIndex: i, currentChar: c }),
    });
  }

  const union = Array.from(new Set([...Object.keys(sFreq), ...Object.keys(tFreq)])).sort();
  let isAnagram = true;
  for (const c of union) {
    const sv = sFreq[c] ?? 0;
    const tv = tFreq[c] ?? 0;
    const match = sv === tv;
    if (!match) isAnagram = false;
    steps.push({
      id: uid(`cmp-${c}`),
      op: match ? "MATCH" : "MISS",
      caption: `'${c}': a=${sv}, b=${tv} → ${match ? "match" : "MISMATCH"}.`,
      highlightLines: { java: [8], python: [10], cpp: [8] },
      watches: w({ c, sFreq: formatFreq(sFreq), tFreq: formatFreq(tFreq) }),
      state: base({
        phase: "compare",
        currentChar: c,
        mismatchChar: match ? null : c,
        matchedChar: match ? c : null,
      }),
    });
  }

  steps.push({
    id: uid("done"),
    op: "RETURN",
    caption: isAnagram
      ? "All counts match. Return true — t is an anagram of s."
      : "Counts differ. Return false — not an anagram.",
    highlightLines: { java: [8], python: [10], cpp: [8] },
    watches: w({ result: isAnagram ? "true" : "false" }),
    state: base({ phase: "done", done: true, isAnagram }),
  });

  return steps;
}

function formatFreq(freq: Record<string, number>): string {
  return `{ ${Object.entries(freq)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join(", ")} }`;
}

export const validAnagram: ProblemDefinition<ValidAnagramInput, ValidAnagramState> = {
  slug: "valid-anagram",
  title: "Valid Anagram",
  difficulty: "Easy",
  topics: ["Hash Map", "String"],
  leetcodeId: 242,
  exampleInput: 's = "anagram", t = "nagaram"',
  statement:
    "Given two strings s and t, return true if t is an anagram of s, and false otherwise. An anagram uses all the original letters exactly once.",
  intuition:
    "If the lengths differ, it is impossible. Otherwise count how often each letter appears in s and in t. The two frequency maps must be identical for the strings to be anagrams.",
  complexity: {
    time: "O(n) — one pass per string plus a constant-alphabet comparison",
    space: "O(1) — maps hold at most 26 letters",
  },
  codeExplanation:
    "Reject early if lengths differ. Build a frequency map for s and another for t. The strings are anagrams exactly when the two maps are equal.",
  defaultInput: { s: "anagram", t: "nagaram" },
  generateSteps,
  vizSteps: generateSteps({ s: "anagram", t: "nagaram" }),
  inputSchema: {
    fields: [
      { key: "s", label: "s", type: "string" },
      { key: "t", label: "t", type: "string" },
    ],
  },
  solutions: {
    java: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        Map<Character, Integer> a = new HashMap<>();
        Map<Character, Integer> b = new HashMap<>();
        for (char c : s.toCharArray()) a.merge(c, 1, Integer::sum);
        for (char c : t.toCharArray()) b.merge(c, 1, Integer::sum);
        return a.equals(b);
    }
}`,
    python: `class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        if len(s) != len(t):
            return False
        a, b = {}, {}
        for c in s:
            a[c] = a.get(c, 0) + 1
        for c in t:
            b[c] = b.get(c, 0) + 1
        return a == b`,
    cpp: `class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) return false;
        unordered_map<char, int> a, b;
        for (char c : s) a[c]++;
        for (char c : t) b[c]++;
        return a == b;
    }
};`,
  },
};
