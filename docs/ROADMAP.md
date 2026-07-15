# PadhnaThoPadega — 500-Item Improvement Roadmap

A categorized backlog of 500 big improvements. The home-page & navigation cluster (Section 1) is the most concrete and highest priority — it implements topic-level + difficulty-level filtering and the surrounding UX the user asked for. DS-topic taxonomy: Array, Hash Map, Stack, Queue, Tree, BST, Heap, Graph, DP, Two Pointers, Sliding Window, Intervals, Sorting, Greedy, Recursion, Backtracking, String, Linked List, Trie, Union-Find, Bit Manipulation, Math, BFS, DFS.

Priority tags: **P0** = do first, **P1** = next, **P2** = later.

Counts: 60 + 60 + 50 + 40 + 40 + 40 + 40 + 35 + 35 + 40 + 30 + 30 = **500**.

---

## 1. Home page & navigation (60) — P0

Files touched in a future pass: `lib/types.ts`, `lib/problems/*.ts`, `lib/problems/index.ts`, `app/page.tsx`, `app/globals.css`, new `lib/topics.ts`.

1. Add `topics: DSTopic[]` field to `ProblemMeta` in `lib/types.ts`.
2. Define `DSTopic` union type (Array, Hash Map, Stack, Queue, Tree, BST, Heap, Graph, DP, Two Pointers, Sliding Window, Intervals, Sorting, Greedy, Recursion, Backtracking, String, Linked List, Trie, Union-Find, Bit Manipulation, Math, BFS, DFS).
3. Tag Two Sum → Array + Hash Map + Two Pointers.
4. Tag Valid Parentheses → Stack + String.
5. Tag Binary Tree Level Order → Tree + BFS.
6. Tag Merge Intervals → Intervals + Sorting.
7. Tag Climbing Stairs → DP + Math.
8. Topic-level filter row (pill buttons: All + each topic).
9. Multi-select topic filter.
10. AND/OR toggle for topic filter.
11. Combine topic filter with existing difficulty filter (AND logic).
12. Topic-grouped view: group problem grid by topic with section headings.
13. Per-topic count badge in section headings.
14. Difficulty-grouped view toggle (group by Easy/Medium/Hard).
15. View-mode switcher: Grid / Topic-grouped / Difficulty-grouped / List.
16. Sort dropdown: by LeetCode #.
17. Sort: by difficulty (Easy → Hard).
18. Sort: by title alphabetical.
19. Sort: by topic.
20. Sort: by last-viewed (recency).
21. Sort: by completion status.
22. Stats bar: total problems.
23. Stats: count per difficulty.
24. Stats: count per topic.
25. Stats: overall completion %.
26. Topic cards landing strip: count + difficulty breakdown per topic.
27. Topic card cover color per topic.
28. Topic card click → filters grid to that topic.
29. Persist filter state in `localStorage`.
30. Sync filter state to URL query params (`?topic=dp&difficulty=Medium`).
31. Parse URL params on load to restore filters.
32. Shareable filtered URL.
33. Sticky filter bar.
34. Active-filter chips above results.
35. "Clear all" filters button.
36. Search by topic name.
37. Search by title/id/slug + topic (unified).
38. Fuzzy search.
39. Search keyboard shortcut (`/` focuses search).
40. Search result count display.
41. Skeleton loading state for grid.
42. Empty-state per topic ("No Easy DP problems yet").
43. Empty-state illustration + CTA to reset filters.
44. Keyboard navigation across topic pills (←/→).
45. Keyboard navigation across difficulty pills.
46. "Continue where you left off" card (last-viewed problem + step).
47. Recommended-next card based on topic progression.
48. Problem card shows topic tags.
49. Problem card shows completion checkmark.
50. Problem card shows progress bar (steps completed).
51. Problem card hover preview (first step thumbnail).
52. Problem card difficulty color stripe.
53. Problem card LeetCode # badge.
54. Responsive grid (1/2/3/4 columns by breakpoint).
55. Filters collapse into drawer on mobile.
56. Drawer with apply/reset buttons.
57. Filter toggle button on mobile (FAB).
58. Breadcrumb: Home / Topic / Difficulty.
59. Recently visited problems rail.
60. Bookmarked problems rail.

