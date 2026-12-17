# Progress

**2026-12-17** · Added a repeatable browser smoke suite.

- CI now installs Chromium and runs four smoke tests against the built site with disposable browser storage. They cover keyboard inspection and confirmed session operations, queued two-tab solves and draft recovery, date-filtered CSV round-trip at 360 px, and FTO and opt-in Clock scrambles and history.
- On Node 24.16.0, a clean offline install passed, followed by 29 Node tests, lint, build, the 374-case audit, four FTO stage checks and all four browser smoke tests using installed Chrome. ESLint deprecation and the 504 kB 3D chunk warning remain.
- Next, recheck the worker on production after release and continue building independently sourced algorithm fixtures.

**2026-12-17** · Linked recent practice to the recorded attempt.

- Dashboard times open the correct puzzle, session and attempt in Statistics. The selection stays in same-tab history across reload. Opening a review URL directly starts with the latest eligible attempt.
- Local tests passed (29/29), along with lint, the production build, validation of 374 algorithm cases and the four FTO stage checks. The existing 504 kB 3D warning remains. Disposable Chrome verified keyboard navigation into a +2 attempt, opening an inspection DNF, 360 px layout, reload and unchanged workspace data.

**2026-12-17** · Added stage checks for all four FTO drills.

- CI validation now checks protected edges, each drill's corner and center changes, and the solved outcome. All four pass. The drills stay source-listed while exact recognition holds await independent fixtures.
- Local tests passed (27/27), along with lint, build, the 374-case audit and the new FTO checks. The existing 504 kB 3D warning remains. Next, build independently sourced fixtures for case expansion.

**2026-12-17** · Added CSV export to session review.

- Export reviewed solves downloads the active session and date range using the existing CubeLab CSV format. Settings still exports all solve history.
- Local tests passed (27/27), along with lint, build and validation of 374 algorithm cases. The 504 kB 3D warning remains. Disposable Chrome verified keyboard download at 360 px, date and session boundaries, raw and adjusted +2 time, inspection DNF, and reimport without duplicates. Next, add repeatable stage checks for the existing FTO drills.

**2026-12-17** · Made inspection transitions explicit and tested session operations.

- Timer advances one attempt through idle, inspection and running. Expiry checks the monotonic deadline and the inspection it belongs to, so an old timeout cannot finish another attempt. Raw elapsed time remains separate from the inspection penalty.
- Local tests passed (27/27), along with lint, build and validation of 374 algorithm cases. The existing 504 kB 3D warning remains. In disposable Chrome, verified session creation, rename, reload, reset and delete. With a controlled browser clock, checked Space hold and release, Escape cancellation, +2, and one automatic DNF at inspection expiry. Next, add CSV export from session review.

**2026-12-17** · Made repeated backup merges safe when session IDs collide.

- Reserve incoming session IDs before remapping collisions so merging the same backup twice keeps same-name sessions separate. Added seven regression tests for JSON migration and validation, merge and replacement, legacy reads, and CSV compatibility.
- Local tests passed (24/24), along with lint, build and validation of 374 algorithm cases. Vite retained the 504 kB 3D chunk warning. In disposable Chrome, merged the same two-session FTO backup twice through Settings and confirmed each session's ID, solve and penalty survived reload. Next, cover timer and session transitions.

**2026-12-17** · Reduced the initial route payload and fixed recursive scramble workers.

