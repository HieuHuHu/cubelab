# Progress

**2026-12-09** · Baseline audited from `main` at `a151b02`.

## Current status and evidence

| Area | Status | Evidence |
| --- | --- | --- |
| CFOP library | Implemented | Source audit found 41 F2L, 57 OLL, and 21 PLL cases with unique IDs. cubing.js resolved all main and setup sequences and all 238 alternatives as 3×3 transformations. Source links and verification tags are present in the data. This check covered notation and structure. |
| Library interactions | Implemented | Search, filters, favorites, detail, clipboard, Cross guide, and 3D preview paths are wired in the source. The earlier Chrome smoke check reached the 119-case library. These individual interactions and source-page accuracy were outside the browser verification for this audit. |
| Timer and sessions | Implemented for 3×3 practice | Earlier Chrome checks covered button and Space controls, scramble refresh, solve persistence, session isolation, and penalty edits after reload. Current direct checks of `solveSessions.ts` passed for ao5, ao12, DNF, +2, time formatting, saved sessions, and legacy history. |
| Broader workspace | Placeholder or partial scope | Dashboard, Learning, Statistics, and Settings are disabled sidebar entries. Cross guidance and the statistics summary already live inside Algorithms and Timer. Inspection, random-state scrambles, session rename/removal, and import/export are pending. |

## Known issues and technical debt

- **Solve overwrite risk.** [SolveTimer.tsx](../src/components/timer/SolveTimer.tsx) loads one snapshot and writes the full session payload. If two tabs edit from different snapshots, the later write can overwrite the earlier tab’s solves or penalties. This follows from the write path and needs a two-tab regression case.
- **Preview and keyboard gaps.** [AlgorithmVisualization.tsx](../src/components/algorithms/AlgorithmVisualization.tsx) removes its player mount after failure and has no retry path within that instance. [AlgorithmDetail.tsx](../src/components/algorithms/AlgorithmDetail.tsx) sets initial focus and handles Escape but lacks focus trapping and restoration.
- **Verification gap.** [AlgorithmCard.tsx](../src/components/algorithms/AlgorithmCard.tsx) hard-codes its default source label. The detail view instead uses each case's metadata. All current cases are tagged `source-verified`.
- **Maintenance.** There is no checked-in automated test suite, test script, or CI workflow. Unused scaffold assets, an unreferenced legacy Tailwind config, and unused declared Dexie and Recharts dependencies remain.

## Latest changes

- Established the repository handoff with the contributor guide, README, architecture, roadmap, and this progress tracker.
- The latest application capabilities include the timer, named sessions, manual solve penalties, and rolling averages.

## Latest lint and build

| Check | Result |
| --- | --- |
| `npm run lint` | Passed, exit code 0. |
| `npm run build` | Passed, exit code 0. TypeScript and Vite completed. Vite warned about the lazy 3D chunk at approximately 504 kB minified. |

Checked with Node.js 24.16.0, npm 11.13.0, and Vite 8.3.8 on Windows.

## Recommended next task

Reproduce the overwrite by opening Timer in two tabs on the same origin and recording a solve in each. Update persistence so both solves survive reload, then cover cross-tab writes and legacy history with a regression check before adding more session features.
