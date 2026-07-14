"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ProblemLayout } from "@/components/ProblemLayout";
import { TwoSumViz } from "@/components/visualizations/TwoSumViz";
import { ValidParenthesesViz } from "@/components/visualizations/ValidParenthesesViz";
import { LevelOrderViz } from "@/components/visualizations/LevelOrderViz";
import { MergeIntervalsViz } from "@/components/visualizations/MergeIntervalsViz";
import { ClimbingStairsViz } from "@/components/visualizations/ClimbingStairsViz";
import { BuySellStockViz } from "@/components/visualizations/BuySellStockViz";
import { ContainsDuplicateViz } from "@/components/visualizations/ContainsDuplicateViz";
import { ValidAnagramViz } from "@/components/visualizations/ValidAnagramViz";
import { MoveZeroesViz } from "@/components/visualizations/MoveZeroesViz";
import { LongestSubstringViz } from "@/components/visualizations/LongestSubstringViz";
import { MinStackViz } from "@/components/visualizations/MinStackViz";
import { ReverseLinkedListViz } from "@/components/visualizations/ReverseLinkedListViz";
import { MaximumDepthOfBinaryTreeViz } from "@/components/visualizations/MaximumDepthOfBinaryTreeViz";
import { NumberOfIslandsViz } from "@/components/visualizations/NumberOfIslandsViz";
import { KthLargestViz } from "@/components/visualizations/KthLargestViz";
import { GenericTopicViz } from "@/components/visualizations/GenericTopicViz";
import {
  generateGenericSteps,
  type GenericInput,
  type GenericTopicState,
} from "@/lib/problems/generic/buildGenericProblem";
import { TIER_A_APPROACH_GENERATORS } from "@/lib/problems/interactiveApproaches";
import {
  generateSteps as generateTwoSum,
  type TwoSumInput,
  type TwoSumState,
} from "@/lib/problems/two-sum";
import {
  generateSteps as generateValidParentheses,
  type ValidParenthesesInput,
  type ValidParenthesesState,
} from "@/lib/problems/valid-parentheses";
import {
  generateSteps as generateLevelOrder,
  type LevelOrderInput,
  type LevelOrderState,
} from "@/lib/problems/binary-tree-level-order";
import {
  generateSteps as generateMergeIntervals,
  type MergeIntervalsInput,
  type MergeIntervalsState,
} from "@/lib/problems/merge-intervals";
import {
  generateSteps as generateClimbingStairs,
  type ClimbingStairsInput,
  type ClimbingStairsState,
} from "@/lib/problems/climbing-stairs";
import {
  generateSteps as generateBestTimeToBuyAndSellStock,
  type BuySellStockInput,
  type BuySellStockState,
} from "@/lib/problems/best-time-to-buy-and-sell-stock";
import {
  generateSteps as generateContainsDuplicate,
  type ContainsDuplicateInput,
  type ContainsDuplicateState,
} from "@/lib/problems/contains-duplicate";
import {
  generateSteps as generateValidAnagram,
  type ValidAnagramInput,
  type ValidAnagramState,
} from "@/lib/problems/valid-anagram";
import {
  generateSteps as generateMoveZeroes,
  type MoveZeroesInput,
  type MoveZeroesState,
} from "@/lib/problems/move-zeroes";
import {
  generateSteps as generateLongestSubstring,
  type LongestSubstringInput,
  type LongestSubstringState,
} from "@/lib/problems/longest-substring-without-repeating-characters";
import {
  generateSteps as generateMinStack,
  type MinStackInput,
  type MinStackState,
} from "@/lib/problems/min-stack";
import {
  generateSteps as generateReverseLinkedList,
  type ReverseLinkedListInput,
  type ReverseLinkedListState,
} from "@/lib/problems/reverse-linked-list";
import {
  generateSteps as generateMaximumDepthOfBinaryTree,
  type MaxDepthInput,
  type MaxDepthState,
} from "@/lib/problems/maximum-depth-of-binary-tree";
import {
  generateSteps as generateNumberOfIslands,
  type NumberOfIslandsInput,
  type NumberOfIslandsState,
} from "@/lib/problems/number-of-islands";
import {
  generateSteps as generateKthLargest,
  type KthLargestInput,
  type KthLargestState,
} from "@/lib/problems/kth-largest-element-in-an-array";
import type { ProblemApproach, ProblemDefinition, VizStep } from "@/lib/types";

