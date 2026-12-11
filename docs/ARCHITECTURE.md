# Architecture

CubeLab is a static React 19 and TypeScript single-page app, built with Vite and styled with Tailwind CSS. React Router uses hash routes for Timer, Algorithms, Dashboard, Learning, Statistics, and Settings. The library remains the default route. New feature routes load on demand.

## Source layout

| Path | Responsibility |
| --- | --- |
| `src/App.tsx`, `src/components/layout/` | Route shell, sidebar, workspace provider, and library views. |
| `src/data/workspace.ts` | Workspace schema, legacy read path, backup validation and merge, and CSV serialization. |
| `src/components/timer/` | Space controls, inspection and session actions, solve math, and the scramble worker and preview. |
| `src/components/statistics/`, `src/components/dashboard/` | Recorded-activity summaries and shared Recharts visualizations. |
| `src/components/algorithms/`, `src/components/learning/` | Case library, Cross guide, case previews, mastery, and trainer. |
| `src/data/algorithms/`, `src/types/algorithm.ts` | Stable F2L, OLL, and PLL records and their model. |
| `src/components/settings/`, `src/index.css` | Preferences and backup controls, shared design tokens and themes. |

## Workspace and backup

- `cubelab:workspace-v1` stores one versioned snapshot containing sessions, the last active session, favorites, learning status, and settings. The JSON backup uses the same schema. Each write persists the snapshot in one storage operation. Failed imports leave the active workspace intact.
- Legacy `cubelab:timer-sessions`, `cubelab:solve-history`, `cubelab:algorithm-favorites`, and `cubelab:timer-space-hold-ms` are read when the new snapshot is unavailable. The first workspace write saves the new shape. The raw legacy keys remain in place.
- Sessions use numeric IDs and a newest-first solve list. Each solve retains the raw duration in milliseconds, scramble, recording time, and OK/+2/DNF penalty. Expired inspections also set `inspectionExpired` and use a raw duration of zero, since the solve never started.
- Merge matches sessions by ID and name first, then pairs remaining sessions by name. Duplicate solves match by recording time, raw duration, and scramble. Local penalties, learning states, active/default session, and preferences win conflicts. Favorites are combined. Replace uses the complete validated snapshot.
- Learning states use stable case IDs, with a separate `cross` entry for the guide. The trainer draws from the F2L, OLL, and PLL dataset and uses the same static diagrams as the library. Cross practice uses a full scramble in Timer.

## Timing and statistics

- The timer uses `performance.now()` for elapsed time and inspection. A Vite module worker generates cubing.js random-state scrambles. Cube previews are lazy-loaded. Library and Trainer diagrams use yellow on U and white on D.
- Single times and finite means include +2, and DNFs are excluded from single-time records, means, and distributions. Ao5 and ao12 trim one fastest and one slowest attempt. Ao50 and ao100 trim 5% from each end, rounded up. DNFs rank last, and averages with DNFs left after trimming are recorded as DNF.
- Best and rolling averages use consecutive attempts within each session. Statistics filters apply before computing a window. Incomplete windows and DNF averages produce gaps in charts. Dashboard practice duration sums raw timed attempts.

## Boundaries

Storage is browser-local and synchronous. Concurrent tabs can overwrite one another’s snapshots. The app has no accounts or backend. Interactive 3D Details depends on browser graphics support. The build retains the existing cubing.js 3D chunk-size warning.
