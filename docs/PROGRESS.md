# Progress

**2026-12-12** · Multi-puzzle workspace verified in the local production preview.

- **Timer and previews.** Generated and rendered scrambles for 2×2 through 7×7, Pyraminx, Skewb, Megaminx, Square-1, and Clock. In the browser, matched each SVG to its actual cubing.js player state and notation, saved a solve for every puzzle, and verified puzzle changes were disabled during solves. Also checked rapid switching, last session selection, and reload. A narrow-screen Megaminx check retained all seven notation lines without horizontal overflow.
- **Records.** Checked Statistics filters for all 11 puzzles and Dashboard activity across puzzles. Direct checks confirmed independent means, rolling averages, and distributions with +2, DNF, and insufficient attempts.
- **Cases and guides.** Preserved the 119 CFOP cases and added 24 source-linked starter cases. Applied the setup and solution in cubing.js for each new case. Additional checks covered legal Square-1 slices, center-color preservation in reduction drills, and the wing targets in parity cases. Opened every puzzle’s reference and exercised diagram-first Pyraminx training, separate mastery, and Square-1 playback. Clock uses a guide.
- **Backups.** Verified v1 migration to 3×3 with legacy IDs, raw durations, penalties, favorites, mastery, and settings. Verified repeat merge, same-name sessions across different puzzles, invalid puzzle rejection, a byte-identical v2 round trip, and puzzle labels in CSV. The browser test used a disposable file object in the import control and captured export payloads.
- **Checks.** ESLint and the production build passed. Vite still reports the existing ~504 kB cubing.js 3D bundle warning.

## Previous core verification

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
- Cross and Clock use guide-based practice with Timer scrambles. The new case libraries cover starter drills. Some case diagrams show a representative state obtained by reversing the sourced solution from solved.
- The browser test supplied a disposable File to the real import input, captured the generated download Blobs, and exercised both confirmation outcomes. The native file chooser and OS-level save prompt were outside this test.
- Interactive 3D Details depends on browser graphics support. There is no checked-in automated test suite or CI workflow.

## Recommended next task

Smoke-test the multi-puzzle build on the deployed production origin with disposable data, including the native backup file picker.
