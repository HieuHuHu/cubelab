# Architecture

CubeLab is a static React 19 and TypeScript single-page app, built with Vite and styled with Tailwind CSS. React Router uses hash routes for Timer, Algorithms, Dashboard, Learning, Statistics, and Settings. The library remains the default route. Timer and its stylesheet load on navigation. Dashboard and Statistics share the on-demand Recharts chunk.

## Source layout

| Path | Responsibility |
| --- | --- |
| `src/App.tsx`, `src/components/layout/` | Route shell, sidebar, workspace provider, and library views. |
| `src/data/puzzles.ts` | Typed event, player configuration, capabilities, method registry, and event status. |
| `src/data/workspace.ts` | Versioned workspace schema, legacy migration, and JSON backup validation and merge. |
| `src/data/workspaceSave.ts` | Exclusive snapshot writes and reconciliation of concurrent solve additions. |
| `src/data/solveCsv.ts` | Solve CSV serialization and validation. |
| `src/components/timer/` | Space controls, inspection and session actions, solve math, and the scramble worker and preview. |
| `src/components/statistics/`, `src/components/dashboard/` | Recorded-activity summaries and shared Recharts visualizations. |
| `src/components/algorithms/`, `src/components/learning/` | Case library, Cross guide, case previews, mastery, and trainer. |
| `src/data/algorithms/`, `src/types/algorithm.ts` | Original CFOP records, lazy puzzle cases, canonical case IDs, collection membership, guides, and case models. |
| `src/components/settings/`, `src/index.css` | Preferences and backup controls, shared design tokens and themes. |

## Workspace and backup

- `cubelab:workspace-v2` stores one versioned snapshot containing puzzle-tagged sessions, the active session, last sessions by puzzle, favorites, learning status, and settings. A solve inherits its puzzle from its session. The JSON backup uses the same schema. Each write persists the snapshot in one storage operation. Failed imports leave the active workspace intact.
- `WorkspaceProvider` queues edits within a tab. Every writer, including JSON and CSV imports, compares the original v2 bytes to localStorage and writes inside the same exclusive Web Lock. The view stays stable during timing. A new attempt can join a changed snapshot only if the session ID, name, puzzle and previous history still match, allowing added solves at the front. No other stale edit is replayed. Imports wait for durable success.
- On conflict or failure, saving pauses. The tab keeps an exportable copy, with a best-effort sessionStorage draft across reloads. Download the copy before confirming reload of the saved workspace. Review deleted history before merging. A rejected import leaves the selected file available in Settings until reload.
- The v1 workspace and v1 backups migrate every session to 3×3 without changing session IDs or solves. The legacy `cubelab:timer-sessions`, `cubelab:solve-history`, `cubelab:algorithm-favorites`, and `cubelab:timer-space-hold-ms` are read when the new snapshot is unavailable. The first workspace write saves the new shape. The raw legacy keys remain in place.
- Sessions use numeric IDs and a newest-first solve list. Each solve retains the raw duration in milliseconds, scramble, recording time, and OK/+2/DNF penalty. Expired inspections also set `inspectionExpired` and use a raw duration of zero, since the solve never started.
- Merge matches sessions by ID and name first, then pairs remaining sessions by name within the same puzzle. Duplicate solves match by recording time, raw duration, and scramble. Local penalties, learning states, active/default session, and preferences win conflicts. Favorites are combined. Replace restores the validated snapshot and retains existing Clock sessions and solves. Local Clock solve penalties win duplicate conflicts.
- Solve CSV includes puzzle, session name and ID, recorded time, raw and adjusted duration, penalty, and scramble. Imports accept the earlier header without session ID, merge only solve history, and recognize hidden Clock and FTO. Empty sessions, settings, favorites, and learning progress are saved in JSON.
- Mastery uses stable case IDs and puzzle/method guide keys. The legacy `cross` key stays intact. The trainer draws source-listed or model-verified cases within the selected collection and reuses the library diagrams. Clock uses its guide and Timer scrambles.

