# Algorithm coverage and source policy

## Source policy

- Start with original method documentation or an established algorithm database. Record the author or publisher and the exact case or guide URL. Use a second reference when diagrams, notation, or naming disagree.
- Store individual move sequences, original recognition notes, and model-generated diagrams. Link to the source’s instructional text, images, videos, and bulk tables. Check redistribution terms before importing any dataset. A public page alone does not grant permission to copy its assets or database.
- Define a recognition state independently of the solution. Translate the source diagram, cubie assignments, or stage prerequisites into explicit checks. A reversed solution may generate a rendering setup after those independent checks pass.
- Confirm the primary and every published alternative against the same setup and stage. Record any pre-AUF in the displayed sequence. Check protected pieces, orientation, and end state. Use physical cut checks for Square-1 and explicit wing or center orbits for reduction cases.
- Preserve case IDs. Keep collection membership separate from case records, so favorites and mastery follow the same case across collections.
- A source-listed case has attribution. Model verification also requires independent recognition and result checks. Count those separately, and list rejected candidates or unresolved gaps.

## Phase 1 baseline

The audit covers 119 CFOP cases and 28 starter cases. All 147 have unique IDs, HTTPS source URLs, legal setup and primary moves, and legal alternative moves where supplied. The audit checks Square-1 cuts at every slice. It does not establish that each legacy sequence matches the source’s named recognition case or that each alternative solves that case. The move audit alone does not confer model verification. The later stage checks are listed below.

## Implemented coverage

Counts refer to cases. Rows that share canonical IDs overlap. The source-reviewed baseline includes legacy cases whose move legality passed but whose full recognition and solution claims still need independent checks.

| Puzzle | Method and set | Expected | Implemented | Model verified | Rejected or pending verification | Remaining gap |
| --- | --- | ---: | ---: | ---: | --- | --- |
| 2×2 | Ortega OLL | 7 | 7 | 7 | 0 | Complete, excluding the solved skip. |
| 2×2 | Ortega PBL | 5 | 5 | 5 | 0 | Complete using the five-case convention in the HCubist sheet. Flip the cube for the reversed adjacent/diagonal hold. |
| 2×2 | CLL | 42 | 3 | 2 | 1 existing Sune case needs independent placement checks | Remaining twisted corner cases. |
| 2×2 | EG-1 | 43, including PBL | 1 | 1 | 0 published | Remaining EG-1 cases. |
| 2×2 | EG-2 | 43, including PBL | 2 | 2 | 0 published | Remaining EG-2 cases. |
| 3×3 | CFOP F2L, OLL, PLL | 41 / 57 / 21 | 119 | 16 within Four-Look | 103 outside Four-Look lack independent checks in this validator | Finish recognition and outcome audit. |
| 3×3 | Four-Look, 2-Look OLL | 10 | 10 | 10 | 0 | All unsolved patterns in the cited beginner reference. |
| 3×3 | Four-Look, 2-Look PLL | 6 | 6 | 6 | 1 inherited T alternative excluded from Four-Look. An Ub variant needs a starting U2. | All unsolved patterns in the cited beginner reference. |
| 3×3 | Beginner, Roux, ZZ | Guide-based | 0 | 0 | 0 | CMLL (42), LSE drills, EOLine drills, and ZZ last-layer collections. |
| 3×3 | COLL, Winter Variation, VLS, ZBLL | 42 / 27 / 432 / 493 by the listed Wiki conventions | 0 | 0 | 0 | Source-reviewed setups and licensing for all four. |
| 4×4 | Reduction and Yau | Technique-based | 3 | 2 | 1 edge pairing drill | Center drills, more edge pairing and parity variants. Yau shares the two parity cases. |
| 5×5 | Reduction and Yau5 | Technique-based | 2 | 1 | 1 L2E drill | Center, pairing, and L2E families. Yau5 shares both records. |
| 6×6 | Reduction | Technique-based | 2 | 1 | 1 pairing drill | Center, pairing, and last-edge families. |
| 7×7 | Reduction | Technique-based | 2 | 1 | 1 pairing drill | Center, pairing, and last-edge families. |
| Pyraminx | Beginner and L4E | Partial starter sets | 3 | 0 | 3 | Complete L4E and add Keyhole and V-First. |
| Skewb | Beginner and Sarah’s Method | Partial starter sets | 2 | 0 | 2 | Separate intermediate and advanced case collections. |
| Megaminx | Basic Last Layer | Partial starter set | 3 | 0 | 3 | Beginner and S2L guidance and full orientation/permutation families. |
| Square-1 | Beginner | Partial starter set | 4 | 0 | 4 | Physical slices pass. Verify recognition, shape transitions, CSP, EO, CO, EP, CP, and parity outcomes. |
| FTO | Beginner and Bencisco | Partial starter sets | 4 | 0 | 4 awaiting reusable start-state checks | Integrate start-state recognition checks for triples, centers, and last-layer drills. |
| Clock | Beginner | Legacy guide | 0 | 0 | 0 | Guide and saved practice remain available with legacy puzzles enabled. |

