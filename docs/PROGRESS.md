# Progress

**2026-12-11** · Core workspace modules implemented and exercised in a local production preview.

| Module | Delivered | Verification |
| --- | --- | --- |
| Data and settings | Versioned local snapshot, legacy reads, JSON backup with merge and replace, CSV exports, persistent preferences, and themes. | Direct checks covered legacy solves, favorites, and hold duration, backup validation, merge and replace data, repeated merge, same-name sessions, and CSV. Chrome verified light theme and hold persistence after reload and default session selection. The disposable browser test verified JSON and CSV export payloads, merge, replace, and a byte-identical JSON round trip. |
| Timer and sessions | Inspection, session rename/reset/delete confirmations, mean, worst single, best ao5/ao12, and current ao50/ao100. | Production preview verified +2, automatic inspection DNF, the locked penalty for an expired inspection, quick-tap cancellation with inspection off, saving solves, creating a session, and persistence after reload. Direct checks covered deadlines, mean, penalties, trimmed averages, insufficient data, and display precision. The disposable browser test verified cancel and confirm for session reset and delete, unaffected sessions, and persistence after reload. |
| Statistics | Progression, rolling ao5/ao12, distribution, personal records, and session summary with session and date filters. | Chrome rendered all three chart sections using saved preview solves, verified session filtering and date-filter URLs and reset. Calculation checks covered finite distribution counts, penalties, insufficient averages, and same-session windows. |
| Dashboard | Total solves, timed practice duration, records, recent activity, a trend, and shortcuts. | Chrome displayed actual preview solves, including an inspection DNF, and the Statistics shortcut. |
| Learning and Trainer | Cross progress, per-case mastery and category counts, random and selected practice, favorite pools, and diagram-first reveal. | Chrome verified Cross, F2L selection, favorite practice, diagram before notation, keyboard reveal, and saved mastery. |

## Lint and production build

Both `npm run lint` and `npm run build` passed after each module and after integration. Vite retains the existing cubing.js 3D warning at about 504 kB minified. The shared Recharts chunk is about 403 kB minified and loads from Dashboard and Statistics.

## Remaining limits

- Local storage is scoped to one browser and origin. Concurrent tabs can still overwrite snapshots.
- Cross uses guide-based practice and the Timer’s scramble. Random case selection covers F2L, OLL, and PLL.
- The browser test supplied a disposable File to the real import input, captured the generated download Blobs, and exercised both confirmation outcomes. The native file chooser and OS-level save prompt were outside this test.
- Interactive 3D Details depends on browser graphics support. There is no checked-in automated test suite or CI workflow.

## Recommended next task

Smoke-test timing, charts, mastery, and the native backup file picker on the deployed production origin with disposable data.
