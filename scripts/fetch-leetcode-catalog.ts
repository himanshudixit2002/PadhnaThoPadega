/**
 * Fetches the public LeetCode problem list and writes data/leetcode-catalog.json.
 * Usage: pnpm catalog:fetch
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mapLeetCodeTags } from "../lib/catalogTags";

const SOURCE = "https://leetcode-api-pied.vercel.app/problems";

type RawProblem = {
  frontend_id?: string | number;
  id?: string | number;
  title: string;
  title_slug: string;
  difficulty: string;
  paid_only?: boolean;
  topic_tags?: string[];
};

async function main() {
  console.log(`Fetching ${SOURCE} …`);
  const res = await fetch(SOURCE);
  if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
  const raw = (await res.json()) as RawProblem[];
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error("Unexpected response: expected a non-empty array");
  }

  const seen = new Set<string>();
  const catalog = [];
  for (const p of raw) {
    const slug = p.title_slug?.trim();
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    const id = Number(p.frontend_id ?? p.id);
    if (!Number.isFinite(id)) continue;
    const difficulty = p.difficulty;
    if (difficulty !== "Easy" && difficulty !== "Medium" && difficulty !== "Hard") continue;

    catalog.push({
      leetcodeId: id,
      slug,
      title: p.title,
      difficulty,
      topics: mapLeetCodeTags(p.topic_tags ?? []),
      paidOnly: Boolean(p.paid_only),
    });
  }

  catalog.sort((a, b) => a.leetcodeId - b.leetcodeId);

  const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "leetcode-catalog.json");
  writeFileSync(outPath, JSON.stringify(catalog));
  console.log(`Wrote ${catalog.length} problems → ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
