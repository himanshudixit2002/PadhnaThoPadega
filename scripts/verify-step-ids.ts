import { problems } from "../lib/problems";
import { TIER_A_APPROACH_GENERATORS } from "../lib/problems/interactiveApproaches";

function findDups(ids: string[]): string[] {
  const seen = new Set<string>();
  const dups: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) dups.push(id);
    seen.add(id);
  }
  return dups;
}

function checkIds(label: string, ids: string[]): boolean {
  const dups = findDups(ids);
  if (dups.length) {
    console.error(`FAIL ${label}: ${dups.length} duplicate ids —`, [...new Set(dups)].slice(0, 10));
    return false;
  }
  console.log(`OK   ${label} (${ids.length} steps)`);
  return true;
}

/** Extra inputs to catch collisions that only show up off the happy path. */
const FUZZ: Record<string, unknown[]> = {
  "two-sum": [
    { nums: [3, 2, 4], target: 6 },
    { nums: [3, 3], target: 6 },
    { nums: [1, 5, 1, 5], target: 10 },
    { nums: [], target: 0 },
  ],
  "contains-duplicate": [{ nums: [1, 1, 1, 1] }, { nums: [] }],
  "valid-parentheses": [{ s: "([)]" }, { s: "" }, { s: "(((" }],
  "valid-anagram": [
    { s: "rat", t: "car" },
    { s: "", t: "" },
  ],
  "move-zeroes": [{ nums: [0, 0, 0] }, { nums: [] }],
  "best-time-to-buy-and-sell-stock": [{ prices: [7, 6, 4, 3, 1] }, { prices: [1] }],
  "longest-substring-without-repeating-characters": [
    { s: "bbbbb" },
    { s: "dvdf" },
    { s: "" },
  ],
  "climbing-stairs": [{ n: 1 }, { n: 2 }],
  "merge-intervals": [{ intervals: [] }, { intervals: [[1, 4]] }],
  "number-of-islands": [
    { grid: [[1, 1, 1], [0, 1, 0], [1, 1, 1]] },
    { grid: [] },
  ],
  "reverse-linked-list": [{ values: [] }, { values: [1] }],
  "kth-largest-element-in-an-array": [{ nums: [1], k: 1 }],
};

let failed = 0;
for (const p of problems) {
  const steps = p.generateSteps(p.defaultInput);
  if (!checkIds(p.slug, steps.map((s) => s.id))) failed++;

  const approachIds = (p.approaches ?? []).map((a) => a.id);
  if (!checkIds(`${p.slug}::approaches`, approachIds)) failed++;

  for (const approach of p.approaches ?? []) {
    const key = `${p.slug}::${approach.id}`;
    const gen = TIER_A_APPROACH_GENERATORS[key] ?? approach.generateSteps;
    if (!gen) continue;
    const approachSteps = gen(p.defaultInput);
    if (!checkIds(key, approachSteps.map((s) => s.id))) failed++;
  }

  for (const input of FUZZ[p.slug] ?? []) {
    const fuzzSteps = p.generateSteps(input);
    if (!checkIds(`${p.slug}::fuzz`, fuzzSteps.map((s) => s.id))) failed++;
  }
}

if (failed) {
  console.error(`\n${failed} generator(s) have duplicate step ids`);
  process.exit(1);
}
console.log(`\nAll interactive problems + approaches have unique step ids.`);