## 2. Visualizations & animations (60) — P1

1. Linked list visualization (singly + doubly).
2. Heap visualization (min/max heap tree).
3. Graph visualization (nodes/edges, directed/undirected).
4. Trie visualization.
5. Union-Find / DSU visualization.
6. BST visualization.
7. Queue visualization.
8. Deque visualization.
9. Priority queue visualization.
10. String builder visualization.
11. Sliding window visualization.
12. Two pointers visualization (generalized).
13. Monotonic stack visualization.
14. Backtracking decision-tree visualization.
15. Recursion call-stack visualization.
16. Bit manipulation bit-grid visualization.
17. Matrix / 2D array visualization.
18. Sorting algorithm visualizations (bubble/quick/merge/heap).
19. Partition step viz (quickselect/quickSort).
20. Merge step viz.
21. DP table fill animation (generalized).
22. Memoization cache viz.
23. Tabulation vs memoization side-by-side.
24. BFS layer animation (generalized).
25. DFS stack animation.
26. Topological sort viz.
27. Dijkstra viz with distances.
28. A* viz.
29. Union-by-rank animation.
30. Path compression animation.
31. Amortized analysis counter.
32. 3D data-structure mode (three.js).
33. Physics mode toggle (gravity/magnet/spring on cells).
34. Particle effects on success.
35. Confetti on problem completion.
36. Screen shake on error.
37. Zoom/pan controls on viz canvas.
38. Minimap for large structures.
39. SVG export of current viz frame.
40. PNG download of viz.
41. GIF export of dry run.
42. Replay-from-start button.
43. Speed-per-step (slow on complex steps).
44. Step annotations (sticky notes on viz).
45. Color-blind safe palette toggle.
46. High-contrast viz toggle.
47. Cell value edit during dry run.
48. Hover tooltip on viz elements.
49. Click-to-inspect viz element.
50. Highlight related elements on hover.
51. Animate pointer movement along array.
52. Animate hash collisions (probing).
53. Animate tree rotations.
54. Animate heap sift-up / sift-down.
55. Optional sound effects on operations.
56. Haptic feedback on mobile.
57. Reduced-motion-respecting animations.
58. Frame-by-frame scrubbing with preview.
59. Loop a sub-range of steps.
60. Bookmark a step with annotation.

## 3. Pedagogy & learning aids (50) — P1

1. Big-O complexity calculator per solution.
2. Big-O visualizer (n vs ops curve).
3. Pattern matcher: suggest pattern from problem.
4. "Explain this step" inline LLM prompt.
5. Step narration text-to-speech.
6. Flashcards per problem.
7. Spaced repetition scheduler.
8. Prerequisite graph between problems.
9. Learning path / course mode.
10. Concept glossary (hash map, DP, etc.).
11. Inline term definitions (tooltips).
12. Complexity cheat sheet panel.
13. "Why this approach" essay per problem.
14. Brute-force vs optimal comparison.
15. Alternative solutions showcase.
16. Trade-off discussion (time/space/simplicity).
17. Edge case callouts.
18. Common pitfalls section.
19. Interview tips per problem.
20. Real-world analogy per problem.
21. Difficulty ramp within a topic.
22. "Have you understood?" check after dry run.
23. Summarize key insight at end.
24. Glossary search.
25. Pattern library page.
26. Topic intro article per topic.
27. Animated complexity comparison.
28. Visual proof of correctness.
29. Invariant highlighting during dry run.
30. Loop invariant annotation.
31. Recursion tree depth indicator.
32. Memo vs no-memo comparison viz.
33. Test-case reasoning walkthrough.
34. Dry-run-of-wrong-answer example.
35. Hint system (3 escalating hints).
36. "Show me the next step" pedagogical mode.
37. Beginner/intermediate/advanced explanation tracks.
38. Reading time estimate per problem.
39. Prerequisite checker before starting.
40. Knowledge check quiz at topic end.
41. Concept map visualization.
42. Searchable problem archive by concept.
43. "Mark as understood" per step.
44. Confidence rating after problem.
45. Learning streak per topic.
46. Topic mastery score.
47. Weak-area recommender.
48. Print-friendly problem sheet.
49. PDF export of problem + solution.
50. Embeddable problem widget.

