# Architecture

CubeLab is a static React single-page app. Vite builds the client, Tailwind CSS is loaded through the Vite plugin and `src/index.css`, and there is no server, account system, or API. [main.tsx](../src/main.tsx) mounts React in Strict Mode with `HashRouter`. [App.tsx](../src/App.tsx) renders the shared sidebar and matches `#/timer` to the timer. The root and unmatched routes render the library.

## Source layout

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Route shell and library state, including search, filters, favorites, and selected details. |
| `src/components/layout/` | Sidebar and route links. |
| `src/components/algorithms/` | Case cards, filters, search, case details, 3D preview, and Cross guide. |
| `src/data/algorithms/` | Static F2L, OLL, and PLL datasets and aggregate counts. `src/data/algorithms.ts` re-exports the aggregate. |
| `src/types/algorithm.ts` | Shared case model. |
| `src/components/timer/` | Timer UI in `SolveTimer.tsx`. Models, storage reader, and time calculations in `solveSessions.ts`. |
| `public/` and `src/index.css` | Static assets and global styles. |

## Data and persistence

| Model or key | Current contract |
| --- | --- |
| `AlgorithmCase` | Stable string ID, name, F2L/OLL/PLL category, case number, main notation, recognition text, source URL, and verification status. Optional fields cover nicknames, alternatives, visualization setup and metadata, and difficulty. Cross is a separate guide component. |
| `cubelab:algorithm-favorites` | JSON array of case IDs. The library reads it on mount and writes it when favorites change. |
| `TimerData` and `cubelab:timer-sessions` | JSON object with a numeric `activeId` and `sessions`. Each session has a numeric ID, name, and newest-first solves. The timer writes the full object on a solve, penalty edit, session creation, or session switch. |
| `Solve` | Raw `durationMs`, scramble string, `recordedAt` as epoch milliseconds, and penalty `ok`, `+2`, or `dnf`. A penalty changes the effective time without editing the raw duration. |
| `cubelab:solve-history` | Legacy solve array. If the current session payload has no usable sessions, the reader loads valid legacy solves into `3×3 Practice` and defaults missing penalties to `ok`. The next timer write saves the new shape. |

## Runtime decisions and limitations

- Search runs in memory over case names, nicknames, and main notation. Source status is stored metadata. The app does not fetch or verify source pages at runtime.
- [AlgorithmVisualization.tsx](../src/components/algorithms/AlgorithmVisualization.tsx) dynamically imports `TwistyPlayer`. It mounts players on viewport and document visibility, waits for a canvas, and removes players during cleanup. The preview depends on working browser 3D rendering. Its fallback is a text placeholder.
- Timer duration uses the monotonic `performance.now()` clock. Animation frames refresh the running display. Scrambles are 25 random face turns that avoid consecutive moves on the same axis. The generator is for practice and does not sample uniform random cube states.
- Current ao5 and ao12 use the newest five or twelve solves, convert to centiseconds, drop one fastest and one slowest, and round the mean. A DNF ranks as the worst time. Two or more DNFs in the window produce a DNF average. Best single considers finite adjusted times.
- Storage is synchronous and scoped to the browser and origin. There is no cross-tab merge, export, or sync. History renders every solve in the selected session. Dexie and Recharts are declared dependencies with no application imports.
