# Roadmap

CubeLab has shipped its first desktop MVP. Prioritize complete daily-practice workflows and small releases. Use [Progress](PROGRESS.md) for verification and open issues.

## Delivered milestones

| Milestone | Scope |
| --- | --- |
| Production MVP | 3×3 timer, sessions, local history, random-state scrambles, and CFOP reference. |
| Local workspace | Shared preferences and themes, compatible storage, versioned JSON import/export, and solve CSV. |
| Cross-tab saves | Exclusive writes, concurrent solve additions, conflict recovery, and compatible backups. |
| Everyday timing | Optional inspection, confirmed session management, and session metrics through ao100. |
| Practice review | Dashboard, trends, filtered Statistics, personal records, and session summaries. |
| Daily drills and review | Case-to-trainer links with filter return, scoped mastery and favorite pools, individual attempt review from Timer, Dashboard and Statistics, and filtered CSV export. |
| CFOP learning | Cross guide, individual case mastery, and a trainer for random, selected, and favorite cases. |
| Multi-puzzle workspace | Puzzle timers with matching previews and isolated sessions, per-puzzle records, sourced starter cases, method guides, and version 2 backups. |
| FTO and Clock archive | FTO timer, native preview, Beginner and Bencisco learning, four sourced drills, opt-in Clock, event status, and solve CSV import. |
| Verified reference collections | Complete Ortega OLL and PBL, 3×3 Four-Look choices, five checked reduction parity drills, and shared training progress. CLL, EG-1, EG-2, CFOP verification, CMLL, and COLL are complete. Fifteen LSE drills are verified. Reduction techniques have partial coverage. |

## Next milestones

| Priority | Milestone | Scope |
| --- | --- | --- |
| P0 | Recheck the scramble worker after release | Repeat the disposable FTO and opt-in Clock smoke test on production. Verify that the worker count stays bounded and the undefined event error is gone. |
| P1 | Automate browser practice regressions | Build on Node coverage for timer math, inspection, concurrency and backups. Add repeatable browser checks for keyboard timing, confirmed session operations and draft recovery. |
| P1 | Expand advanced 3×3 | Establish independent fixtures for Winter Variation, VLS, ZBLL, and EOLine before publication. |
| P1 | Expand reduction case coverage | Build on the verified wing-parity drills and the Yau/Yau5 guides with center, pairing, last-edge, and parity variants. |
| P2 | Expand other puzzle collections | Stage Pyraminx and Skewb, then Megaminx and Square-1, then FTO. Use the [coverage report](ALGORITHM-COVERAGE.md) to track gaps and verification. |
| Later | Additional puzzles | Evaluate Mirror Blocks, Fisher Cube, Windmill Cube, Axis Cube, Master Pyraminx, Kilominx, and 8×8 and larger. Enable an entry only after verifying its scramble, preview, and applicable features. |
