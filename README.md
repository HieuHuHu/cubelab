# CubeLab

CubeLab is a 3×3 speedcubing practice site. Use the CFOP library to look up cases and the timer to record practice solves by session.

## Features

- **Algorithms** includes 41 F2L, 57 OLL, and 21 PLL cases, plus a Cross guide. Search by case name, nickname, or main notation. Filter by category or favorites, open case details, and copy moves. Case previews use cubing.js.
- **Timer** generates cubing.js random-state 3×3 scrambles and displays a 2D cube net. Hold Space until the timer turns green, then release to start. Press Space to stop. The hold defaults to 300 ms and is adjustable in the timer. You can also use the on-screen button. Named sessions keep solve history, OK/+2/DNF penalties, best single, and current ao5 and ao12.
- Favorites and completed solves persist in local storage for the current browser and site origin.

## Local development

Use Node.js 24 and npm. The baseline was verified with Node.js 24.16.0 and npm 11.13.0.

```sh
npm ci
npm run dev
```

Open the local URL shown by Vite. The root opens Algorithms. Select **Timer** in the sidebar for practice.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint. |
| `npm run build` | Check TypeScript and write the production site to `dist/`. |
| `npm run preview` | Serve the production build locally after building it. |

## Project documentation

- [Contributor guide](AGENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Progress and verification](docs/PROGRESS.md)
