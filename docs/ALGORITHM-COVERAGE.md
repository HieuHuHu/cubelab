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
| 2×2 | CLL | 42 | 42 | 42 | 0 | Complete, excluding the solved skip. |
| 2×2 | EG-1 | 43 | 43 | 43 | 0 | Complete, including 3 oriented cases. |
| 2×2 | EG-2 | 43 | 43 | 43 | 0 | Complete, including 3 oriented cases. |
| 3×3 | CFOP F2L, OLL, PLL | 41 / 57 / 21 | 119 | 119 | 3 inherited PLL alternatives excluded | Complete. One Ub alternate includes a verified starting U2. |
| 3×3 | Four-Look, 2-Look OLL | 10 | 10 | 10 | 0 | All unsolved patterns in the cited beginner reference. |
| 3×3 | Four-Look, 2-Look PLL | 6 | 6 | 6 | 1 inherited T alternative excluded from Four-Look. An Ub variant needs a starting U2. | All unsolved patterns in the cited beginner reference. |
| 3×3 | Beginner | Guide-based | 0 | 0 | 0 | Four-Look provided separately. |
| 3×3 | Roux CMLL | 42 | 42 | 42 | 0 | Complete, including 2 shared CFOP cases. |
| 3×3 | Roux LSE | 15 reference drills | 15 | 15 | 0 | 11 edge orientation and 4 edge permutation drills. Other recognition systems may use different groupings. |
| 3×3 | ZZ and COLL | 42 COLL cases | 42 | 42 | 0 | COLL is complete and shared with ZZ. EOLine drills remain. |
| 3×3 | Winter Variation, VLS, ZBLL | 27 / 432 / 493 by the listed Wiki conventions | 0 | 0 | 0 | Independent case fixtures and candidate alignment remain pending. |
| 4×4 | Reduction and Yau | Technique-based | 3 | 2 | 1 edge pairing drill | Center drills, more edge pairing and parity variants. Yau shares the two parity cases. |
| 5×5 | Reduction and Yau5 | Technique-based | 2 | 1 | 1 L2E drill | Center, pairing, and L2E families. Yau5 shares both records. |
| 6×6 | Reduction | Technique-based | 2 | 1 | 1 pairing drill | Center, pairing, and last-edge families. |
| 7×7 | Reduction | Technique-based | 2 | 1 | 1 pairing drill | Center, pairing, and last-edge families. |
| Pyraminx | Beginner and L4E | Partial starter sets | 3 | 0 | 3 | Complete L4E and add Keyhole and V-First. |
| Skewb | Beginner and Sarah’s Method | Partial starter sets | 2 | 0 | 2 | Separate intermediate and advanced case collections. |
| Megaminx | Basic Last Layer | Partial starter set | 3 | 0 | 3 | Beginner and S2L guidance and full orientation/permutation families. |
| Square-1 | Beginner | Partial starter set | 4 | 0 | 4 | Physical slices pass. Verify recognition, shape transitions, CSP, EO, CO, EP, CP, and parity outcomes. |
| FTO | Beginner and Bencisco | Partial starter sets | 4 | 0 | 4 pass stage checks | Verify exact starting holds and stage recognition independently before promotion or expansion. |
| Clock | Beginner | Legacy guide | 0 | 0 | 0 | Guide and saved practice remain available with legacy puzzles enabled. |

The Ortega starting diagrams use the HCubist sticker patterns and the five published PBL bar configurations. Four-Look recognition is checked against orientation patterns and permutations described by [CubeSkills](https://www.cubeskills.com/tutorials/4-look-last-layer) and [Speedcubing.org](https://speedcubing.org/pages/4-look-last-layer-tutorial). Its choices reuse the existing CFOP cases. Reduction parity checks use the two wing positions on the targeted edge of each size and validate color-equivalent centers. The existing per-case links identify the published sequences.

## 2×2 last-layer evidence

The CLL, EG-1, and EG-2 records use one published sequence and source setup per twisted case from [Cube Trainer at 8127297](https://github.com/cellonty/cube-trainer/blob/81272971cc1e212a32645badf3292ea7153d8746/lib/data/alg_data.dart#L1651), which attributes its case data to SpeedCubeDB. See the [MIT notice](CUBE-TRAINER-MIT.txt). The three additional oriented cases use [Cube Tools](https://bradleykh.github.io/CubeTools/tutorials/2x2-advanced/eg/#oriented). The other five share existing Ortega IDs. The original CLL Sune 1 ID is retained.

The validator checks the source hold, corner orientation family, bottom-layer bar count, and full solve in cubing.js. It independently enumerates top corner permutations and legal twists, then compares the complete set of patterns up to U alignment and side-color reference. This catches duplicate and missing cases, even when every sequence in a dataset solves its own diagram.

## 3×3 verification evidence and next gate

CFOP recognition uses a compact reference key for each of the 119 published setups from the separately maintained [Cube Trainer data](https://github.com/cellonty/cube-trainer/blob/81272971cc1e212a32645badf3292ea7153d8746/lib/data/alg_data.dart#L7). The Cubing.js checker compares the displayed state with that key and tests the actual solution goal. It checks the F2L target pair with the cross and other slots protected, OLL with the first two layers protected, and PLL permutation up to U alignment. Aa, Ab, and T each had one inherited alternate that fails the canonical full-PLL hold. Their raw references remain available for the audit. The verified library excludes those variants.

CMLL and COLL compare their case coverage against all 42 unsolved corner classes and verify the solved-block or oriented-cross prerequisites. LSE checks the named edge-orientation layouts or edge permutations and the resulting edge stage. The setup and one variant for each new drill are anchored in [Cube Trainer's CMLL and LSE data](https://github.com/cellonty/cube-trainer/blob/81272971cc1e212a32645badf3292ea7153d8746/lib/data/alg_data.dart#L1223) or [its COLL data](https://github.com/cellonty/cube-trainer/blob/81272971cc1e212a32645badf3292ea7153d8746/lib/data/alg_data.dart#L829).

The [MIT Winter Variation package](https://jsr.io/@moishy/algsets/doc/wv) derives recognition from its primary algorithms. That leaves the independent starting-pattern gate unresolved. VLS sources use different coverage conventions, with [HCubist listing 189](https://hcubist.com/learn/algorithms/zbll/) and [Cubemuch listing 432](https://cubemuch.com/en/algs/3x3/). ZBTrain is a candidate for the [472 non-PLL ZBLL cases](https://github.com/loltreeman/ZBTrain), but its case identities and starting alignments still need to be checked against an independent fixture. These advanced sets remain pending, along with EOLine drills and the later puzzle phases.

## FTO stage evidence

The validator now checks that each published FTO drill preserves the edges and returns its displayed state to solved. The beginner center cycle moves exactly three center pieces while leaving corners solved. The two triple drills move three corners and inner centers. Double Flip keeps corners in place, flips two, and moves four center pieces. The center cycle and left-side insertion are also recorded in the independent written beginner reference. The drill renders still use reversed solutions, so exact case holds and recognition remain open. [Speedcubing.org beginner guide](https://speedcubing.org/pages/how-to-solve-an-fto) · [Chris Choi's Bencisco guide](https://www.youtube.com/watch?v=6JT2tU00ccs)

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
