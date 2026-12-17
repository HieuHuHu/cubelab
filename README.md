# CubeLab

CubeLab is a browser-based speedcubing workspace for timing solves, reviewing practice, and learning puzzle-specific methods.

It supports 2×2 through 7×7, Pyraminx, Skewb, Megaminx, Square-1, and Face-Turning Octahedron (FTO). Enable **Show legacy puzzles** in Settings to access Clock.

## Features

- **Timer.** Puzzle-specific cubing.js scrambles, 2D diagrams, isolated sessions, configurable Space hold, optional 15-second inspection, penalties, and session management. Review single times, mean, best ao5 and ao12, and current averages through ao100.
- **Dashboard and Statistics.** See practice totals, recent activity, personal records, progression, rolling averages, and time distribution. Filter Statistics by puzzle, session, and dates. Dashboard shows recent activity across visible puzzles and opens the last practiced puzzle.
- **Algorithms and Learning.** Search the full 119-case 3×3 CFOP library or browse starter collections by puzzle and method. Browse complete 2×2 Ortega, CLL, EG-1, and EG-2, or use the 3×3 Four-Look Last Layer collections. Open diagrams and play through cases, track mastery by collection, and practice random, selected, favorite, or unlearned cases. Roux includes CMLL and LSE, and ZZ includes COLL. See the coverage report for partial sets and technique guides. FTO has Beginner and Bencisco guides and four sourced drills. Clock has a step-by-step guide.
- **Settings and backups.** Set hold duration, inspection, timer precision, default session, and light, dark, or system theme. Export puzzle-tagged solves as CSV or merge them from a CubeLab CSV export. Use JSON to back up, merge, or restore the full workspace.

## Practice

With inspection off, hold **Space** until the timer turns green, release to start, and press **Space** to stop. With inspection on, tap **Space** to start inspection, then hold and release to start the solve. Inspection adds +2 from 15 seconds and records a DNF at 17 seconds. Press **Escape** to cancel an active inspection. On-screen buttons support the same workflow.

Select a puzzle in Timer to switch to its last-used session. History from before puzzle-tagged sessions loads as 3×3. Existing Clock sessions retain their puzzle and history. Solves and preferences live in this browser and site origin. Export a JSON backup before switching browsers or clearing site data. Merge preserves local settings and conflicting records. Replace restores the settings and data in the selected backup and retains existing Clock practice data.

When several tabs are open, CubeLab saves under a Web Lock on HTTPS or localhost. Compatible solve additions are combined. If a tab cannot save safely, download its unsaved copy before reloading the saved workspace. Review the copy before merging solves in Settings, since it may contain previously deleted history. Reapply settings or destructive changes only after reviewing the saved data.

Use **Practice** on a case to drill it, then return to the filtered list. **Needs Review** selects cases marked Learning. Open **Review session** in Timer history or **Review** in Statistics to inspect individual attempts and current averages. Select a time under **Recent Practice** in Dashboard to jump to that attempt. **Export reviewed solves** downloads a CSV for that session and the selected date range.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL shown by Vite. CubeLab opens Algorithms. Use the sidebar to switch views.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the timer math, workspace and training regression tests with Node.js. |
| `npm run test:browser` | Run the browser smoke tests on the production build in disposable contexts. |
| `npm run lint` | Run ESLint. |
| `npm run validate:algorithms` | Audit algorithm data and verify cases with model assertions. |
| `npm run build` | Check TypeScript and write the static site to `dist/`. |
| `npm run preview` | Serve the built site for local verification. |

For the browser suite, run `npx playwright-core install chromium`, then `npm run build` and `npm run test:browser`. Set `CUBELAB_BROWSER_CHANNEL=chrome` to use an installed Chrome instead of downloading Chromium. The suite serves the build on a loopback port and starts each test with isolated browser storage.

## Project documentation

- [Contributor guide](AGENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Algorithm coverage and source policy](docs/ALGORITHM-COVERAGE.md)
- [Roadmap](docs/ROADMAP.md)
- [Progress and verification](docs/PROGRESS.md)
