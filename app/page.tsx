"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getProblemList } from "@/lib/problems";
import { AuthBar } from "@/components/AuthBar";
import { ALL_TOPICS, TOPIC_META, topicColor } from "@/lib/topics";
import type { DSTopic, ProblemListItem } from "@/lib/types";
import {
  highlightTitle,
  matchHintLabel,
  searchProblems,
  suggestProblems,
  type ScoredProblem,
} from "@/lib/problemSearch";

const problems = getProblemList();

type DifficultyFilter = "All" | "Easy" | "Medium" | "Hard";
type TierFilter = "All" | "Interactive" | "Pattern";
type ProgressFilter = "All" | "Not started" | "In progress" | "Done";
type SortKey = "leetcode" | "difficulty" | "title" | "topic" | "last-viewed" | "completion";
type ViewMode = "grid" | "topic" | "difficulty";

type FilterState = {
  query: string;
  difficulty: DifficultyFilter;
  tier: TierFilter;
  progress: ProgressFilter;
  selectedTopics: DSTopic[];
  sort: SortKey;
  viewMode: ViewMode;
};

const STORAGE_KEY = "home-filters-v2";
const DIFFICULTIES: DifficultyFilter[] = ["All", "Easy", "Medium", "Hard"];
const TIERS: TierFilter[] = ["All", "Interactive", "Pattern"];
const PROGRESS: ProgressFilter[] = ["All", "Not started", "In progress", "Done"];
const SORT_KEYS: SortKey[] = ["leetcode", "difficulty", "title", "topic", "last-viewed", "completion"];
const SORT_LABELS: Record<SortKey, string> = {
  leetcode: "LeetCode #",
  difficulty: "Difficulty",
  title: "Title",
  topic: "Topic",
  "last-viewed": "Last viewed",
  completion: "Completion",
};
const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: "grid", label: "Grid" },
  { id: "topic", label: "By topic" },
  { id: "difficulty", label: "By difficulty" },
];

const DEFAULT_STATE: FilterState = {
  query: "",
  difficulty: "All",
  tier: "All",
  progress: "All",
  selectedTopics: [],
  sort: "leetcode",
  viewMode: "grid",
};

const DIFFICULTY_RANK: Record<"Easy" | "Medium" | "Hard", number> = {
  Easy: 0,
  Medium: 1,
  Hard: 2,
};

const ALL_TOPIC_STRINGS = ALL_TOPICS as unknown as string[];
const EXAMPLE_QUERIES = ["two sum", "#215", "heap"] as const;

function isSortKey(v: string): v is SortKey {
  return (SORT_KEYS as string[]).includes(v);
}
function isViewMode(v: string): v is ViewMode {
  return VIEW_MODES.some((m) => m.id === v);
}
function isDifficulty(v: string): v is DifficultyFilter {
  return (DIFFICULTIES as string[]).includes(v);
}
function isTier(v: string): v is TierFilter {
  return (TIERS as string[]).includes(v);
}
function isProgress(v: string): v is ProgressFilter {
  return (PROGRESS as string[]).includes(v);
}
function isDSTopic(v: string): v is DSTopic {
  return ALL_TOPIC_STRINGS.includes(v);
}

function progressBucket(comp: number): Exclude<ProgressFilter, "All"> {
  if (comp >= 1) return "Done";
  if (comp > 0) return "In progress";
  return "Not started";
}

function readProgress(slug: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(`progress-${slug}`);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { stepIndex?: number; total?: number };
    const { stepIndex, total } = parsed;
    if (typeof stepIndex !== "number" || typeof total !== "number") return 0;
    if (total <= 1) return stepIndex > 0 ? 1 : 0;
    if (stepIndex >= total - 1) return 1;
    return stepIndex / (total - 1);
  } catch {
    return 0;
  }
}

