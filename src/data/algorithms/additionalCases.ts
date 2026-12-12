import { Alg } from 'cubing/alg'
import type { PuzzleCase } from '../../types/algorithm'
import { ortegaCases } from './ortegaCases'

type Entry = Omit<PuzzleCase, 'caseNumber' | 'verificationStatus' | 'visualizationSetup'> & {
  setup?: string
  verificationStatus?: PuzzleCase['verificationStatus']
}

const bigFour = 'https://www.cubeskills.com/uploads/pdf/tutorials/beginners-method-for-solving-the-4x4-cube.pdf'
const bigFive = 'https://cubeskills.com/uploads/pdf/tutorials/last-2-edges-algorithms-5x5.pdf'
const mega = 'https://www.cubeskills.com/uploads/pdf/tutorials/intermediate-megaminx-techniques.pdf'
const sq1 = 'https://hcubist.com/learn/algorithms/square1-intermediate/'

const ftoGuide = 'https://speedcubing.org/pages/how-to-solve-an-fto'
const bencisco = 'https://www.youtube.com/watch?v=6JT2tU00ccs'

const entries: Entry[] = [
  {
    id: '222-cll-sune-1', puzzle: '222', method: 'cll', category: 'Sune',
    name: 'CLL Sune 1', notation: "L' U2 L U2 L F' L' F",
    recognition: 'Keep the complete first layer on the bottom. Match the side stickers as well as the single oriented U corner.',
    sourceUrl: 'https://www.speedcubedb.com/a/2x2/CLL/CLL_Sune_1',
  },
  {
    id: '444-reduction-edge-pair', puzzle: '444', method: 'reduction', category: 'Edge Pairing',
    name: 'Last Two Edges', notation: "Uw' R U R' F R' F' R Uw",
    recognition: 'With the centers built, put the two incomplete edge pairs in the front slots shown in the diagram.',
    sourceUrl: bigFour + '#page=3',
  },
  {
    verificationStatus: 'model-verified',
    id: '444-reduction-oll-parity', puzzle: '444', method: 'reduction', category: 'OLL Parity',
    name: 'Flipped Edge Pair', notation: "2R2 B2 U2 2L U2 2R' U2 2R U2 F2 2R F2 2L' B2 2R2",
    recognition: 'Hold the flipped edge pair at UF. 2R and 2L each turn one inner slice, written r and l in the source.',
    sourceUrl: 'https://www.youtube.com/watch?v=--cW3oTcaj0',
  },
  {
    verificationStatus: 'model-verified',
    id: '444-reduction-pll-parity', puzzle: '444', method: 'reduction', category: 'PLL Parity',
    name: 'Opposite Edge Swap', notation: '2R2 U2 2R2 Uw2 2R2 Uw2 U2',
    recognition: 'Two opposite paired edges are exchanged. 2R is the single inner right slice, written r in the source.',
    sourceUrl: bigFour + '#page=3',
  },
  {
    id: '555-reduction-l2e', puzzle: '555', method: 'reduction', category: 'Last Two Edges',
    name: 'Re-pair the Last Two Edges', notation: "Rw' U' R' U R' F R F' Rw",
    recognition: 'Align the incomplete edge groups to match the diagram. The centers should already be built.',
    sourceUrl: bigFive + '#page=1',
  },
  {
    verificationStatus: 'model-verified',
    id: '555-reduction-edge-parity', puzzle: '555', method: 'reduction', category: 'Edge Parity',
    name: 'One Unpaired Final Edge',
    notation: "2R2 B2 U2 2L U2 2R' U2 2R U2 F2 2R F2 2L' B2 2R2",
    recognition: 'Two wings are flipped relative to the middle edge at UF. 2R and 2L each turn one inner slice.',
    sourceUrl: 'https://rubik-cube.net/guide/5x5/',
  },
  {
    id: '666-reduction-inner-pair', puzzle: '666', method: 'reduction', category: 'Edge Pairing',
    name: 'Pair the Inner Wings', notation: "3Uw' R U R' F R' F' R 3Uw",
    recognition: 'Use the innermost pair of wings. Open the top three layers, flip the working edge group, then restore the slice.',
    sourceUrl: 'https://strefa-kostek.pl/en/kursy/how-to-solve-a-6x6-cube',
  },
  {
    verificationStatus: 'model-verified',
    id: '666-reduction-inner-wing-parity', puzzle: '666', method: 'reduction', category: 'Edge Parity',
    name: 'Flip the Inner Wings', notation: "3R2 B2 U2 3L U2 3R' U2 3R U2 F2 3R F2 3L' B2 3R2",
    recognition: 'Hold the flipped inner wings at UF. 3R and 3L each turn just the third slice from that side.',
    sourceUrl: 'https://speedcubing.org/pages/6x6x6-1',
  },
  {
    id: '777-reduction-outer-pair', puzzle: '777', method: 'reduction', category: 'Edge Pairing',
    name: 'Store an Outer Wing Pair', notation: "Uw' R U R' Uw",
    recognition: 'Use the matching outer wings in the working slice. Store the paired group out of that slice before restoring it.',
    sourceUrl: 'https://www.youtube.com/watch?v=Y1phqqaSzfQ',
  },
  {
    verificationStatus: 'model-verified',
    id: '777-reduction-outer-wing-parity', puzzle: '777', method: 'reduction', category: 'Edge Parity',
    name: 'Flip the Outer Wings', notation: "2R2 B2 U2 2L U2 2R' U2 2R U2 F2 2R F2 2L' B2 2R2",
    recognition: 'Hold the flipped outer wings at UF. The inner wings and middle edge stay paired.',
    sourceUrl: 'https://www.youtube.com/watch?v=Y1phqqaSzfQ',
  },
  {
    id: 'pyram-beginner-sledge', puzzle: 'pyram', method: 'beginner', category: 'Last Three Edges',
    name: 'Sledge', notation: "R' L R L'", setup: "L R' L' R",
    recognition: 'Match the side stickers of the remaining three edges with the solved tips lined up.',
    sourceUrl: 'https://www.speedcubedb.com/a/Pyraminx/L4E',
  },
  {
    id: 'pyram-beginner-hedge', puzzle: 'pyram', method: 'beginner', category: 'Last Three Edges',
    name: 'Hedge', notation: "L R' L' R", setup: "R' L R L'",
    recognition: 'Use the mirror trigger when the edge pattern is reversed.',
    sourceUrl: 'https://www.speedcubedb.com/a/Pyraminx/L4E',
  },
  {
    id: 'pyram-l4e-two-flip', puzzle: 'pyram', method: 'l4e', category: 'Flipped Edges',
    name: 'Two Flipped Edges', notation: "R' U L' U' L U' R U", setup: "U' R' U L' U L U' R",
    recognition: 'Match the two flipped edges after building the V. The final U aligns the layer.',
    sourceUrl: 'https://www.speedcubedb.com/a/Pyraminx/L4E/2_Flip',
  },
  {
    id: 'skewb-beginner-center-u', puzzle: 'skewb', method: 'beginner', category: 'Centers',
    name: 'Three-Center Cycle', notation: "F' UL F UL' y2 F' UL F UL'",
    recognition: 'Use two sledges with a half-turn of the puzzle between them. The moves use the source’s cubing.js notation.',
    sourceUrl: 'https://cubing.szepesnora.com/algs/skewb/pll',
  },
  {
    id: 'skewb-sarah-center-z', puzzle: 'skewb', method: 'sarah', category: 'Centers',
    name: 'Z Center Permutation', notation: "(F' UL F UL')3",
    recognition: 'Two center pairs are exchanged. Use three sledges in the same grip.',
    sourceUrl: 'https://cubing.szepesnora.com/algs/skewb/pll',
  },
  {
    id: 'minx-last-layer-edge-orientation', puzzle: 'minx', method: 'last-layer', category: 'Edge Orientation',
    name: 'Orient Two Star Edges', notation: "F R U R' U' F'",
    recognition: 'Align the upward-facing star stickers with the diagram before orienting the remaining edges.',
    sourceUrl: mega + '#page=1',
  },
  {
    id: 'minx-last-layer-corner-orientation', puzzle: 'minx', method: 'last-layer', category: 'Corner Orientation',
    name: 'Corner Sune', notation: "R U R' U R U2' R'",
    recognition: 'Match the direction of the twisted corners while keeping the completed star on top.',
    sourceUrl: mega + '#page=1',
  },
  {
    id: 'minx-last-layer-edge-permutation', puzzle: 'minx', method: 'last-layer', category: 'Edge Permutation',
    name: 'Last-Layer Edge Cycle', notation: "R2 U2' R2' U' R2 U2' R2'",
    recognition: 'Match the oriented star to the side centers and locate the edges that still need to cycle.',
    sourceUrl: mega + '#page=2',
  },
  {
    id: 'sq1-beginner-shape', puzzle: 'sq1', method: 'beginner', category: 'Cube Shape',
    name: 'Kite / Kite', notation: '/', setup: '/',
    recognition: 'Line up the two kite-shaped layers so the slice is clear.',
    sourceUrl: 'https://hcubist.com/learn/algorithms/square1-cube-shape/',
  },
  {
    id: 'sq1-beginner-co', puzzle: 'sq1', method: 'beginner', category: 'Orientation',
    name: 'Corner Orientation 2–2', notation: '(1, 0) / (-1, 0)',
    recognition: 'Each layer has two corners from the opposite layer. Match both layers to the diagram.',
    sourceUrl: sq1,
  },
  {
    id: 'sq1-beginner-cp', puzzle: 'sq1', method: 'beginner', category: 'Permutation',
    name: 'Solved / Adjacent Corner Swap', notation: '/ (-3, 3) / (0, -3) / (3, 0) / (-3, 0) / (3, 0) /',
    recognition: 'One layer has solved corners and the other has an adjacent corner swap.',
    sourceUrl: sq1,
  },
  {
    id: 'sq1-beginner-parity', puzzle: 'sq1', method: 'beginner', category: 'Parity',
    name: 'Odd Last-Layer Permutation',
    notation: '/ (-3, 0) / (0, -3) / (2, 0) / (0, 2) / (-2, 0) / (4, 0) / (0, -2) / (0, 2) / (-4, 1) / (3, 0) /',
    recognition: 'Use when the last layer has odd permutation parity. Keep the bottom layer in the orientation shown.',
    sourceUrl: 'https://www.jaapsch.net/puzzles/square1.htm',
  },
  {
    id: 'fto-beginner-center-cycle', puzzle: 'fto', method: 'beginner', category: 'Last Centers',
    name: 'Three-Center Cycle', notation: "R L R' L' r R' L R L' r'",
    recognition: 'The edges and corners are already solved. Locate the three inner centers that need to cycle.',
    sourceUrl: ftoGuide,
  },
  {
    id: 'fto-bencisco-sledge', puzzle: 'fto', method: 'bencisco', category: 'Triples',
    name: 'Sledge', notation: "R' L R L'",
    recognition: 'Practice moving corners and their triangles while all edges stay in place.',
    sourceUrl: bencisco + '&t=1757s',
  },
  {
    id: 'fto-bencisco-bottom-triple', puzzle: 'fto', method: 'bencisco', category: 'Triples',
    name: 'Last Bottom Triple Insert', notation: "L R L' R'",
    recognition: 'Match the last bottom corner and its two triangles to the diagram before inserting the triple.',
    sourceUrl: bencisco + '&t=2016s',
  },
  {
    id: 'fto-bencisco-double-flip', puzzle: 'fto', method: 'bencisco', category: 'Last Three Triples',
    name: 'Double Flip', notation: "R B' R' B R' L R L'",
    recognition: 'Two corners need reorienting. Check the four associated triangle stickers to match the hold.',
    sourceUrl: bencisco + '&t=2526s',
  },
]

// Use the published setup when supplied. Otherwise render the representative
// practice state reached by reversing the published algorithm from solved.
const starterCases: PuzzleCase[] = entries.map(({ setup, verificationStatus = 'source-verified', ...entry }, index) => ({
  ...entry,
  caseNumber: index + 1,
  verificationStatus,
  visualizationSetup: setup ?? new Alg(entry.notation).invert().toString(),
}))

export const additionalCases = [...ortegaCases, ...starterCases]