## 4. Code & multi-language tooling (40) — P1

1. Line-level explanation tooltips in code.
2. Monaco editor upgrade for code panels.
3. Run code in sandbox (WebContainers / judge0).
4. Complexity annotations as code comments.
5. Refactor suggestion panel.
6. Per-solution complexity metadata.
7. Syntax theme picker.
8. Font size control for code.
9. Line numbers toggle.
10. Word wrap toggle.
11. Minimap in code panel.
12. Copy-per-block buttons.
13. Diff between language solutions.
14. Diff between optimal and brute force.
15. Inline test harness in code.
16. Custom test case runner.
17. Expected vs actual output diff.
18. Stdin/stdout console for runs.
19. Compile error display.
20. Runtime error display with stack trace.
21. Memory usage per run.
22. Time per run.
23. Timeout handling.
24. Language-specific keyboard help.
25. Java/Python/C++ feature parity check.
26. Add JavaScript/TypeScript solutions.
27. Add Go solutions.
28. Add Rust solutions.
29. Add Kotlin solutions.
30. Add C solutions.
31. Solution template (skeleton) mode.
32. Fill-in-the-blank code exercises.
33. Syntax error highlighting.
34. Auto-indent.
35. Bracket matching.
36. Code folding.
37. Multi-cursor edit.
38. Search within code.
39. Jump-to-definition within solutions.
40. Export solution as file.

## 5. Quiz, practice & test runner (40) — P1

1. Problem-specific quiz generation from steps.
2. "What is the value of X after step N" quizzes.
3. "Which line executes next" quizzes.
4. "What is the complexity" quizzes.
5. Timed quiz mode.
6. Quiz streak counter.
7. Wrong-answer explanations.
8. Quiz score history.
9. Quiz per topic.
10. Quiz per difficulty.
11. Mixed-topic quiz.
12. Daily quiz.
13. Quiz difficulty levels.
14. Multiple-choice + free-response.
15. Code-tracing quiz (type the output).
16. Bug-spotting quiz (find the error).
17. Complexity-estimation quiz.
18. Pattern-recognition quiz.
19. Hint cost in quiz (reduces score).
20. Quiz review mode.
21. Export quiz results.
22. Custom test runner UI.
23. Add/remove test cases.
24. Test case editor.
25. Run all tests button.
26. Per-test pass/fail badges.
27. Test coverage indicator.
28. Generate tests from problem.
29. Compare outputs across languages.
30. Performance benchmark tests.
31. Stress test with random inputs.
32. Edge case auto-generation.
33. Test history.
34. Flaky test detection.
35. Mock input presets.
36. Batch run with multiple inputs.
37. Test report export.
38. Integration with CI test runner.
39. Visual test (assert viz state at step).
40. Property-based testing.

## 6. Gamification & progress tracking (40) — P2

1. XP per problem completed.
2. XP per quiz correct.
3. XP per step understood.
4. Level system (1-50).
5. Badge: first problem solved.
6. Badge: 7-day streak.
7. Badge: topic master.
8. Badge: speed runner.
9. Badge: polyglot (solutions in 3 langs).
10. Badge: quiz ace.
11. Daily streak counter.
12. Weekly streak goal.
13. Streak freeze item.
14. Leaderboards global.
15. Leaderboards friends.
16. Leaderboards topic.
17. Quest: complete 3 DP problems.
18. Quest: solve 1 Hard.
19. Quest: 5-day streak.
20. Achievements gallery.
21. Profile stats page.
22. Progress heatmap calendar.
23. Total time spent metric.
24. Problems-by-difficulty donut chart.
25. Topics mastered radial chart.
26. Rank titles (Novice → Expert).
27. Milestone notifications.
28. XP multiplier events.
29. Seasonal challenges.
30. Cosmetic themes unlockable by XP.
31. Avatar customization.
32. Public profile page.
33. Friend add + compare stats.
34. Group challenges.
35. Daily challenge problem.
36. Weekly tournament.
37. Hint usage XP penalty.
38. Perfect-run bonus (no hints).
39. Quiz champion crown.
40. Hall of fame.

