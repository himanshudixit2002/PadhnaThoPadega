"use client";

import {
  ArrayTrack,
  CallStackPanel,
  DPGrid,
  GraphCanvas,
  GridMatrix,
  HashMapBuckets,
  IntervalTimeline,
  LinkedListRail,
  QueueRail,
  StackColumn,
  TreeCanvas,
} from "@/components/viz/primitives";
import { OpFlourish } from "@/components/viz/OpFlourish";
import type { GenericTopicState } from "@/lib/problems/generic/buildGenericProblem";
import { primaryTopic } from "@/lib/catalogTags";

const TOPIC_VAR: Record<string, string> = {
  Array: "var(--topic-array)",
  String: "var(--topic-string)",
  "Two Pointers": "var(--topic-two-pointers)",
  "Sliding Window": "var(--topic-sliding-window)",
  Sorting: "var(--topic-sorting)",
  Greedy: "var(--topic-greedy)",
  "Bit Manipulation": "var(--topic-bit-manipulation)",
  Math: "var(--topic-math)",
  "Hash Map": "var(--topic-hash-map)",
  Stack: "var(--topic-stack)",
  Queue: "var(--topic-queue)",
  BFS: "var(--topic-bfs)",
  "Linked List": "var(--topic-linked-list)",
  Tree: "var(--topic-tree)",
  BST: "var(--topic-bst)",
  Heap: "var(--topic-heap)",
  Trie: "var(--topic-trie)",
  DFS: "var(--topic-dfs)",
  Recursion: "var(--topic-recursion)",
  Backtracking: "var(--topic-backtracking)",
  Graph: "var(--topic-graph)",
  "Union-Find": "var(--topic-union-find)",
  DP: "var(--topic-dp)",
  Intervals: "var(--topic-intervals)",
};

type GenericTopicVizProps = {
  state: GenericTopicState;
  op?: string;
  stepId?: string;
  done?: boolean;
};

export function GenericTopicViz({ state, op, stepId = "" }: GenericTopicVizProps) {
  const topic = state.topic || primaryTopic([]);
  const topicColor = TOPIC_VAR[topic] ?? "var(--accent)";
  const done = state.phase === "done";

  return (
    <div
      className="generic-topic-viz"
      aria-label={`${topic} pattern visualization`}
      style={{ ["--topic-accent" as string]: topicColor }}
    >
      <p className="generic-topic-label">
        <span className="generic-topic-badge">{topic}</span>
        <span className="generic-topic-name">pattern visualization</span>
      </p>

      <div className="generic-topic-stage">
        {(topic === "Array" ||
          topic === "String" ||
          topic === "Two Pointers" ||
          topic === "Sliding Window" ||
          topic === "Sorting" ||
          topic === "Greedy" ||
          topic === "Bit Manipulation" ||
          topic === "Math") &&
          state.values.length > 0 &&
          !state.gridCells.length && (
            <ArrayTrack
              values={state.values}
              current={state.current}
              visited={state.visited}
              found={state.found}
              window={state.window}
              pointers={state.pointers}
              idleWave
            />
          )}

        {topic === "Hash Map" && (
          <div className="generic-topic-stack">
            {state.values.length > 0 && (
              <ArrayTrack values={state.values} current={state.current} visited={state.visited} found={state.found} />
            )}
            <HashMapBuckets
              buckets={state.buckets}
              probeKey={state.probeKey}
              putKey={state.putKey}
              hitKey={state.hitKey}
            />
          </div>
        )}

        {topic === "Stack" && (
          <div className="generic-topic-stack">
            {state.values.length > 0 && (
              <ArrayTrack values={state.values} current={state.current} visited={state.visited} />
            )}
            <StackColumn items={state.stack} markTop label="stack" />
          </div>
        )}

        {(topic === "Queue" || topic === "BFS") && (
          <div className="generic-topic-stack">
            <QueueRail items={state.queue} markFront />
            {state.graphNodes.length > 0 && (
              <GraphCanvas
                nodes={state.graphNodes}
                edges={state.graphEdges}
                currentId={state.graphCurrent}
                visitedIds={state.graphVisited}
                frontierIds={state.graphFrontier}
              />
            )}
          </div>
        )}

        {topic === "Linked List" && (
          <LinkedListRail
            nodes={state.listNodes}
            activeIds={state.listActive}
            pointers={state.listPointers}
            showNull
          />
        )}

        {(topic === "Tree" || topic === "BST" || topic === "Heap" || topic === "Trie") &&
          state.treeNodes.length > 0 && (
            <TreeCanvas
              nodes={state.treeNodes}
              edges={state.treeEdges}
              currentId={state.treeCurrent}
              visitedIds={state.treeVisited}
            />
          )}

        {(topic === "DFS" || topic === "Recursion" || topic === "Backtracking") && (
          <div className="generic-topic-stack">
            {state.treeNodes.length > 0 && (
              <TreeCanvas
                nodes={state.treeNodes}
                edges={state.treeEdges}
                currentId={state.treeCurrent}
                visitedIds={state.treeVisited}
              />
            )}
            <CallStackPanel frames={state.callFrames} activeId={state.callActive} />
          </div>
        )}

        {(topic === "Graph" || topic === "Union-Find") && state.graphNodes.length > 0 && (
          <GraphCanvas
            nodes={state.graphNodes}
            edges={state.graphEdges}
            currentId={state.graphCurrent}
            visitedIds={state.graphVisited}
            frontierIds={state.graphFrontier}
          />
        )}

        {topic === "DP" && state.dpValues.length > 0 && (
          <DPGrid values={state.dpValues} current={state.dpCurrent} answer={state.dpAnswer} />
        )}

        {topic === "Intervals" && state.intervals.length > 0 && (
          <IntervalTimeline intervals={state.intervals} />
        )}

        {state.gridCells.length > 0 && (
          <GridMatrix cells={state.gridCells} current={state.gridCurrent} />
        )}

        {/* Op-tone flourish overlay: fires once per step over the active region */}
        <OpFlourish op={op} stepId={stepId} done={done} className="generic-topic-flourish" />
      </div>
    </div>
  );
}
