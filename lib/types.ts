export type Language = "java" | "python" | "cpp";

export type Difficulty = "Easy" | "Medium" | "Hard";

export type DSTopic =
  | "Array"
  | "Hash Map"
  | "Stack"
  | "Queue"
  | "Tree"
  | "BST"
  | "Heap"
  | "Graph"
  | "DP"
  | "Two Pointers"
  | "Sliding Window"
  | "Intervals"
  | "Sorting"
  | "Greedy"
  | "Recursion"
  | "Backtracking"
  | "String"
  | "Linked List"
  | "Trie"
  | "Union-Find"
  | "Bit Manipulation"
  | "Math"
  | "BFS"
  | "DFS";

export type WatchTone = "neutral" | "accent" | "success" | "danger" | "muted";

export type WatchVar = {
  name: string;
  value: string;
  tone?: WatchTone;
};

export type VizStep<TState = unknown> = {
  id: string;
  caption: string;
  op?: string;
  highlightLines?: Partial<Record<Language, number[]>>;
  watches?: WatchVar[];
  state: TState;
};

/** One named way to solve a problem (dry-run + code skeletons). */
export type ProblemApproach<TInput = unknown, TState = unknown> = {
  id: string;
  label: string;
  summary: string;
  complexity: { time: string; space: string };
  solutions: Record<Language, string>;
  codeExplanation?: string;
  intuition?: string;
  /** Tier A custom dry-run vs topic-pattern viz. */
  kind: "interactive" | "pattern";
  /** For pattern approaches — drives GenericTopicViz. */
  topic?: DSTopic;
  /** Present on server; stripped before RSC → client. */
  generateSteps?: (input: TInput) => VizStep<TState>[];
  vizSteps: VizStep<TState>[];
};

export type ProblemMeta<TInput = unknown, TState = unknown> = {
  slug: string;
  title: string;
  difficulty: Difficulty;
  topics: DSTopic[];
  leetcodeId: number;
  statement: string;
  intuition: string;
  complexity: {
    time: string;
    space: string;
  };
  codeExplanation: string;
  solutions: Record<Language, string>;
  exampleInput: string;
  defaultInput: TInput;
  generateSteps: (input: TInput) => VizStep<TState>[];
  inputSchema?: InputSchema<TInput>;
  vizSteps: VizStep<TState>[];
  /** Named solution approaches (≥1). First is the default. */
  approaches?: ProblemApproach<TInput, TState>[];
  defaultApproachId?: string;
};

export type FieldType = "number" | "number[]" | "string" | "intervals";

export type InputSchema<TInput> = {
  fields: {
    key: keyof TInput & string;
    label: string;
    type: FieldType;
    min?: number;
    max?: number;
  }[];
};

export type ProblemDefinition<TInput = unknown, TState = unknown> = {
  [K in keyof ProblemMeta<TInput, TState>]: K extends "generateSteps"
    ? (input: TInput) => VizStep<TState>[]
    : K extends "vizSteps"
      ? VizStep<TState>[]
      : ProblemMeta<TInput, TState>[K];
} & {
  /** Tier A = custom dry-run; Tier B = catalog + topic-generic viz. */
  interactive?: boolean;
};

/** Lightweight catalog entry (Tier B metadata; also used on the home list). */
export type CatalogProblem = {
  leetcodeId: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topics: DSTopic[];
  paidOnly?: boolean;
  statement?: string;
};

/** Home / listing row — catalog fields plus interactive badge. */
export type ProblemListItem = CatalogProblem & {
  interactive: boolean;
};
