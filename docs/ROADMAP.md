# Roadmap

[Progress and verification](PROGRESS.md) records the evidence for the current baseline. Priorities below are a proposed implementation order.

## Completed milestones

| Milestone | Delivered scope |
| --- | --- |
| CFOP reference | 119 static F2L, OLL, and PLL cases, a Cross guide, search, category filters, favorites, case details, and lazy 3D previews. |
| 3×3 practice timer | Practice scramble generation, Space and button timing, and saved solve history. |
| Session tracking | Named sessions, manual penalties, best single, current ao5 and ao12, and legacy solve loading. |
| Engineering handoff | Contributor instructions, a repo overview, architecture, this roadmap, and a verified baseline in the progress tracker. |

## Planned milestones

| Priority | Milestone | Work and dependencies |
| --- | --- | --- |
| P0 | Protect solve data | Reproduce and fix cross-tab overwrites. Add regression coverage for concurrent writes, legacy migration, and penalty-aware statistics. Preserve existing saved sessions throughout. |
| P1 | Harden library interactions | Improve preview recovery and modal keyboard behavior. Add a case-data check for unique IDs and compatible notation. Preview changes depend on browser checks for cards and details. |
| P1 | Finish the practice workflow | Add inspection and session management controls such as rename and confirmed removal. Add backup export and validated import once the storage contract is stable. Evaluate random-state generation with a production-browser check. |
| P2 | Expand the workspace | Build Statistics and then a Dashboard from the validated session data. Build Settings as persisted preferences become necessary. Extend the Cross guide into Learning after defining the lesson scope. |