const SLUG_GENERATORS: Record<string, (input: unknown) => VizStep[]> = {
  "two-sum": (input) => generateTwoSum(input as TwoSumInput),
  "valid-parentheses": (input) => generateValidParentheses(input as ValidParenthesesInput),
  "binary-tree-level-order": (input) => generateLevelOrder(input as LevelOrderInput),
  "merge-intervals": (input) => generateMergeIntervals(input as MergeIntervalsInput),
  "climbing-stairs": (input) => generateClimbingStairs(input as ClimbingStairsInput),
  "best-time-to-buy-and-sell-stock": (input) =>
    generateBestTimeToBuyAndSellStock(input as BuySellStockInput),
  "contains-duplicate": (input) => generateContainsDuplicate(input as ContainsDuplicateInput),
  "valid-anagram": (input) => generateValidAnagram(input as ValidAnagramInput),
  "move-zeroes": (input) => generateMoveZeroes(input as MoveZeroesInput),
  "longest-substring-without-repeating-characters": (input) =>
    generateLongestSubstring(input as LongestSubstringInput),
  "min-stack": (input) => generateMinStack(input as MinStackInput),
  "reverse-linked-list": (input) => generateReverseLinkedList(input as ReverseLinkedListInput),
  "maximum-depth-of-binary-tree": (input) =>
    generateMaximumDepthOfBinaryTree(input as MaxDepthInput),
  "number-of-islands": (input) => generateNumberOfIslands(input as NumberOfIslandsInput),
  "kth-largest-element-in-an-array": (input) => generateKthLargest(input as KthLargestInput),
};

function readStoredApproach(slug: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(`approach-${slug}`);
  } catch {
    return null;
  }
}

function writeStoredApproach(slug: string, id: string) {
  try {
    window.localStorage.setItem(`approach-${slug}`, id);
  } catch {
    /* ignore */
  }
}

function resolveSteps(problem: ProblemDefinition, approach: ProblemApproach, input: unknown): VizStep[] {
  const key = `${problem.slug}::${approach.id}`;
  const exact = TIER_A_APPROACH_GENERATORS[key];
  if (exact) return exact(input);
  if (
    approach.id === "brute" ||
    approach.id === "brute-pairs" ||
    approach.id === "brute-scan" ||
    approach.id === "brute-window" ||
    approach.id.startsWith("brute")
  ) {
    const brute = TIER_A_APPROACH_GENERATORS[`${problem.slug}::brute-force`];
    if (brute) return brute(input);
  }

  if (approach.kind === "pattern") {
    return generateGenericSteps(
      { title: problem.title, topics: problem.topics, slug: problem.slug },
      (input as GenericInput) ?? { demo: "default" },
      { forceTopic: approach.topic },
    );
  }

  const slugGen = SLUG_GENERATORS[problem.slug];
  if (slugGen) return slugGen(input);

  if (approach.vizSteps?.length) return approach.vizSteps;
  return problem.vizSteps;
}

