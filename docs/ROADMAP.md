# Roadmap

Ship a usable desktop MVP early. The release should cover the core loop of opening the site, reading the scramble, timing a solve, and finding it again after reload. Use actual practice sessions to decide what to build next. [Progress and verification](PROGRESS.md) records the current baseline.

## Completed milestones

| Milestone | Delivered scope |
| --- | --- |
| CFOP reference | 119 static F2L, OLL, and PLL cases, a Cross guide, search, category filters, favorites, case details, and lazy 3D previews. |
| 3×3 practice timer | Configurable Space hold-and-release, red/green readiness, button timing, random-state scrambles, a 2D scramble net, and saved solve history. |
| Session tracking | Named sessions, manual penalties, best single, current ao5 and ao12, and legacy solve loading. |
| Engineering handoff | Contributor instructions, a repo overview, architecture, this roadmap, and a verified baseline in the progress tracker. |

## Planned milestones

| Priority | Milestone | Work and dependencies |
| --- | --- | --- |
| P0 | Deploy the desktop MVP | Publish the Vite build to a static HTTPS host. On the hosted site, smoke-test direct Timer entry, scramble generation and preview, keyboard timing, persistence after reload, and the Algorithms route. |
| P1 | Improve everyday practice | Use the deployed MVP to prioritize inspection, session rename, and local backup export. Add import after defining the backup format and validation behavior. Address library preview and keyboard issues that affect regular use. |
| P2 | Expand when usage justifies it | Consider standalone Statistics, Dashboard, Learning, and Settings after the core workflow is in use. Revisit cross-tab writes, database migration, mobile-specific features, and bundle optimization when measured use makes them worthwhile. |
