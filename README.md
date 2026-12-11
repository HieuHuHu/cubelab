# CubeLab

CubeLab is a browser-based 3×3 speedcubing workspace for timing solves, reviewing practice, and learning CFOP.

## Features

- **Timer.** Random-state scrambles, a 2D scramble diagram, configurable Space hold, optional 15-second inspection, penalties, and session management. Review single times, mean, best ao5 and ao12, and current averages through ao100.
- **Dashboard and Statistics.** See practice totals, recent activity, personal records, progression, rolling averages, and time distribution. Filter Statistics by session and dates.
- **Algorithms and Learning.** Search 119 F2L, OLL, and PLL cases, favor cases, copy moves, and play algorithms in 3D. Follow the Cross guide, track mastery by category, and practice random, selected, or favorite cases with the answer hidden until reveal.
- **Settings and backups.** Set hold duration, inspection, timer precision, default session, and light, dark, or system theme. Export solves as CSV or save a JSON backup of the workspace. Import JSON with a choice to merge or replace local data.

## Practice

With inspection off, hold **Space** until the timer turns green, release to start, and press **Space** to stop. With inspection on, tap **Space** to start inspection, then hold and release to start the solve. Inspection adds +2 from 15 seconds and records a DNF at 17 seconds. Press **Escape** to cancel an active inspection. On-screen buttons support the same workflow.

Solves and preferences live in this browser and site origin. Export a JSON backup before switching browsers or clearing site data. Merge preserves local settings and conflicting records. Replace restores the settings and data in the selected backup.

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