## 7. Data, persistence & accounts (40) — P1

1. Firebase Admin SDK token verification server-side.
2. Replace trusted `firebaseUid` with verified uid.
3. Migrate SQLite → Postgres for prod.
4. Connection pooling (Prisma + PgBouncer).
5. Server action rate limiting.
6. Per-user progress sync across devices.
7. Offline queue for progress writes.
8. Conflict resolution for concurrent writes.
9. Bookmarks CRUD (wire UI to existing schema).
10. Notes CRUD (wire UI to existing schema).
11. Quiz results storage (wire UI to existing schema).
12. Step annotations persistence.
13. Custom inputs saved per user.
14. Custom problems (user-created).
15. User settings persistence (theme, speed, lang).
16. Watch history.
17. Search history.
18. Recently viewed cache.
19. Account deletion (GDPR).
20. Data export (JSON).
21. Data import.
22. Email/password auth.
23. Add GitHub sign-in.
24. Add Apple sign-in.
25. Anonymous → permanent account upgrade.
26. Email verification.
27. Password reset.
28. Session refresh.
29. Multi-device session list.
30. Revoke sessions.
31. 2FA / MFA.
32. Audit log.
33. Custom analytics events.
34. Funnel tracking.
35. Error tracking (Sentry).
36. Backup schedule.
37. Restore from backup.
38. Schema migrations CI.
39. Soft delete for user content.
40. PII redaction in logs.

## 8. Accessibility, i18n & theming (35) — P1

1. Full keyboard navigation audit.
2. Focus trap in modals/popovers.
3. Screen-reader narratives per step.
4. ARIA live regions for step changes.
5. High-contrast theme.
6. Dyslexia-friendly font option.
7. Adjustable font size globally.
8. Per-component reduced-motion toggles.
9. Color-blind palettes (protanopia, deuteranopia, tritanopia).
10. Skip links per section.
11. Landmark roles audit.
12. Heading hierarchy audit.
13. Tab order audit.
14. Visible focus rings audit across all components.
15. i18n setup (next-intl).
16. English locale.
17. Hindi locale.
18. Spanish locale.
19. RTL support.
20. Translatable problem statements.
21. Translatable UI strings.
22. Language switcher.
23. Date/number formatting per locale.
24. Voice control compatibility.
25. Switch control compatibility.
26. Captions for narration.
27. Transcripts for audio.
28. Touch target size audit (44px min).
29. Mobile gesture alternatives.
30. Seizure safety (no rapid flashing).
31. Status messages announced.
32. Form error announcements.
33. Document language attribute.
34. Accessible names for icon buttons audit.
35. Reading order audit for viz.

## 9. Performance & engineering (35) — P2

1. Code-split per problem route.
2. Lazy-load visualization components.
3. Lazy-load syntax highlighter.
4. Image optimization.
5. Font subsetting.
6. Edge caching of static pages.
7. ISR for problem pages.
8. Bundle analysis CI.
9. Lighthouse CI target 100.
10. Core Web Vitals monitoring.
11. Tree-shake Framer Motion.
12. Virtualize long problem lists.
13. Memoize viz renders.
14. Debounce search input.
15. Web Worker for step generation.
16. Web Worker for code execution.
17. Service worker offline support.
18. Prefetch problem routes on hover.
19. Skeleton screens.
20. Image lazy-load.
21. CSS critical path inlining.
22. Remove unused CSS.
23. Tree-shake vendor libs.
24. Preconnect to Firebase.
25. Lazy-load Firebase auth.
26. Cache problem data in IndexedDB.
27. Stale-while-revalidate for problems.
28. Reduce re-renders in `DryRunStage`.
29. `useCallback` / `useMemo` audit.
30. Split heavy viz into own chunks.
31. Minimize layout thrash in animations.
32. GPU-accelerated transforms only.
33. Reduce JSON payload from server actions.
34. HTTP/2 push for critical assets.
35. Streaming SSR for problem pages.

## 10. Content expansion (more problems & topics) (40) — P2

