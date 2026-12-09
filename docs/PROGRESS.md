# Progress

**2026-12-09** · F2L, OLL, and PLL previews now share a yellow-top, white-bottom orientation.

## Current status and evidence

| Area | Status | Evidence |
| --- | --- | --- |
| CFOP library | Implemented | Source audit found 41 F2L, 57 OLL, and 21 PLL cases with unique IDs. cubing.js resolved all main and setup sequences and all 238 alternatives as 3×3 transformations. Source links and verification tags are present in the data. This check covered notation and structure. |
| Library interactions | Implemented | Chrome verified search and reset, category and favorite filters, Cross, representative F2L/OLL/PLL thumbnails, 3D details, main and alternative copying, and Escape with return focus. |
| Timer and sessions | Implemented for 3×3 practice | Chrome verified random-state scramble generation on Vite dev and production preview, the rendered 2D net, quick-tap cancellation, red/green readiness, release to start, and Space to stop. Browser checks also covered the saved hold preference, button timing, manual scramble refresh, session isolation, and penalty edits after reload. Direct checks passed for saved and legacy history, ao5, ao12, +2, and DNF. |
| Broader workspace | Placeholder or partial scope | Dashboard, Learning, Statistics, and Settings are disabled sidebar entries. Cross guidance and the statistics summary already live inside Algorithms and Timer. Inspection, session rename/removal, and import/export are pending. |

## Known issues and technical debt

- **Solve overwrite risk.** [SolveTimer.tsx](../src/components/timer/SolveTimer.tsx) loads one snapshot and writes the full session payload. If two tabs edit from different snapshots, the later write can overwrite the earlier tab’s solves or penalties. The MVP assumes one active timer tab.
- **3D preview.** Detail playback depends on browser 3D rendering. A failed detail render shows a placeholder.
- **Maintenance.** There is no checked-in automated test suite, test script, or CI workflow. Unused scaffold assets, an unreferenced legacy Tailwind config, and unused declared Dexie and Recharts dependencies remain.

## Latest changes

- Aligned case thumbnails and 3D playback with yellow on U and white on D. Verified thumbnail centers and the start and end states of all 119 cases with cubing.js. Checked F2L Details and playback in Chrome.

- Added three-face F2L diagrams, an explicit Play button in case details, and confirmed removal of individual solves. Chrome verified F2L artwork, playback through the end of the timeline, and deletion of a test solve while keeping the other solve after reload.
- Restyled PLL thumbnails after the supplied CubeSkills reference, with a yellow top face, side sticker strips, and arrows derived from each case setup. OLL uses a top-down yellow/gray view. Chrome verified representative cases, including the two swaps in H-perm.
- Unified the sidebar, Timer, library, and details with shared graphite tokens, compact controls, and visible keyboard focus.
- Fixed blank library previews with static 2D images derived from the existing case setups. Details retain interactive 3D playback.
- Rechecked keyboard timing, matching saved scrambles, DNF, and the saved hold setting after reload.

## Latest lint and build

| Check | Result |
| --- | --- |
| `npm run lint` | Passed, exit code 0. |
| `npm run build` | Passed, exit code 0. Vite's size output includes the lazy 3D chunk at approximately 504 kB minified and a cubing.js worker asset at approximately 671 kB. |

Checked with Node.js 24.16.0, npm 11.13.0, and Vite 8.3.8 on Windows.

## Recommended next task

Deploy the static desktop MVP over HTTPS and verify one complete practice session on that origin, including a direct Timer visit, a saved solve, a penalty edit, and persistence after reload.