export function ProblemPageClient({ problem }: { problem: ProblemDefinition }) {
  const approaches = useMemo(() => {
    if (problem.approaches?.length) return problem.approaches;
    return [
      {
        id: problem.defaultApproachId ?? "default",
        label: problem.topics[0] ?? "Solution",
        summary: problem.intuition,
        complexity: problem.complexity,
        solutions: problem.solutions,
        codeExplanation: problem.codeExplanation,
        intuition: problem.intuition,
        kind: problem.interactive ? ("interactive" as const) : ("pattern" as const),
        topic: problem.topics[0],
        generateSteps: () => problem.vizSteps,
        vizSteps: problem.vizSteps,
      } satisfies ProblemApproach,
    ];
  }, [problem]);

  const initialApproachId = useMemo(() => {
    const fromUrl =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("approach")
        : null;
    const stored = readStoredApproach(problem.slug);
    const preferred = fromUrl || stored || problem.defaultApproachId || approaches[0]?.id;
    return approaches.some((a) => a.id === preferred) ? preferred! : approaches[0].id;
  }, [problem.slug, problem.defaultApproachId, approaches]);

  const [approachId, setApproachId] = useState(initialApproachId);
  const activeApproach = approaches.find((a) => a.id === approachId) ?? approaches[0];

  const [steps, setSteps] = useState(() => activeApproach.vizSteps);
  const [input, setInput] = useState(() => problem.defaultInput);

  useEffect(() => {
    setApproachId(initialApproachId);
  }, [initialApproachId]);

  useEffect(() => {
    const next = resolveSteps(problem, activeApproach, input);
    setSteps(next);
  }, [problem, activeApproach, input]);

  const handleApproachChange = useCallback(
    (id: string) => {
      const next = approaches.find((a) => a.id === id) ?? approaches[0];
      setApproachId(id);
      setSteps(resolveSteps(problem, next, input));
      writeStoredApproach(problem.slug, id);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("approach", id);
        window.history.replaceState(null, "", url.toString());
      }
    },
    [problem, approaches, input],
  );

  const handleInputChange = useCallback(
    (nextInput: unknown) => {
      setInput(nextInput);
      setSteps(resolveSteps(problem, activeApproach, nextInput));
    },
    [problem, activeApproach],
  );

  const renderViz = (step: VizStep): ReactNode => {
    if (activeApproach.kind === "pattern") {
      return <GenericTopicViz state={step.state as GenericTopicState} op={step.op} stepId={step.id} />;
    }
    switch (problem.slug) {
      case "two-sum":
        return <TwoSumViz state={step.state as TwoSumState} />;
      case "valid-parentheses":
        return <ValidParenthesesViz state={step.state as ValidParenthesesState} />;
      case "binary-tree-level-order":
        return <LevelOrderViz state={step.state as LevelOrderState} />;
      case "merge-intervals":
        return <MergeIntervalsViz state={step.state as MergeIntervalsState} />;
      case "climbing-stairs":
        return <ClimbingStairsViz state={step.state as ClimbingStairsState} />;
      case "best-time-to-buy-and-sell-stock":
        return <BuySellStockViz state={step.state as BuySellStockState} />;
      case "contains-duplicate":
        return <ContainsDuplicateViz state={step.state as ContainsDuplicateState} />;
      case "valid-anagram":
        return <ValidAnagramViz state={step.state as ValidAnagramState} />;
      case "move-zeroes":
        return <MoveZeroesViz state={step.state as MoveZeroesState} />;
      case "longest-substring-without-repeating-characters":
        return <LongestSubstringViz state={step.state as LongestSubstringState} />;
      case "min-stack":
        return <MinStackViz state={step.state as MinStackState} />;
      case "reverse-linked-list":
        return <ReverseLinkedListViz state={step.state as ReverseLinkedListState} />;
      case "maximum-depth-of-binary-tree":
        return <MaximumDepthOfBinaryTreeViz state={step.state as MaxDepthState} />;
      case "number-of-islands":
        return <NumberOfIslandsViz state={step.state as NumberOfIslandsState} />;
      case "kth-largest-element-in-an-array":
        return <KthLargestViz state={step.state as KthLargestState} />;
      default:
        return <GenericTopicViz state={step.state as GenericTopicState} />;
    }
  };

  const problemForLayout: ProblemDefinition = {
    ...problem,
    solutions: activeApproach.solutions,
    complexity: activeApproach.complexity,
    intuition: activeApproach.intuition ?? problem.intuition,
    codeExplanation: activeApproach.codeExplanation ?? problem.codeExplanation,
    vizSteps: steps,
  };

  return (
    <ProblemLayout
      problem={problemForLayout}
      vizSteps={steps}
      onInputChange={handleInputChange}
      renderViz={renderViz}
      approaches={approaches}
      activeApproachId={activeApproach.id}
      onApproachChange={handleApproachChange}
    />
  );
}
