# PadhnaThoPadega

Reading a solution and actually getting it are two different things. PadhnaThoPadega lets you watch the code run, one step at a time.

The name means "if you study, you'll learn". Pick a LeetCode problem and you see the line that's running, the variables it touches, and what happens to the array, stack, tree or graph underneath. Solutions are in Java, Python and C++.

## What's inside

- **15 hand-built visualizations** with more than one approach per problem:
  Two Sum, Valid Parentheses, Binary Tree Level Order Traversal, Merge Intervals, Climbing Stairs, Best Time to Buy and Sell Stock, Contains Duplicate, Valid Anagram, Move Zeroes, Min Stack, Reverse Linked List, Maximum Depth of Binary Tree, Kth Largest Element in an Array, Longest Substring Without Repeating Characters, Number of Islands.
- **The rest of the LeetCode catalog** (about 3,980 problems), each with walkthroughs of the standard approaches for its topic, such as hash map, two pointers, sliding window, BFS or DP.
- **Step controls**: play, pause, step back and forward, jump to any step, and compare two steps side by side.
- **Variable watches** that show each variable's value at the current step.
- **Your own input**: edit the test case and the dry-run is rebuilt for it.
- **Quiz mode** that asks what happens next before showing it.
- **Progress and bookmarks** saved to your account when you sign in.
- **Search and filters** on the home page by topic, difficulty and progress.

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| Space | Play / pause |
| ← / → | Step back / forward |
| Home / End | First / last step |
| R | Reset to start |
| Q | Toggle quiz mode |
| [ / ] | Previous / next problem |
| ? | Show shortcuts |

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Prisma (SQLite) and Firebase Authentication.

## Run it locally

You need Node.js 20 or newer and pnpm.

```bash
git clone https://github.com/himanshudixit2002/PadhnaThoPadega.git
cd PadhnaThoPadega
pnpm install
```

Create a `.env` file in the project root:

```bash
DATABASE_URL="file:./dev.db"

# Firebase web app config, used for sign-in
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
```

Then create the database and start the dev server:

```bash
pnpm db:push
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Build for production |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |
| `pnpm db:push` | Create or update the SQLite database from the Prisma schema |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm verify:steps` | Check that every visualization step has a unique id |
| `pnpm catalog:fetch` | Refresh the LeetCode problem catalog in `data/` |

## Project layout

```
app/                         pages and server actions
components/                  player, code panel, quiz mode and other UI
components/visualizations/   one visualization per hand-built problem
lib/problems/                step builders and solutions for each problem
lib/problems/generic/        topic-based walkthroughs for the full catalog
prisma/                      database schema and seed
docs/ROADMAP.md              planned improvements
```

## Roadmap

What's coming next is in [docs/ROADMAP.md](docs/ROADMAP.md). If you want a problem visualized, open an issue, or send a pull request if you'd like to build it yourself.