The Ortega starting diagrams use the HCubist sticker patterns and the five published PBL bar configurations. Four-Look recognition is checked against orientation patterns and permutations described by [CubeSkills](https://www.cubeskills.com/tutorials/4-look-last-layer) and [Speedcubing.org](https://speedcubing.org/pages/4-look-last-layer-tutorial). Its choices reuse the existing CFOP cases. Reduction parity checks use the two wing positions on the targeted edge of each size and validate color-equivalent centers. The existing per-case links identify the published sequences.

## Reference inventory

| Puzzle | Method or set | Reference and scope |
| --- | --- | --- |
| 2×2 | Ortega OLL and PBL, CLL, EG-1, EG-2 | [HCubist Ortega sheet](https://hcubist.com/downloads/HCubist-2x2-Ortega-Sheet.pdf), [SpeedCubeDB 2×2 index](https://www.speedcubedb.com/a/2x2), [CLL method](https://www.speedsolving.com/wiki/index.php/CLL_Method), [EG method](https://www.speedsolving.com/wiki/index.php/EG). |
| 3×3 | Beginner and 2-look, Roux, ZZ, COLL, Winter Variation, VLS, ZBLL | [CubeSkills four-look last layer](https://www.cubeskills.com/tutorials/4-look-last-layer), [J Perm OLL](https://jperm.net/algs/2lookoll), [J Perm PLL](https://jperm.net/algs/2lookpll), [Roux method](https://www.speedsolving.com/wiki/index.php?title=Roux_method), [COLL](https://www.speedsolving.com/wiki/index.php?title=COLL), [Winter Variation](https://www.speedsolving.com/wiki/index.php/Winter_Variation), [VLS](https://www.speedsolving.com/wiki/index.php/VLS), [ZBLL](https://www.speedsolving.com/wiki/index.php?title=ZBLL). |
| 4×4–7×7 | Reduction, Yau, Yau5, edges and parity | [CubeSkills reduction](https://www.cubeskills.com/tutorials/beginners-method-for-solving-the-4x4-cube), [Yau](https://www.cubeskills.com/tutorials/intermediate-tips-and-yau-method), [Yau5](https://www.cubeskills.com/uploads/pdf/tutorials/the-yau5-method.pdf), [edge pairing](https://www.speedsolving.com/wiki/index.php/Freeslice_edge_pairing). |
| Pyraminx, Skewb, Megaminx | Method guides and case families | [SpeedCubeDB Pyraminx L4E](https://www.speedcubedb.com/a/Pyraminx/L4E), [Sarah's Skewb method](https://sarah.cubing.net/skewb/my-method.html), [CubeSkills Megaminx](https://www.cubeskills.com/uploads/pdf/tutorials/intermediate-megaminx-techniques.pdf), [HCubist puzzle index](https://hcubist.com/learn/). |
| Square-1 | Shape, CSP, CO, EO, CP, EP, parity | [Jaap Scherphuis](https://www.jaapsch.net/puzzles/square1.htm), [CubeRoot Square-1](https://cuberoot.me/alg/sq1), [Brandon Lin's guide](https://brandonlin.com/cubing/sq1tutorial.html). |
| FTO | Beginner, Bencisco and notation | [Beginner guide](https://speedcubing.org/pages/how-to-solve-an-fto), [Chris Choi’s Bencisco guide](https://www.youtube.com/watch?v=6JT2tU00ccs), [CubeRoot notation](https://cuberoot.me/alg/fto/notation). |
| Clock | Legacy method guide | [Jaap Scherphuis](https://www.jaapsch.net/puzzles/clock.htm#sol). |
