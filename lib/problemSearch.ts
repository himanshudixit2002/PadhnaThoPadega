import type { ProblemListItem } from "@/lib/types";

export type SearchableProblem = Pick<
  ProblemListItem,
  "leetcodeId" | "slug" | "title" | "topics" | "interactive" | "difficulty"
>;

export type MatchHint = "id" | "title" | "slug" | "topic" | null;

export type ScoredProblem<T extends SearchableProblem = SearchableProblem> = {
  problem: T;
  score: number;
  hint: MatchHint;
  matchedTopic?: string;
};

/** Split query into lowercase tokens; strip leading # from id-like tokens. */
export function tokenizeQuery(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => (t.startsWith("#") ? t.slice(1) : t))
    .filter(Boolean);
}

function tokenHits(
  token: string,
  p: SearchableProblem,
): { hit: boolean; where: MatchHint; topic?: string } {
  const idStr = String(p.leetcodeId);
  const title = p.title.toLowerCase();
  const slug = p.slug.toLowerCase();

  if (/^\d+$/.test(token) && idStr === token) {
    return { hit: true, where: "id" };
  }
  if (/^\d+$/.test(token) && idStr.includes(token)) {
    return { hit: true, where: "id" };
  }
  if (title.includes(token)) {
    return { hit: true, where: "title" };
  }
  if (slug.includes(token) || slug.replace(/-/g, " ").includes(token)) {
    return { hit: true, where: "slug" };
  }
  const topic = p.topics.find((t) => t.toLowerCase().includes(token));
  if (topic) {
    return { hit: true, where: "topic", topic };
  }
  return { hit: false, where: null };
}

function scoreMatch(p: SearchableProblem, tokens: string[]): ScoredProblem | null {
  if (tokens.length === 0) {
    return { problem: p, score: 0, hint: null };
  }

  let score = 0;
  let bestHint: MatchHint = null;
  let matchedTopic: string | undefined;
  const title = p.title.toLowerCase();
  const idStr = String(p.leetcodeId);

  for (const token of tokens) {
    const { hit, where, topic } = tokenHits(token, p);
    if (!hit) return null;

    if (where === "id" && idStr === token) score += 1000;
    else if (where === "id") score += 400;
    else if (where === "title") {
      if (title.startsWith(token)) score += 300;
      else score += 200;
    } else if (where === "slug") score += 120;
    else if (where === "topic") {
      score += 80;
      matchedTopic = topic;
    }

    const rank: Record<NonNullable<MatchHint>, number> = {
      id: 4,
      title: 3,
      slug: 2,
      topic: 1,
    };
    if (where && (!bestHint || rank[where] > rank[bestHint])) {
      bestHint = where;
    }
  }

  // Bonus: all tokens appear in the title
  if (tokens.every((t) => title.includes(t))) score += 150;
  // Exact full-query title start
  const joined = tokens.join(" ");
  if (title.startsWith(joined)) score += 200;
  if (p.interactive) score += 50;

  return { problem: p, score, hint: bestHint, matchedTopic };
}

/** Filter + score problems for a query. Empty query returns all with score 0. */
export function searchProblems<T extends SearchableProblem>(
  list: T[],
  query: string,
): ScoredProblem<T>[] {
  const tokens = tokenizeQuery(query);
  const out: ScoredProblem<T>[] = [];
  for (const p of list) {
    const scored = scoreMatch(p, tokens);
    if (scored) out.push(scored as ScoredProblem<T>);
  }
  if (tokens.length > 0) {
    out.sort(
      (a, b) =>
        b.score - a.score ||
        a.problem.leetcodeId - b.problem.leetcodeId,
    );
  }
  return out;
}

/** Top-N suggestions for the dropdown. */
export function suggestProblems<T extends SearchableProblem>(
  list: T[],
  query: string,
  limit = 8,
): ScoredProblem<T>[] {
  if (!tokenizeQuery(query).length) return [];
  return searchProblems(list, query).slice(0, limit);
}

/** Highlight case-insensitive substrings from tokens in text. */
export function highlightTitle(title: string, query: string): { text: string; hit: boolean }[] {
  const tokens = tokenizeQuery(query).filter((t) => !/^\d+$/.test(t) || title.toLowerCase().includes(t));
  if (!tokens.length) return [{ text: title, hit: false }];

  // Build regex of unique tokens (escape special chars), longest first
  const unique = [...new Set(tokens)].sort((a, b) => b.length - a.length);
  const escaped = unique.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!escaped.length) return [{ text: title, hit: false }];
  const re = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = title.split(re);
  return parts.filter(Boolean).map((part) => ({
    text: part,
    hit: unique.some((t) => part.toLowerCase() === t),
  }));
}

export function matchHintLabel(scored: ScoredProblem): string | null {
  if (!scored.hint) return null;
  switch (scored.hint) {
    case "id":
      return `Matched #${scored.problem.leetcodeId}`;
    case "slug":
      return `Matched slug`;
    case "topic":
      return scored.matchedTopic ? `Matched topic · ${scored.matchedTopic}` : "Matched topic";
    case "title":
      return null;
    default:
      return null;
  }
}