## Algorithm collections and validation

Collection sets and groups reference canonical case IDs. Four-Look points into CFOP. CMLL and COLL share their oriented cases with PLL, and ZZ shares COLL. CLL, EG, Yau, and Yau5 can share cases with other methods. Favorites and mastery continue to use the case ID, so existing backups still load. Search and filters run on case metadata. Case lists render up to 24 results at a time. Diagrams and players load on demand.

Collection filters, page, drill ID, origin and pool use hash query parameters. Return links resolve only to Algorithms or Learning. Trainer intersects the chosen collection and categories with the selected pool, excluding unverified cases. Needs Review uses `learning`, and an absent mastery record means Not Learned.

Run `npm run validate:algorithms` to check the inventory and puzzle-model legality. Ortega checks published sticker and bar patterns. CLL and EG enumerate corner classes and validate bottom permutations. CFOP checks recognition keys taken from separate setup references. CMLL, COLL, and LSE verify protected pieces and the intended solving stage. Four-Look checks case recognition, completed stages, preserved layers, and explicit alternative alignments. Reduction parity checks protected pieces, expected wing permutations and orientations, and center colors. The [coverage report](ALGORITHM-COVERAGE.md) records evidence and gaps.

## Event status and availability

The puzzle registry supports Official, Upcoming, Retiring, Legacy, and Unofficial status. FTO is available now and changes from Upcoming to Official on January 2, 2027. Clock is marked Retiring while still official, then becomes Legacy after the 2027 WCA World Championship. Those transitions follow the [WCA announcement](https://www.worldcubeassociation.org/posts/changes-to-the-wca-s-list-of-official-events-june-2026) and the [World Championship schedule](https://www.worldcubeassociation.org/posts/announcing-the-moyu-wca-world-championship-2027).

Visibility is independent of event status. Clock remains a registered puzzle and is visible in practice views only when `showLegacyPuzzles` is enabled. Older snapshots default this optional setting to `false`. A hidden active Clock session leads the Timer to show 3×3 until another puzzle is selected. Viewing the fallback leaves the saved Clock selection and history intact. Both backup formats include Clock even while it is hidden.

## Timing and statistics

- The production worker bundle shares code with cubing.js's nested search worker. Only messages with an integer request number and string event are scramble requests. Ignoring other worker messages prevents recursive search worker creation.
- The timer uses `performance.now()` for elapsed time and inspection. A Vite module worker requests scrambles by registered cubing.js event ID. The Timer checks the event and request number before accepting a response. Puzzle controls lock during inspection and solving. The matching 2D player loads on demand. FTO uses cubing.js 0.66.1’s built-in `fto` scramble event and puzzle model. Original CFOP diagrams retain yellow on U and white on D.
- Single times and finite means include +2, and DNFs are excluded from single-time records, means, and distributions. Ao5 and ao12 trim one fastest and one slowest attempt. Ao50 and ao100 trim 5% from each end, rounded up. DNFs rank last, and averages with DNFs left after trimming are recorded as DNF.
- Records, charts, and distributions select one puzzle. Best and rolling averages use consecutive attempts within each session. Dashboard activity can show solves across currently visible puzzles. Statistics filters apply before computing a window. Incomplete windows and DNF averages produce gaps in charts. Dashboard practice duration sums raw timed attempts.
- Session review opens by session ID in Statistics using the current filters. It sorts attempts newest first and reuses Timer math for current averages, adjusted singles and DNF handling. Dashboard links pass the selected attempt in browser history state. A direct URL opens the latest eligible attempt. CSV export uses only the reviewed session and date range.

## Boundaries

Storage is browser-local. Safe writes require Web Locks on HTTPS or localhost in all participating tabs. An older client or direct storage edits bypass this coordination. Without Web Locks, edits stay in the tab for export. If session storage is full or blocked, unsaved edits are memory-only. The app has no accounts or backend. Interactive 3D Details depends on browser graphics support. The build retains the existing cubing.js 3D chunk-size warning.