function readLastViewed(slug: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(`last-viewed-${slug}`);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

function parseUrlState(): Partial<FilterState> | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  if ([...params.keys()].length === 0) return null;
  const out: Partial<FilterState> = {};
  const q = params.get("q");
  if (q !== null) out.query = q;
  const d = params.get("difficulty");
  if (d && isDifficulty(d)) out.difficulty = d;
  const tier = params.get("tier");
  if (tier === "interactive") out.tier = "Interactive";
  else if (tier === "pattern") out.tier = "Pattern";
  else if (tier && isTier(tier)) out.tier = tier;
  const progress = params.get("progress");
  if (progress === "not-started") out.progress = "Not started";
  else if (progress === "in-progress") out.progress = "In progress";
  else if (progress === "done") out.progress = "Done";
  else if (progress && isProgress(progress)) out.progress = progress;
  const t = params.get("topic");
  if (t) {
    const topics = t.split(",").filter(isDSTopic);
    if (topics.length) out.selectedTopics = topics;
  }
  const s = params.get("sort");
  if (s && isSortKey(s)) out.sort = s;
  const v = params.get("view");
  if (v && isViewMode(v)) out.viewMode = v;
  return out;
}

function buildSearch(state: FilterState): string {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.difficulty !== "All") params.set("difficulty", state.difficulty);
  if (state.tier === "Interactive") params.set("tier", "interactive");
  if (state.tier === "Pattern") params.set("tier", "pattern");
  if (state.progress === "Not started") params.set("progress", "not-started");
  if (state.progress === "In progress") params.set("progress", "in-progress");
  if (state.progress === "Done") params.set("progress", "done");
  if (state.selectedTopics.length) params.set("topic", state.selectedTopics.join(","));
  if (state.sort !== "leetcode") params.set("sort", state.sort);
  if (state.viewMode !== "grid") params.set("view", state.viewMode);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

const PAGE_SIZE = 18;

