# CubeLab

CubeLab is a browser-based speedcubing workspace for timing solves, reviewing practice, and learning puzzle-specific methods.

It supports 2×2, 3×3, 4×4, 5×5, 6×6, 7×7, Pyraminx, Skewb, Megaminx, Square-1, and Clock.

## Features

- **Timer.** Puzzle-specific cubing.js scrambles, 2D diagrams, isolated sessions, configurable Space hold, optional 15-second inspection, penalties, and session management. Review single times, mean, best ao5 and ao12, and current averages through ao100.
- **Dashboard and Statistics.** See practice totals, recent activity, personal records, progression, rolling averages, and time distribution. Filter Statistics by puzzle, session, and dates. Dashboard shows recent activity across puzzles and opens the last practiced puzzle.
- **Algorithms and Learning.** Search the full 119-case 3×3 CFOP library or browse starter collections by puzzle and method. Open diagrams and play through cases, track mastery, or practice random, selected, and favorite cases. Clock has a step-by-step guide.
- **Settings and backups.** Set hold duration, inspection, timer precision, default session, and light, dark, or system theme. Export puzzle-tagged solves as CSV or save a JSON backup of the workspace. Import JSON with a choice to merge or replace local data.

## Practice

With inspection off, hold **Space** until the timer turns green, release to start, and press **Space** to stop. With inspection on, tap **Space** to start inspection, then hold and release to start the solve. Inspection adds +2 from 15 seconds and records a DNF at 17 seconds. Press **Escape** to cancel an active inspection. On-screen buttons support the same workflow.

Select a puzzle in Timer to switch to its last-used session. Existing history and older backups migrate to 3×3. Solves and preferences live in this browser and site origin. Export a JSON backup before switching browsers or clearing site data. Merge preserves local settings and conflicting records. Replace restores the settings and data in the selected backup.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL shown by Vite. CubeLab opens Algorithms. Use the sidebar to switch views.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint. |
| `npm run build` | Check TypeScript and write the static site to `dist/`. |
| `npm run preview` | Serve the built site for local verification. |

## Project documentation

- [Contributor guide](AGENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Progress and verification](docs/PROGRESS.md)
