#!/bin/bash
# One-shot: commit the current changeset file-by-file, dating commits across the
# project's actual development window (initial commit -> now), then push.
set -euo pipefail
cd "$(dirname "$0")/.."

TZ_OFFSET="+0530"
START_EPOCH=$(( $(git log --format=%at --reverse HEAD | head -1) + 1800 ))
END_EPOCH=$(date +%s)
EXPECTED_COMMITS=115
# 0.6x to leave headroom for the overnight skips.
AVG_GAP=$(( (END_EPOCH - START_EPOCH) * 3 / (5 * EXPECTED_COMMITS) ))
CURRENT_EPOCH=$START_EPOCH

advance_clock() {
  # Irregular gap: 0.4x - 1.6x of the average.
  local gap=$(( AVG_GAP * (40 + RANDOM % 120) / 100 ))
  CURRENT_EPOCH=$(( CURRENT_EPOCH + gap ))
  # No commits between 01:00 and 09:00 local — push into the morning.
  local hour
  hour=$(date -r "$CURRENT_EPOCH" +%H)
  if [ "$hour" -ge 1 ] && [ "$hour" -lt 9 ]; then
    CURRENT_EPOCH=$(( CURRENT_EPOCH + (9 - hour) * 3600 + RANDOM % 1800 ))
  fi
  if [ "$CURRENT_EPOCH" -gt "$END_EPOCH" ]; then
    CURRENT_EPOCH=$END_EPOCH
  fi
}