1. Add 5 more Easy problems.
2. Add 10 more Medium problems.
3. Add 5 more Hard problems.
4. Add Linked List problems.
5. Add Heap problems.
6. Add Graph problems.
7. Add Trie problems.
8. Add Union-Find problems.
9. Add Sliding Window problems.
10. Add Monotonic Stack problems.
11. Add Backtracking problems.
12. Add Bit Manipulation problems.
13. Add Math problems.
14. Add String problems.
15. Add Matrix problems.
16. Add Two-Pointer problems.
17. Add Greedy problems.
18. Add BST problems.
19. Add Priority Queue problems.
20. Add Sorting problems.
21. Topic courses (curated sequences).
22. Curated playlists.
23. Company-tagged problem sets.
24. Interview-pattern sets.
25. Blind 75 set.
26. NeetCode 150 set.
27. Weekly new problem.
28. Community-suggested problems queue.
29. Problem request voting.
30. Problem difficulty voting.
31. Problem quality rating.
32. Problem tags editing (admin).
33. Solution contributions (admin).
34. Test case contributions.
35. Translation contributions.
36. Problem variants (follow-ups).
37. "Related problems" links.
38. Problem series (part 1/2/3).
39. Seasonal problem packs.
40. Anniversary problem sets.

## 11. Tooling, DX & infra (30) — P2

1. GitHub Actions CI (lint, build, test).
2. Playwright E2E suite.
3. Component tests (Vitest + Testing Library).
4. Visual regression tests (Chromatic/Percy).
5. Storybook for components.
6. Pre-commit hooks (lint-staged).
7. Husky setup.
8. Conventional commits.
9. Changeset release notes.
10. Semantic versioning.
11. PR template.
12. Issue templates.
13. CODEOWNERS.
14. Dependabot.
15. Renovate.
16. Bundle size budget.
17. TypeScript strict mode.
18. ESLint rules tightening.
19. Prettier config.
20. Format on save.
21. VSCode recommended extensions.
22. Dev container.
23. Dockerfile for prod.
24. docker-compose for Postgres.
25. Migrations as code-reviewed PRs.
26. Seed script expansion.
27. Faker for test data.
28. Mock Firebase in tests.
29. Local Firebase emulator setup.
30. Telemetry dashboard.

## 12. Community, sharing & social (30) — P2

1. Share dry-run link to a specific step.
2. Share custom input link.
3. Embed viz on external sites.
4. OG image per problem.
5. Twitter/X share card.
6. LinkedIn share.
7. WhatsApp share.
8. Comments per problem.
9. Threaded discussions.
10. Q&A per step.
11. Solution submissions gallery.
12. Upvote solutions.
13. Public user profiles.
14. Follow users.
15. Activity feed.
16. Study groups.
17. Live co-watch dry run.
18. Pair-programming mode.
19. Mentorship matching.
20. Code review requests.
21. Problem solve race.
22. Leaderboard embeds.
23. Discord integration.
24. Newsletter signup.
25. Blog / announcements.
26. Roadmap voting.
27. Feature requests board.
28. Bug bounty.
29. Ambassador program.
30. Open-source contributor guide.

---

## Summary

| # | Category | Items | Priority |
|---|----------|-------|----------|
| 1 | Home page & navigation | 60 | P0 |
| 2 | Visualizations & animations | 60 | P1 |
| 3 | Pedagogy & learning aids | 50 | P1 |
| 4 | Code & multi-language tooling | 40 | P1 |
| 5 | Quiz, practice & test runner | 40 | P1 |
| 6 | Gamification & progress tracking | 40 | P2 |
| 7 | Data, persistence & accounts | 40 | P1 |
| 8 | Accessibility, i18n & theming | 35 | P1 |
| 9 | Performance & engineering | 35 | P2 |
| 10 | Content expansion | 40 | P2 |
| 11 | Tooling, DX & infra | 30 | P2 |
| 12 | Community, sharing & social | 30 | P2 |
| **Total** | | **500** | |

Implementation passes should start with Section 1 (home-page topic + difficulty filtering), then Sections 2-7 (P1), then the P2 clusters.
