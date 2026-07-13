import { twoSum } from "./two-sum";
import { validParentheses } from "./valid-parentheses";
import { binaryTreeLevelOrder } from "./binary-tree-level-order";
import { mergeIntervals } from "./merge-intervals";
import { climbingStairs } from "./climbing-stairs";
import { bestTimeToBuyAndSellStock } from "./best-time-to-buy-and-sell-stock";
import { containsDuplicate } from "./contains-duplicate";
import { validAnagram } from "./valid-anagram";
import { moveZeroes } from "./move-zeroes";
import { longestSubstring } from "./longest-substring-without-repeating-characters";
import { minStack } from "./min-stack";
import { reverseLinkedList } from "./reverse-linked-list";
import { maximumDepthOfBinaryTree } from "./maximum-depth-of-binary-tree";
import { numberOfIslands } from "./number-of-islands";
import { kthLargestElement } from "./kth-largest-element-in-an-array";
import { buildGenericProblem } from "./generic/buildGenericProblem";
import { enrichKnownInteractive } from "./interactiveApproaches";
import { buildProblemList, getCatalogEntry, getCatalogSlugs } from "@/lib/catalog";
import type { ProblemDefinition, ProblemListItem } from "@/lib/types";

const rawInteractive: ProblemDefinition[] = [
  twoSum as ProblemDefinition,
  validParentheses as ProblemDefinition,
  binaryTreeLevelOrder as ProblemDefinition,
  mergeIntervals as ProblemDefinition,
  climbingStairs as ProblemDefinition,
  bestTimeToBuyAndSellStock as ProblemDefinition,
  containsDuplicate as ProblemDefinition,
  validAnagram as ProblemDefinition,
  moveZeroes as ProblemDefinition,
  longestSubstring as ProblemDefinition,
  minStack as ProblemDefinition,
  reverseLinkedList as ProblemDefinition,
  maximumDepthOfBinaryTree as ProblemDefinition,
  numberOfIslands as ProblemDefinition,
  kthLargestElement as ProblemDefinition,
];

/** Tier A — full custom dry-run + multi-approach packs. */
export const interactiveProblems: ProblemDefinition[] = rawInteractive.map((p) =>
  enrichKnownInteractive(p),
);

const interactiveBySlug = new Map(interactiveProblems.map((p) => [p.slug, p]));
const interactiveSlugSet = new Set(interactiveProblems.map((p) => p.slug));

/** @deprecated Prefer interactiveProblems or getProblemList(); kept for Tier A callers. */
export const problems: ProblemDefinition[] = interactiveProblems;

export function isInteractiveSlug(slug: string): boolean {
  return interactiveSlugSet.has(slug);
}

export function getInteractiveSlugs(): string[] {
  return interactiveProblems.map((p) => p.slug);
}

export function getProblemList(): ProblemListItem[] {
  const extras = interactiveProblems.map((p) => ({
    leetcodeId: p.leetcodeId,
    slug: p.slug,
    title: p.title,
    difficulty: p.difficulty,
    topics: p.topics,
    statement: p.statement,
  }));
  return buildProblemList(interactiveSlugSet, extras);
}

export function getProblem(slug: string): ProblemDefinition | undefined {
  const interactive = interactiveBySlug.get(slug);
  if (interactive) return interactive;
  const entry = getCatalogEntry(slug);
  if (entry) {
    const byId = interactiveProblems.find((p) => p.leetcodeId === entry.leetcodeId);
    if (byId) return byId;
    return buildGenericProblem(entry) as ProblemDefinition;
  }
  return undefined;
}

export function getAllSlugs(): string[] {
  const catalog = getCatalogSlugs();
  const out: string[] = [...getInteractiveSlugs()];
  const seen = new Set(out);
  for (const s of catalog) {
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  return out;
}

export function getAdjacentSlugs(slug: string): { prev?: string; next?: string } {
  const list = getProblemList();
  const idx = list.findIndex((p) => p.slug === slug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? list[idx - 1].slug : undefined,
    next: idx < list.length - 1 ? list[idx + 1].slug : undefined,
  };
}

export {
  twoSum,
  validParentheses,
  binaryTreeLevelOrder,
  mergeIntervals,
  climbingStairs,
  bestTimeToBuyAndSellStock,
  containsDuplicate,
  validAnagram,
  moveZeroes,
  longestSubstring,
  minStack,
  reverseLinkedList,
  maximumDepthOfBinaryTree,
  numberOfIslands,
  kthLargestElement,
};
