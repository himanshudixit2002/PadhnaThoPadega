import catalogJson from "@/data/leetcode-catalog.json";
import type { CatalogProblem, Difficulty, DSTopic, ProblemListItem } from "@/lib/types";
import { primaryTopic } from "@/lib/catalogTags";

type RawEntry = {
  leetcodeId: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topics: DSTopic[];
  paidOnly?: boolean;
  statement?: string;
};

const catalog: CatalogProblem[] = (catalogJson as RawEntry[]).map((e) => ({
  leetcodeId: e.leetcodeId,
  slug: e.slug,
  title: e.title,
  difficulty: e.difficulty,
  topics: e.topics ?? [],
  paidOnly: e.paidOnly,
  statement: e.statement,
}));

const bySlug = new Map(catalog.map((p) => [p.slug, p]));

export function getCatalogProblems(): CatalogProblem[] {
  return catalog;
}

export function getCatalogEntry(slug: string): CatalogProblem | undefined {
  return bySlug.get(slug);
}

export function getCatalogSlugs(): string[] {
  return catalog.map((p) => p.slug);
}

export { primaryTopic };

/** Merge catalog with interactive slugs for the home list. Prefer interactive when ids collide. */
export function buildProblemList(
  interactiveSlugs: Set<string>,
  interactiveExtras: CatalogProblem[] = [],
): ProblemListItem[] {
  const bySlug = new Map<string, ProblemListItem>();
  for (const p of catalog) {
    bySlug.set(p.slug, {
      ...p,
      interactive: interactiveSlugs.has(p.slug),
    });
  }
  for (const p of interactiveExtras) {
    // Drop catalog rows with the same leetcodeId (slug mismatch aliases).
    for (const [slug, row] of [...bySlug.entries()]) {
      if (row.leetcodeId === p.leetcodeId && slug !== p.slug) bySlug.delete(slug);
    }
    bySlug.set(p.slug, { ...p, interactive: true });
  }
  // Also mark any catalog rows whose slug is interactive.
  for (const [slug, row] of bySlug.entries()) {
    if (interactiveSlugs.has(slug) && !row.interactive) {
      bySlug.set(slug, { ...row, interactive: true });
    }
  }
  return [...bySlug.values()].sort((a, b) => a.leetcodeId - b.leetcodeId);
}