- Timer and its CSS now load on navigation. Compared with the preceding milestone on the same lockfile, Vite's entry JS fell from 323.25 kB to 308.83 kB minified (92.30 kB to 88.26 kB gzip). Initial CSS fell from 33.41 kB to 29.22 kB. The 14.63 kB Timer chunk and 4.19 kB stylesheet load separately. The Recharts and 3D chunks remain at 403.48 kB and 504.00 kB.
- The scramble worker ignores cubing.js internal messages. In local headless Chrome, the first 500 ms after a scramble showed 29 workers and 246 errors before the fix, and 3 workers and zero errors after it. Verified Space hold and release, saved history, new scrambles, a working 2D preview, 3D playback changing the cube state, all three Statistics charts, and the Dashboard trend.
- The local production build passed disposable FTO and Clock checks. The [live production site](https://cubelab-lowkey.vercel.app) at `81fdb78` also completed the FTO guides, training, scramble, solve and +2 statistics checks, plus Clock opt-in, preview, statistics and archive preservation. The live smoke test reported `unsupported event: undefined`, so the production error check failed.
- Final local verification passed on Node 24.16.0. `npm ci --offline --no-audit` installed 267 packages after the online registry audit stalled. All 17 tests, lint, the production build and validation of all 374 cases passed. The install reported the existing ESLint deprecation, and Vite reported the existing 504 kB 3D chunk warning.

**2026-12-16** · Connected case practice and session review.

- Algorithms and Learning now open a case directly in Trainer. The return link restores the collection, search, favorites, mastery filter and page. Needs Review uses the existing Learning status alongside Not Learned, Favorites and Selected Cases.
- Open Review session from Timer history or Review in the Statistics summary. The review respects date and session filters, shows eligible current averages through ao100 and lets users inspect each attempt, penalty, raw time and scramble.
- Local tests passed (17/17), including pool and navigation checks. Lint and production build passed with the existing 3D warning. Disposable Chrome checks covered CFOP page two, filtered Ortega and CFOP practice, reveal by keyboard, empty pools, refresh, Timer to review, short and 100-attempt sessions, +2, DNF, inspection expiry, Escape, date filtering and 360 px layouts. Next, measure worker activity and route payloads.

**2026-12-16** · Protected workspace writes across tabs.

- Reproduced data loss on the baseline. Changing precision in a stale Settings tab erased a just-saved solve. All writers now share one Web Lock and check the original snapshot. Concurrent additions to unchanged session history survive. Other conflicts pause saving, with a downloadable copy and confirmed reload. Failed imports leave the active data intact.
- Local tests passed (15/15), including four new persistence checks. Lint and the production build passed with the existing 504 kB warning. In disposable Chrome tabs, held the lock until two real solve saves queued, then verified both survived. Checked stale settings, reset, merge and replace, a reset during timing, draft download, refresh, confirmed recovery by JSON merge, v1 loading, v2 replacement and reload, and unavailable Web Locks.
- Preview tests used a worker message guard after discovering recursive scramble workers in the baseline build. Measure it separately in the performance milestone. Next, improve case practice and session review.

**2026-12-16** · Verification baseline for workspace and practice improvements.

- Reused the Node 24 workflow and timer tests from [draft PR #1](https://github.com/HieuHuHu/cubelab/pull/1) at `b2c24d6`. They are on GitHub and have not yet merged into `main`.
- Local checks passed on Node 24.16.0. All 11 tests passed, ESLint and the production build succeeded, and the validator passed 374/374 cases. Minified entry JS was 360.99 kB (105.29 kB gzip), PracticeChart 403.48 kB and cubing.js 3D 504.00 kB. Only the 3D chunk triggered Vite's size warning.
- Next, reproduce and prevent stale writes from another tab.

**2026-12-13** · Added a CI workflow and timer math regression tests.

- **CI.** Pull requests targeting `main` and pushes to `main` run `npm ci`, `npm test`, lint, the production build, and algorithm validation on Ubuntu with Node 24, npm caching, and read-only repository contents permissions.
- **Tests.** Eleven Node tests exercise production timer math, including +2 before trimming, DNF thresholds, incomplete averages, ao5/ao12/ao50/ao100, and rolling best ao5. Timer calculations and the dependency lockfile are unchanged.
- **Local verification.** All five commands passed on Node 24.16.0 and npm 11.13.0. Algorithm validation audited 374 cases. Vite retained the 504 kB cubing.js 3D bundle warning. The clean install reported deprecated ESLint 9.39.5 and 8 audit findings (7 moderate and 1 critical).
- **GitHub Actions.** The [first run on draft PR #1](https://github.com/HieuHuHu/cubelab/actions/runs/49114557423) passed all five commands on the hosted Ubuntu runner.

**2026-12-12** · Completed the 2×2 last-layer sets and independent CFOP audit. Expanded Roux and ZZ practice.

- **2×2.** CLL (42), EG-1 (43), and EG-2 (43) cover all top corner patterns for their method. Validation checks source holds, twists, bottom bar counts, and complete solves. Existing Sune and shared Ortega IDs are preserved.
- **CFOP.** All 119 case diagrams match separate reference setups. Every primary meets its stage goal. Three invalid PLL alternatives were excluded, and one Ub variant now includes a starting U2.
- **Roux and ZZ.** Added all 42 CMLL and 42 COLL patterns, plus 15 sourced LSE drills. COLL is available under ZZ. The trainer and diagram renderer use the existing UI and IDs.
- **Verification.** Lint, production build, and algorithm validation passed after each delivered phase. The final validator audits 374 records. Browser smoke checks covered CLL group selection and 3D controls, both EG oriented groups, Roux LSE training, ZZ COLL navigation, and the filtered Aa alternatives. The existing 504 kB cubing.js chunk warning remains.
- **Source and verification gate.** Winter Variation, VLS, ZBLL, and EOLine need independent case fixtures or recognition evidence before publication. Details and source candidates are in [Algorithm Coverage](ALGORITHM-COVERAGE.md). Reduction and the remaining puzzle phases remain queued.

**2026-12-12** · Verified reference expansion through the first reduction pass.

- **Phase 2.** Ortega covers 7 OLL and 5 PBL cases. Four-Look covers 10 orientation and 6 permutation cases using existing CFOP IDs. CLL and EG have starter cases. Beginner 3×3, Roux, and ZZ have method guides. The validator rejected one inherited T-perm alternative for Four-Look and found that one Ub alternative needs a starting U2.
- **Phase 3.** Added Yau and Yau5 guides. Verified five existing parity cases across 4×4–7×7 using wing placement, orientation, preserved orbits, and center colors. The center, edge pairing, and last-edge collections are still partial.
- **Practice checks.** In the local production preview, checked 24-item pagination, set and group filters, matching 2D and 3D Ortega start states, solved playback, shared mastery, existing CFOP favorites in Four-Look, an unlearned trainer draw, the Yau and Yau5 guides, and verified parity training. Also saved a disposable Timer solve, opened Statistics, and merged a browser-generated JSON backup with an added Ortega case ID.
- **Build checks.** Lint, production build, and algorithm validation passed. The validator audited 157 records and ran independent stage checks on 12 Ortega cases, 16 Four-Look selections, and five parity cases. The existing 504 kB cubing.js 3D chunk warning remains. The backup test supplied a disposable File and inspected the export payload.

**2026-12-12** · Algorithm library phase 1 audited all 147 existing cases and established the [source and validation policy](ALGORITHM-COVERAGE.md). The reusable validator checked IDs, source URLs, legal notation, and Square-1 slice cuts. Checked the Square-1 cut mapping against 182 slices in 16 cubing.js scrambles. Lint and production build passed. The case audit establishes move legality, with independent recognition and outcome checks reserved for the next phase.

**2026-12-12** · FTO launch and opt-in Clock verified in the local production preview.

- **Timing and records.** Matched the visible FTO scramble preview to the cubing.js state. Verified Space hold and release, saving an FTO solve, editing its +2 penalty, automatic inspection DNF at 17 seconds, and isolated Statistics and Dashboard records. Direct checks covered both inspection thresholds and incomplete averages.
- **Clock archive.** Opened a saved v2 workspace with an active Clock session and no legacy preference. Verified the 3×3 fallback leaves the saved Clock selection intact. With legacy puzzles enabled, Clock history, +2, statistics, and scramble preview returned and persisted after reload. Direct checks covered both event-status transition dates.
- **Learning.** Checked the FTO Beginner and Bencisco guides, favorites, mastery, and diagram-first training from selected and favorite pools. Four drills have published sources. Direct model checks confirmed each setup and algorithm and checked the affected piece groups.
- **Data.** Verified JSON and CSV export payloads with hidden Clock, CSV validation and repeat merge, v1 JSON replacement retaining Clock, and v2 JSON merge restoring FTO solves and mastery. Direct checks covered old CSV headers, duplicate names, quoted fields, penalties, and Clock conflicts.
- **Checks.** ESLint and the production build passed. The existing 504 kB cubing.js 3D chunk warning remains. No dependency change was needed.

## Previous multi-puzzle verification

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

## Remaining limits

- Cross-tab protection requires updated clients with Web Locks on HTTPS or localhost. Older tabs can bypass the lock. Drafts are memory-only when session storage is unavailable.
- Cross and Clock use guide-based practice with Timer scrambles. The FTO library covers four starter drills. Its diagrams show representative states obtained by reversing the sourced solutions from solved.
- The browser test supplied a disposable File to the real import input, captured the generated download Blobs, and exercised both confirmation outcomes. The native file chooser and OS-level save prompt were outside this test.
- Interactive 3D Details depends on browser graphics support. Automated checks cover timer math, save conflicts, practice pools, route helpers and algorithm data. Browser workflows were exercised with disposable Chrome profiles.

## Recommended next task

Review the feature PR, then rerun the FTO and Clock smoke check when production includes the worker fix. Review dependency audit findings separately.