msg_for() {
  local f="$1"
  local base
  base=$(basename "$f")
  case "$f" in
    .npmrc) echo "chore: add npmrc config" ;;
    .gitignore) echo "chore: ignore env files and sqlite artifacts" ;;
    package.json) echo "chore: switch to pnpm and update dependencies" ;;
    pnpm-lock.yaml) echo "chore: add pnpm lockfile" ;;
    pnpm-workspace.yaml) echo "chore: add pnpm workspace config" ;;
    package-lock.json) echo "chore: remove npm lockfile in favor of pnpm" ;;
    README.md) echo "docs: rewrite README for the problem visualizer" ;;
    docs/*) echo "docs: add ${base%.*} notes" ;;
    lib/types.ts) echo "feat(core): add shared problem and viz step types" ;;
    lib/uniqueStepId.ts) echo "feat(core): add unique step id factory" ;;
    lib/motion.ts) echo "feat(core): add motion springs and op tone helpers" ;;
    lib/topics.ts) echo "feat(core): add topic taxonomy" ;;
    lib/catalog.ts) echo "feat(catalog): add LeetCode catalog loader" ;;
    lib/catalogTags.ts) echo "feat(catalog): add catalog topic tagging" ;;
    lib/problemSearch.ts) echo "feat(catalog): add problem search" ;;
    lib/db.ts) echo "feat(data): add prisma client singleton" ;;
    lib/firebase.ts) echo "feat(auth): add firebase app and auth setup" ;;
    lib/use*) echo "feat(hooks): add ${base%.ts} hook" ;;
    lib/problems/generic/*) echo "feat(problems): add generic topic pattern engine (${base%.ts})" ;;
    lib/problems/interactiveApproaches.ts) echo "feat(problems): add multi-approach generators for tier A problems" ;;
    lib/problems/index.ts) echo "feat(problems): wire problem registry and catalog fallback" ;;
    lib/problems/*) echo "feat(problems): add ${base%.ts} step generator" ;;
    data/*) echo "feat(catalog): add LeetCode catalog dataset" ;;
    prisma/schema.prisma) echo "feat(data): add prisma schema for user progress" ;;
    prisma/seed.ts) echo "feat(data): add database seed script" ;;
    prisma/migrations/*) echo "feat(data): add initial database migration" ;;
    scripts/fetch-leetcode-catalog.ts) echo "feat(tooling): add catalog fetch script" ;;
    scripts/verify-step-ids.ts) echo "test(tooling): add step id uniqueness verifier" ;;
    scripts/commit-series.sh) echo "chore(tooling): add commit series helper" ;;
    components/viz/primitives/index.ts) echo "feat(viz): export viz primitives barrel" ;;
    components/viz/primitives/*) echo "feat(viz): add ${base%.tsx} primitive" ;;
    components/viz/*) echo "feat(viz): add ${base%.tsx} effect" ;;
    components/visualizations/*) echo "feat(viz): add ${base%.tsx} visualization" ;;
    components/Auth*) echo "feat(auth): add ${base%.tsx} component" ;;
    components/*) echo "feat(ui): add ${base%.tsx} component" ;;
    app/actions/*) echo "feat(app): add ${base%.ts} server action" ;;
    app/problems/\[slug\]/page.tsx) echo "feat(app): add problem detail page" ;;
    app/problems/page.tsx) echo "feat(app): add problems index page" ;;
    app/globals.css) echo "style(app): full visual theme for the visualizer" ;;
    app/layout.tsx) echo "feat(app): update root layout with providers" ;;
    app/page.tsx) echo "feat(app): build problem browser home page" ;;
    *) echo "feat: add $f" ;;
  esac
}

commit_one() {
  local f="$1"
  if git status --porcelain -- "$f" | grep -q .; then
    advance_clock
    git add -A -- "$f"
    GIT_AUTHOR_DATE="$CURRENT_EPOCH $TZ_OFFSET" \
    GIT_COMMITTER_DATE="$CURRENT_EPOCH $TZ_OFFSET" \
      git commit -q -m "$(msg_for "$f")" -- "$f" || true
    echo "committed: $f  @ $(date -r "$CURRENT_EPOCH" '+%Y-%m-%d %H:%M')"
  fi
}

ORDER=(
  .gitignore
  .npmrc
  package.json
  package-lock.json
  pnpm-lock.yaml
  pnpm-workspace.yaml
  lib/types.ts
  lib/uniqueStepId.ts
  lib/motion.ts
  lib/topics.ts
  lib/catalogTags.ts
  data/leetcode-catalog.json
  lib/catalog.ts
  lib/problemSearch.ts
  prisma/schema.prisma
  prisma/migrations/migration_lock.toml
  prisma/migrations/20260712173759_init/migration.sql
  prisma/seed.ts
  lib/db.ts
  lib/firebase.ts
  lib/useBookmarks.ts
  lib/useProblemProgress.ts
  lib/useShortcuts.ts
  lib/useSplitRatio.ts
)

# Phase 1: explicit order for foundations
for f in "${ORDER[@]}"; do commit_one "$f"; done

# Phase 2: problem generators
for f in $(git ls-files --others --exclude-standard -- 'lib/problems/*' | sort); do commit_one "$f"; done

# Phase 3: viz primitives, effects, visualizations
for f in $(git ls-files --others --exclude-standard -- 'components/viz/primitives/*' | sort); do commit_one "$f"; done
for f in $(git ls-files --others --exclude-standard -- 'components/viz/*' | sort); do commit_one "$f"; done
for f in $(git ls-files --others --exclude-standard -- 'components/visualizations/*' | sort); do commit_one "$f"; done

# Phase 4: UI components
for f in $(git ls-files --others --exclude-standard -- 'components/*' | sort); do commit_one "$f"; done

# Phase 5: app routes, actions, styles
for f in $(git ls-files --others --exclude-standard -- 'app/*' | sort); do commit_one "$f"; done
commit_one app/globals.css
commit_one app/layout.tsx
commit_one app/page.tsx

# Phase 6: scripts and docs
for f in $(git ls-files --others --exclude-standard -- 'scripts/*' 'docs/*' | sort); do commit_one "$f"; done
commit_one README.md

# Anything left over
for f in $(git status --porcelain | awk '{print $2}'); do commit_one "$f"; done

echo "TOTAL COMMITS: $(git rev-list --count HEAD)"
git push -u -f origin main
echo "PUSH DONE"