export default function HomePage() {
  const router = useRouter();
  const [state, setState] = useState<FilterState>(DEFAULT_STATE);
  const [completion, setCompletion] = useState<Record<string, number>>({});
  const [lastViewed, setLastViewed] = useState<Record<string, number>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [page, setPage] = useState(0);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [activeSuggest, setActiveSuggest] = useState(-1);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    let next: FilterState = { ...DEFAULT_STATE };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) next = { ...next, ...(JSON.parse(raw) as Partial<FilterState>) };
    } catch {
      /* ignore corrupt storage */
    }
    const url = parseUrlState();
    if (url) next = { ...next, ...url };
    next.selectedTopics = (next.selectedTopics ?? []).filter(isDSTopic);
    if (!isDifficulty(next.difficulty)) next.difficulty = "All";
    if (!isTier(next.tier ?? "All")) next.tier = "All";
    if (!isProgress(next.progress ?? "All")) next.progress = "All";
    if (!isSortKey(next.sort)) next.sort = "leetcode";
    if (!isViewMode(next.viewMode)) next.viewMode = "grid";
    if (typeof next.query !== "string") next.query = "";
    setState(next);
    if (next.selectedTopics.length) setTopicsOpen(true);

    const comp: Record<string, number> = {};
    const lv: Record<string, number> = {};
    for (const p of problems) {
      comp[p.slug] = readProgress(p.slug);
      lv[p.slug] = readLastViewed(p.slug);
    }
    setCompletion(comp);
    setLastViewed(lv);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota errors */
    }
    const qs = buildSearch(state);
    window.history.replaceState(null, "", `${window.location.pathname}${qs}`);
  }, [state, hydrated]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!searchWrapRef.current?.contains(e.target as Node)) {
        setSuggestOpen(false);
        setActiveSuggest(-1);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const editable =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement)?.isContentEditable;
      if (e.key === "/" && !editable && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        searchRef.current?.focus();
        setSuggestOpen(Boolean(state.query.trim()));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.query]);

  const update = useCallback((patch: Partial<FilterState>) => {
    setState((s) => ({ ...s, ...patch }));
  }, []);

  const toggleTopic = useCallback((t: DSTopic) => {
    setState((s) => {
      const set = new Set(s.selectedTopics);
      if (set.has(t)) set.delete(t);
      else set.add(t);
      return { ...s, selectedTopics: [...set] };
    });
  }, []);

  const setOnlyTopic = useCallback((t: DSTopic) => {
    setState((s) => ({
      ...s,
      selectedTopics: s.selectedTopics.length === 1 && s.selectedTopics[0] === t ? [] : [t],
    }));
    setTopicsOpen(true);
  }, []);

  const clearAll = useCallback(() => {
    setState((s) => ({
      ...s,
      query: "",
      difficulty: "All",
      tier: "All",
      progress: "All",
      selectedTopics: [],
    }));
    setSuggestOpen(false);
    setActiveSuggest(-1);
  }, []);

  const onPillKeyDown = useCallback((e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const len = pillRefs.current.length;
      if (!len) return;
      const next = e.key === "ArrowRight" ? (index + 1) % len : (index - 1 + len) % len;
      pillRefs.current[next]?.focus();
    }
  }, []);

  const facetMatches = useCallback(
    (p: ProblemListItem) => {
      if (state.difficulty !== "All" && p.difficulty !== state.difficulty) return false;
      if (state.tier === "Interactive" && !p.interactive) return false;
      if (state.tier === "Pattern" && p.interactive) return false;
      if (state.progress !== "All") {
        const bucket = progressBucket(completion[p.slug] ?? 0);
        if (bucket !== state.progress) return false;
      }
      if (state.selectedTopics.length && !state.selectedTopics.every((t) => p.topics.includes(t))) {
        return false;
      }
      return true;
    },
    [state.difficulty, state.tier, state.progress, state.selectedTopics, completion],
  );

  const scoredFiltered = useMemo(() => {
    const base = problems.filter(facetMatches);
    const scored = searchProblems(base, state.query);
    const hasQuery = state.query.trim().length > 0;
    if (hasQuery) return scored;

    const list = [...scored];
    list.sort((a, b) => {
      const pa = a.problem;
      const pb = b.problem;
      switch (state.sort) {
        case "difficulty":
          return DIFFICULTY_RANK[pa.difficulty] - DIFFICULTY_RANK[pb.difficulty] || pa.leetcodeId - pb.leetcodeId;
        case "title":
          return pa.title.localeCompare(pb.title) || pa.leetcodeId - pb.leetcodeId;
        case "topic":
          return (pa.topics[0] ?? "").localeCompare(pb.topics[0] ?? "") || pa.title.localeCompare(pb.title);
        case "last-viewed":
          return (lastViewed[pb.slug] ?? 0) - (lastViewed[pa.slug] ?? 0) || pa.leetcodeId - pb.leetcodeId;
        case "completion":
          return (completion[pb.slug] ?? 0) - (completion[pa.slug] ?? 0) || pa.leetcodeId - pb.leetcodeId;
        case "leetcode":
        default:
          return pa.leetcodeId - pb.leetcodeId;
      }
    });
    return list;
  }, [state.query, state.sort, facetMatches, completion, lastViewed]);

  const filtered = useMemo(() => scoredFiltered.map((s) => s.problem), [scoredFiltered]);
  const scoredBySlug = useMemo(() => {
    const m = new Map<string, ScoredProblem<ProblemListItem>>();
    for (const s of scoredFiltered) m.set(s.problem.slug, s);
    return m;
  }, [scoredFiltered]);

  const suggestions = useMemo(() => {
    if (!state.query.trim()) return [];
    const base = problems.filter(facetMatches);
    return suggestProblems(base, state.query, 8);
  }, [state.query, facetMatches]);

  const stats = useMemo(() => {
    const total = problems.length;
    const easy = problems.filter((p) => p.difficulty === "Easy").length;
    const medium = problems.filter((p) => p.difficulty === "Medium").length;
    const hard = problems.filter((p) => p.difficulty === "Hard").length;
    const completed = problems.filter((p) => (completion[p.slug] ?? 0) >= 1).length;
    const interactive = problems.filter((p) => p.interactive).length;
    const pct = total ? Math.round((completed / total) * 100) : 0;
    return { total, easy, medium, hard, completed, interactive, pct };
  }, [completion]);

  const topicCards = useMemo(
    () =>
      ALL_TOPICS.map((t) => {
        const ps = problems.filter((p) => p.topics.includes(t));
        return {
          topic: t,
          count: ps.length,
          slugs: ps.map((p) => p.slug),
          breakdown: {
            Easy: ps.filter((p) => p.difficulty === "Easy").length,
            Medium: ps.filter((p) => p.difficulty === "Medium").length,
            Hard: ps.filter((p) => p.difficulty === "Hard").length,
          },
        };
      }).filter((c) => c.count > 0),
    [],
  );

  const topicRail = useMemo(
    () =>
      ALL_TOPICS.map((t) => {
        const ps = problems.filter((p) => p.topics.includes(t));
        return { topic: t, count: ps.length, slugs: ps.map((p) => p.slug) };
      }).filter((c) => c.count > 0),
    [],
  );

  const selectedTopicCounts = useMemo(() => {
    if (!state.selectedTopics.length) return [];
    const base = problems.filter((p) => {
      if (state.difficulty !== "All" && p.difficulty !== state.difficulty) return false;
      if (state.tier === "Interactive" && !p.interactive) return false;
      if (state.tier === "Pattern" && p.interactive) return false;
      return searchProblems([p], state.query).length > 0;
    });
    return state.selectedTopics.map((t) => ({
      topic: t,
      count: base.filter((p) => p.topics.includes(t)).length,
    }));
  }, [state.query, state.difficulty, state.tier, state.selectedTopics]);

  const hasActiveFilters =
    state.query.trim() !== "" ||
    state.difficulty !== "All" ||
    state.tier !== "All" ||
    state.progress !== "All" ||
    state.selectedTopics.length > 0;

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  useEffect(() => {
    setPage(0);
  }, [state.query, state.difficulty, state.tier, state.progress, state.selectedTopics, state.sort, state.viewMode]);
  useEffect(() => {
    setPage((p) => Math.min(p, pageCount - 1));
  }, [pageCount]);
  const paged = useMemo(
    () => filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    [filtered, page],
  );

  const diffClassFor = (d: "Easy" | "Medium" | "Hard") =>
    d === "Easy" ? "diff-easy" : d === "Medium" ? "diff-medium" : "diff-hard";

  const openSuggestion = useCallback(
    (slug: string) => {
      setSuggestOpen(false);
      setActiveSuggest(-1);
      router.push(`/problems/${slug}`);
    },
    [router],
  );

  const onSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (suggestOpen) {
        setSuggestOpen(false);
        setActiveSuggest(-1);
      } else if (state.query) {
        update({ query: "" });
      } else {
        searchRef.current?.blur();
      }
      return;
    }
    if (!suggestOpen || !suggestions.length) {
      if (e.key === "Enter" && suggestions.length === 0 && filtered.length === 1) {
        e.preventDefault();
        openSuggestion(filtered[0].slug);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggest((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggest((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const pick = suggestions[activeSuggest >= 0 ? activeSuggest : 0];
      if (pick) openSuggestion(pick.problem.slug);
    }
  };

  const SPARK_BARS = 12;
  const renderSparkline = (slugs: string[]) => {
    const vals = slugs.map((s) => completion[s] ?? 0);
    const bars =
      vals.length > SPARK_BARS
        ? Array.from({ length: SPARK_BARS }, (_, i) => {
            const slice = vals.slice(
              Math.floor((i * vals.length) / SPARK_BARS),
              Math.ceil(((i + 1) * vals.length) / SPARK_BARS),
            );
            return slice.reduce((a, b) => a + b, 0) / slice.length;
          })
        : vals;
    return (
      <span className="topic-sparkline" aria-hidden>
        {bars.map((v, i) => (
          <span
            key={i}
            className={`topic-sparkline-bar ${v > 0 ? "filled" : ""}`}
            style={{ height: `${Math.round(30 + v * 70)}%` }}
          />
        ))}
      </span>
    );
  };

  const renderProblem = (p: ProblemListItem) => {
    const comp = completion[p.slug] ?? 0;
    const scored = scoredBySlug.get(p.slug);
    const hint = scored ? matchHintLabel(scored) : null;
    const titleParts = state.query.trim() ? highlightTitle(p.title, state.query) : [{ text: p.title, hit: false }];
    return (
      <li key={p.slug}>
        <Link href={`/problems/${p.slug}`} className="problem-link">
          <span className="problem-num">#{p.leetcodeId}</span>
          <span className="problem-info">
            <span className="problem-name">
              {titleParts.map((part, i) =>
                part.hit ? (
                  <mark key={i} className="search-mark">
                    {part.text}
                  </mark>
                ) : (
                  <span key={i}>{part.text}</span>
                ),
              )}
            </span>
            {hint && <span className="problem-match-hint">{hint}</span>}
            <span className="problem-topic-tags">
              {p.topics.map((t) => (
                <span key={t} className="topic-tag" style={{ color: topicColor(t) }}>
                  {t}
                </span>
              ))}
            </span>
          </span>
          <span className="problem-tail">
            <span
              className={`tier-badge ${p.interactive ? "tier-interactive" : "tier-pattern"}`}
              title={p.interactive ? "Full interactive dry-run" : "Topic pattern visualization"}
            >
              {p.interactive ? "Interactive" : "Pattern"}
            </span>
            {hydrated && comp > 0 && (
              <span className="problem-completion" aria-label={`${Math.round(comp * 100)}% complete`}>
                {comp >= 1 ? "✓" : `${Math.round(comp * 100)}%`}
              </span>
            )}
            <span className={`diff-badge ${diffClassFor(p.difficulty)}`}>{p.difficulty}</span>
          </span>
        </Link>
      </li>
    );
  };

  const pillItems: { id: string; label: string }[] = [
    { id: "All", label: "All" },
    ...ALL_TOPICS.map((t) => ({ id: t, label: t })),
  ];

  const showingFrom = filtered.length === 0 ? 0 : page * PAGE_SIZE + 1;
  const showingTo = Math.min(filtered.length, (page + 1) * PAGE_SIZE);

  return (
    <main className="home">
      <div className="home-atmosphere" aria-hidden />
      <div className="home-layout">
        <aside className="topic-rail" aria-label="Topic navigation">
          <p className="topic-rail-heading">Topics</p>
          {topicRail.map((c) => {
            const active = state.selectedTopics.length === 1 && state.selectedTopics[0] === c.topic;
            const done = hydrated ? c.slugs.filter((s) => (completion[s] ?? 0) >= 1).length : 0;
            return (
              <button
                key={c.topic}
                type="button"
                className={`topic-rail-link ${active ? "active" : ""}`}
                onClick={() => setOnlyTopic(c.topic)}
                style={{ "--rail-accent": topicColor(c.topic) } as CSSProperties}
              >
                <span className="topic-rail-dot" style={{ background: topicColor(c.topic) }} />
                <span className="topic-rail-name">{c.topic}</span>
                <span className="topic-rail-count">
                  {hydrated ? `${done}/${c.count}` : c.count}
                </span>
              </button>
            );
          })}
        </aside>

        <div className="home-content">
          <header className="home-hero">
            <p className="brand">PadhnaThoPadega</p>
            <h1>See the algorithm move.</h1>
            <p className="home-sub">
              {problems.length.toLocaleString()} LeetCode problems — {stats.interactive} with full
              interactive dry-runs, the rest with topic-pattern visualizations and skeleton solutions in
              Java, Python, and C++.
            </p>
            <AuthBar />
          </header>

          <section className="stats-bar" aria-label="Library stats">
            <span className="stat-chip">
              <strong>{stats.total.toLocaleString()}</strong> problems
            </span>
            <span className="stat-chip">
              <strong>{stats.interactive}</strong> Interactive
            </span>
            <span className="stat-chip stat-chip-easy">
              <strong>{stats.easy}</strong> Easy
            </span>
            <span className="stat-chip stat-chip-medium">
              <strong>{stats.medium}</strong> Medium
            </span>
            <span className="stat-chip stat-chip-hard">
              <strong>{stats.hard}</strong> Hard
            </span>
            {hydrated && (
              <span className="stat-chip stat-chip-completion">
                <strong>{stats.pct}%</strong> completed
              </span>
            )}
            {selectedTopicCounts.map((c) => (
              <span key={c.topic} className="stat-chip" style={{ color: topicColor(c.topic) }}>
                <strong>{c.count}</strong> {c.topic}
              </span>
            ))}
          </section>

          <section className="topic-cards" aria-label="Topics">
            {topicCards.map((c) => {
              const active = state.selectedTopics.length === 1 && state.selectedTopics[0] === c.topic;
              return (
                <button
                  key={c.topic}
                  type="button"
                  className={`topic-card ${active ? "active" : ""}`}
                  onClick={() => setOnlyTopic(c.topic)}
                  style={{ "--topic-accent": topicColor(c.topic) } as CSSProperties}
                >
                  <span className="topic-card-name" style={{ color: topicColor(c.topic) }}>
                    {c.topic}
                  </span>
                  <span className="topic-card-count">
                    {c.count} problem{c.count === 1 ? "" : "s"}
                  </span>
                  <span className="topic-card-breakdown">
                    {c.breakdown.Easy > 0 && (
                      <span className="diff-badge diff-easy">{c.breakdown.Easy}E</span>
                    )}
                    {c.breakdown.Medium > 0 && (
                      <span className="diff-badge diff-medium">{c.breakdown.Medium}M</span>
                    )}
                    {c.breakdown.Hard > 0 && (
                      <span className="diff-badge diff-hard">{c.breakdown.Hard}H</span>
                    )}
                  </span>
                  {hydrated && renderSparkline(c.slugs)}
                </button>
              );
            })}
          </section>

          <div className="filter-bar-sticky">
            {/* Always-visible search */}
            <div className="home-search" ref={searchWrapRef}>
              <div className="home-search-field">
                <input
                  ref={searchRef}
                  type="search"
                  placeholder="Search by title, #id, slug, or topic…"
                  value={state.query}
                  onChange={(e) => {
                    update({ query: e.target.value });
                    setSuggestOpen(true);
                    setActiveSuggest(-1);
                  }}
                  onFocus={() => setSuggestOpen(Boolean(state.query.trim()))}
                  onKeyDown={onSearchKeyDown}
                  className="home-search-input"
                  aria-label="Search problems"
                  aria-expanded={suggestOpen && suggestions.length > 0}
                  aria-controls="home-search-suggestions"
                  aria-autocomplete="list"
                  role="combobox"
                />
                <kbd className="home-search-kbd" title="Press / to focus">
                  /
                </kbd>
                {state.query.trim() !== "" && (
                  <button
                    type="button"
                    className="home-search-clear"
                    onClick={() => {
                      update({ query: "" });
                      setSuggestOpen(false);
                      searchRef.current?.focus();
                    }}
                  >
                    Clear
                  </button>
                )}
                {suggestOpen && suggestions.length > 0 && (
                  <ul
                    id="home-search-suggestions"
                    className="home-search-suggestions"
                    role="listbox"
                    aria-label="Search suggestions"
                  >
                    {suggestions.map((s, i) => (
                      <li key={s.problem.slug} role="presentation">
                        <button
                          type="button"
                          role="option"
                          aria-selected={i === activeSuggest}
                          className={`home-suggest-item ${i === activeSuggest ? "active" : ""}`}
                          onMouseEnter={() => setActiveSuggest(i)}
                          onClick={() => openSuggestion(s.problem.slug)}
                        >
                          <span className="home-suggest-id">#{s.problem.leetcodeId}</span>
                          <span className="home-suggest-title">{s.problem.title}</span>
                          <span
                            className={`tier-badge ${s.problem.interactive ? "tier-interactive" : "tier-pattern"}`}
                          >
                            {s.problem.interactive ? "Interactive" : "Pattern"}
                          </span>
                          <span className={`diff-badge ${diffClassFor(s.problem.difficulty)}`}>
                            {s.problem.difficulty}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <p className="home-search-meta" aria-live="polite">
                {filtered.length === 0
                  ? "No matches"
                  : state.viewMode === "grid"
                    ? `Showing ${showingFrom}–${showingTo} of ${filtered.length.toLocaleString()}${
                        pageCount > 1 ? ` · page ${page + 1}/${pageCount}` : ""
                      }`
                    : `${filtered.length.toLocaleString()} problems`}
                {state.query.trim() && (
                  <>
                    {" · "}
                    <button type="button" className="home-search-meta-link" onClick={() => update({ query: "" })}>
                      Clear search
                    </button>
                  </>
                )}
              </p>
            </div>

            {/* Always-visible quick facets */}
            <div className="home-facets" aria-label="Quick filters">
              <div className="filter-pills" role="group" aria-label="Filter by tier">
                {TIERS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`filter-pill ${state.tier === t ? "active" : ""}`}
                    onClick={() => update({ tier: t })}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="filter-pills" role="group" aria-label="Filter by difficulty">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`filter-pill ${state.difficulty === d ? "active" : ""}`}
                    onClick={() => update({ difficulty: d })}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="filter-pills" role="group" aria-label="Filter by progress">
                {PROGRESS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`filter-pill ${state.progress === p ? "active" : ""}`}
                    onClick={() => update({ progress: p })}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="filter-drawer-toggle"
              aria-expanded={drawerOpen}
              aria-controls="home-filter-bar"
              onClick={() => setDrawerOpen((o) => !o)}
            >
              More filters{hasActiveFilters ? " •" : ""}
            </button>

            <div id="home-filter-bar" className={`filter-bar ${drawerOpen ? "open" : ""}`}>
              <button
                type="button"
                className={`topics-toggle ${topicsOpen || state.selectedTopics.length ? "active" : ""}`}
                aria-expanded={topicsOpen}
                onClick={() => setTopicsOpen((o) => !o)}
              >
                Topics{state.selectedTopics.length ? ` (${state.selectedTopics.length})` : ""}
              </button>

              {(topicsOpen || state.selectedTopics.length > 0) && (
                <div className="filter-pills topic-pills topic-pills-scroll" role="group" aria-label="Filter by topic">
                  {pillItems.map((p, i) => {
                    const isActive =
                      p.id === "All"
                        ? state.selectedTopics.length === 0
                        : state.selectedTopics.includes(p.id as DSTopic);
                    return (
                      <button
                        key={p.id}
                        ref={(el) => {
                          pillRefs.current[i] = el;
                        }}
                        type="button"
                        className={`filter-pill ${isActive ? "active" : ""}`}
                        onClick={() =>
                          p.id === "All" ? update({ selectedTopics: [] }) : toggleTopic(p.id as DSTopic)
                        }
                        onKeyDown={(e) => onPillKeyDown(e, i)}
                        style={
                          p.id !== "All" && isActive
                            ? {
                                background: topicColor(p.id as DSTopic),
                                color: "var(--on-accent)",
                                borderColor: "transparent",
                              }
                            : p.id !== "All"
                              ? { color: topicColor(p.id as DSTopic) }
                              : undefined
                        }
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <label className="sort-select-label">
                <span className="sort-select-label-text">Sort</span>
                <select
                  className="sort-select"
                  value={state.sort}
                  onChange={(e) => update({ sort: e.target.value as SortKey })}
                  aria-label="Sort problems"
                  disabled={state.query.trim().length > 0}
                  title={state.query.trim() ? "Relevance sort while searching" : undefined}
                >
                  {SORT_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {SORT_LABELS[k]}
                    </option>
                  ))}
                </select>
              </label>

              <div className="view-switcher" role="group" aria-label="View mode">
                {VIEW_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`filter-pill ${state.viewMode === m.id ? "active" : ""}`}
                    onClick={() => update({ viewMode: m.id })}
                    aria-pressed={state.viewMode === m.id}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <div className="active-chips" aria-label="Active filters">
                  {state.selectedTopics.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="active-chip"
                      style={{ color: topicColor(t) }}
                      onClick={() => toggleTopic(t)}
                    >
                      {t} ✕
                    </button>
                  ))}
                  {state.difficulty !== "All" && (
                    <button
                      type="button"
                      className="active-chip"
                      onClick={() => update({ difficulty: "All" })}
                    >
                      {state.difficulty} ✕
                    </button>
                  )}
                  {state.tier !== "All" && (
                    <button type="button" className="active-chip" onClick={() => update({ tier: "All" })}>
                      {state.tier} ✕
                    </button>
                  )}
                  {state.progress !== "All" && (
                    <button type="button" className="active-chip" onClick={() => update({ progress: "All" })}>
                      {state.progress} ✕
                    </button>
                  )}
                  {state.query.trim() !== "" && (
                    <button type="button" className="active-chip" onClick={() => update({ query: "" })}>
                      “{state.query.trim()}” ✕
                    </button>
                  )}
                  <button type="button" className="active-chip active-chip-clear" onClick={clearAll}>
                    Clear all
                  </button>
                </div>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="no-results">
              <p>No problems match your search or filters.</p>
              <div className="no-results-examples">
                Try{" "}
                {EXAMPLE_QUERIES.map((q, i) => (
                  <span key={q}>
                    {i > 0 && ", "}
                    <button
                      type="button"
                      className="home-search-meta-link"
                      onClick={() => {
                        update({ query: q, difficulty: "All", tier: "All", progress: "All", selectedTopics: [] });
                        searchRef.current?.focus();
                      }}
                    >
                      {q}
                    </button>
                  </span>
                ))}
              </div>
              <button type="button" className="viz-btn" onClick={clearAll}>
                Clear filters
              </button>
            </div>
          ) : state.viewMode === "grid" ? (
            <>
              <ul className="problem-grid">{paged.map(renderProblem)}</ul>
              {pageCount > 1 && (
                <nav className="pagination" aria-label="Problem pages">
                  <button
                    type="button"
                    className="page-btn"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    aria-label="Previous page"
                  >
                    ‹
                  </button>
                  {(() => {
                    const win = 2;
                    const pages = new Set<number>();
                    pages.add(0);
                    pages.add(pageCount - 1);
                    for (let i = page - win; i <= page + win; i++) {
                      if (i >= 0 && i < pageCount) pages.add(i);
                    }
                    const sorted = [...pages].sort((a, b) => a - b);
                    const nodes: ReactNode[] = [];
                    let prev = -1;
                    for (const i of sorted) {
                      if (prev >= 0 && i - prev > 1) {
                        nodes.push(
                          <span key={`gap-${i}`} className="page-ellipsis" aria-hidden>
                            …
                          </span>,
                        );
                      }
                      nodes.push(
                        <button
                          key={i}
                          type="button"
                          className={`page-btn ${i === page ? "active" : ""}`}
                          onClick={() => setPage(i)}
                          aria-current={i === page ? "page" : undefined}
                        >
                          {i + 1}
                        </button>,
                      );
                      prev = i;
                    }
                    return nodes;
                  })()}
                  <span className="page-meta">
                    {page + 1} / {pageCount}
                  </span>
                  <button
                    type="button"
                    className="page-btn"
                    onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                    disabled={page >= pageCount - 1}
                    aria-label="Next page"
                  >
                    ›
                  </button>
                </nav>
              )}
            </>
          ) : state.viewMode === "topic" ? (
            <div className="grouped-view">
              {ALL_TOPICS.map((t) => {
                const ps = filtered.filter((p) => p.topics.includes(t));
                if (!ps.length) return null;
                const shown = ps.slice(0, 24);
                return (
                  <section key={t} className="topic-section">
                    <h2 className="topic-section-heading" style={{ color: topicColor(t) }}>
                      <span className="topic-section-dot" style={{ background: topicColor(t) }} />
                      {t}
                      <span className="topic-section-count">{ps.length}</span>
                    </h2>
                    <ul className="problem-grid">{shown.map(renderProblem)}</ul>
                    {ps.length > shown.length && (
                      <p className="topic-section-more">
                        Showing {shown.length} of {ps.length}. Switch to Grid view and filter by this topic
                        to browse all.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="grouped-view">
              {(["Easy", "Medium", "Hard"] as const).map((d) => {
                const ps = filtered.filter((p) => p.difficulty === d);
                if (!ps.length) return null;
                const shown = ps.slice(0, 24);
                return (
                  <section key={d} className="topic-section">
                    <h2 className="topic-section-heading">
                      {d}
                      <span className="topic-section-count">{ps.length}</span>
                    </h2>
                    <ul className="problem-grid">{shown.map(renderProblem)}</ul>
                    {ps.length > shown.length && (
                      <p className="topic-section-more">
                        Showing {shown.length} of {ps.length}. Switch to Grid view to paginate the full list.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          )}

          <details className="fold-section" style={{ marginTop: "2.5rem" }}>
            <summary>Topic glossary</summary>
            <div className="fold-body">
              <ul className="topic-glossary">
                {ALL_TOPICS.map((t) => (
                  <li key={t} className="topic-glossary-item">
                    <span className="topic-glossary-dot" style={{ background: topicColor(t) }} />
                    <span className="topic-glossary-name" style={{ color: topicColor(t) }}>
                      {t}
                    </span>
                    <span className="topic-glossary-blurb">{TOPIC_META[t].blurb}</span>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </div>
      </div>
    </main>
  );
}
