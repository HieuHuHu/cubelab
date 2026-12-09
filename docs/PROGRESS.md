# Progress

**2026-12-09** · Timer layout and practice flow verified in Chrome.

## Current status and evidence

| Area | Status | Evidence |
| --- | --- | --- |
| CFOP library | Implemented | Source audit found 41 F2L, 57 OLL, and 21 PLL cases with unique IDs. cubing.js resolved all main and setup sequences and all 238 alternatives as 3×3 transformations. Source links and verification tags are present in the data. This check covered notation and structure. |
| Library interactions | Implemented | Search, filters, favorites, detail, clipboard, Cross guide, and 3D preview paths are wired in the source. The earlier Chrome smoke check reached the 119-case library. These individual interactions and source-page accuracy were outside the browser verification for this audit. |
| Timer and sessions | Implemented for 3×3 practice | Chrome verified random-state scramble generation on Vite dev and production preview, the rendered 2D net, quick-tap cancellation, red/green readiness, release to start, and Space to stop. Browser checks also covered the saved hold preference, button timing, manual scramble refresh, session isolation, and penalty edits after reload. Direct checks passed for saved and legacy history, ao5, ao12, +2, and DNF. |
| Broader workspace | Placeholder or partial scope | Dashboard, Learning, Statistics, and Settings are disabled sidebar entries. Cross guidance and the statistics summary already live inside Algorithms and Timer. Inspection, session rename/removal, and import/export are pending. |

## Known issues and technical debt

- **Solve overwrite risk.** [SolveTimer.tsx](../src/components/timer/SolveTimer.tsx) loads one snapshot and writes the full session payload. If two tabs edit from different snapshots, the later write can overwrite the earlier tab’s solves or penalties. The MVP assumes one active timer tab.
- **Preview and keyboard gaps.** [AlgorithmVisualization.tsx](../src/components/algorithms/AlgorithmVisualization.tsx) removes its player mount after failure and has no retry path within that instance. [AlgorithmDetail.tsx](../src/components/algorithms/AlgorithmDetail.tsx) sets initial focus and handles Escape but lacks focus trapping and restoration.
- **Verification gap.** [AlgorithmCard.tsx](../src/components/algorithms/AlgorithmCard.tsx) hard-codes its default source label. The detail view instead uses each case's metadata. All current cases are tagged `source-verified`.
- **Maintenance.** There is no checked-in automated test suite, test script, or CI workflow. Unused scaffold assets, an unreferenced legacy Tailwind config, and unused declared Dexie and Recharts dependencies remain.

## Latest changes

- Put the clock and live scramble side by side on desktop, grouped session statistics beneath them, and aligned times, scrambles, and penalties in solve history.
- Reviewed the dark layout at desktop width and at 390 and 320 pixels. Chrome checks covered a quick Space tap, red/green arming, release to start, keyboard and button stop, scramble refresh, session isolation, and persisted penalty and hold preference.

## Latest lint and build

| Check | Result |
| --- | --- |
| `npm run lint` | Passed, exit code 0. |
| `npm run build` | Passed, exit code 0. Vite's size output includes the lazy 3D chunk at approximately 504 kB minified and a cubing.js worker asset at approximately 671 kB. |

Checked with Node.js 24.16.0, npm 11.13.0, and Vite 8.3.8 on Windows.

## Recommended next task

Deploy the static desktop MVP over HTTPS and verify one complete practice session on that origin, including a direct Timer visit, a saved solve, a penalty edit, and persistence after reload.
