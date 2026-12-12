import { Alg } from 'cubing/alg'
import type { AdditionalCaseId } from './caseIds'
import type { PuzzleCase } from '../../types/algorithm'

export const ortegaSource = 'https://hcubist.com/downloads/HCubist-2x2-Ortega-Sheet.pdf'
export const ortegaAttribution = 'Hitesh Kumar Bhuwalka, HCubist'

type OrtegaEntry = Pick<PuzzleCase, 'name' | 'notation' | 'nickname' | 'recognition' | 'alternatives'> & {
  id: AdditionalCaseId
} & ({ topTwists: string; bars?: never } | { bars: [number, number]; topTwists?: never })

// Twist slots are UFR, UBR, ULB, UFL. Values come from the source’s yellow
// sticker diagrams. PBL counts matching side bars on top and bottom.
export const ortegaEntries: readonly OrtegaEntry[] = [
  {
    id: "222-ortega-sune",
    name: "Sune",
    notation: "R U R' U R U2 R'",
    recognition: "One corner shows yellow on top. Of the other three, match the front-facing yellow sticker before starting.",
    topTwists: "2220",
  },
  {
    id: "222-ortega-anti-sune",
    name: "Anti-Sune",
    notation: "R U2 R' U' R U' R'",
    nickname: ["Antisune"],
    recognition: "One corner shows yellow on top. The other three twist in the opposite direction from Sune.",
    topTwists: "1011",
  },
  {
    id: "222-ortega-h",
    name: "H",
    notation: "R2 U2 R U2 R2",
    nickname: ["Double Headlights"],
    recognition: "No corner shows yellow on top. Look for two pairs of yellow side stickers on opposite faces.",
    topTwists: "2121",
    alternatives: ["R2 U2 R' U2 R2"],
  },
  {
    id: "222-ortega-pi",
    name: "Pi",
    notation: "F R U R' U' R U R' U' F'",
    nickname: ["Bruno"],
    recognition: "No corner shows yellow on top. Only one side has a matching yellow pair.",
    topTwists: "2112",
  },
  {
    id: "222-ortega-u",
    name: "U",
    notation: "F R U R' U' F'",
    nickname: ["Headlights"],
    recognition: "Two adjacent yellow stickers face up. The other two yellow stickers face the same side.",
    topTwists: "0012",
    alternatives: ["U2 F U R U' R' F'"],
  },
  {
    id: "222-ortega-t",
    name: "T",
    notation: "R U R' U' R' F R F'",
    nickname: ["Chameleon"],
    recognition: "Two adjacent yellow stickers face up. The other yellow stickers face opposite sides.",
    topTwists: "0021",
  },
  {
    id: "222-ortega-l",
    name: "L",
    notation: "F' R U R' U' R' F R",
    nickname: ["Bowtie"],
    recognition: "Two diagonally opposite yellow stickers face up.",
    topTwists: "2010",
  },
  {
    id: "222-ortega-adjacent-top",
    name: "Adjacent Swap on Top",
    notation: "R' F R F' R U2 R' U R U2 R'",
    nickname: ["One Bar on Top"],
    recognition: "The bottom layer is solved. Turn U to match the top layer’s single bar to the preview.",
    bars: [1,4],
  },
  {
    id: "222-ortega-diagonal-top",
    name: "Diagonal Swap on Top",
    notation: "R U R U' R' F R' F' R U R' U' R' F R F' U",
    nickname: ["No Bars on Top"],
    recognition: "The bottom layer is solved. The top layer has no matching side bar.",
    bars: [0,4],
  },
  {
    id: "222-ortega-adjacent-both",
    name: "Adjacent Swaps on Both Layers",
    notation: "R2 U' R2 U2 F2 U' R2",
    nickname: ["Two Bars"],
    recognition: "Both faces are oriented and each layer has one matching side bar. Align the bars as shown.",
    bars: [1,1],
  },
  {
    id: "222-ortega-opp-opp",
    name: "Diagonal Swap on Both Layers",
    notation: "R2 F2 R2",
    nickname: ["Opposite / Opposite"],
    recognition: "Both faces are oriented and neither layer has a matching side bar.",
    bars: [0,0],
  },
  {
    id: "222-ortega-adjacent-diagonal",
    name: "Adjacent Top, Diagonal Bottom",
    notation: "U2 R' U R' F2 R F' R",
    nickname: ["One Bar"],
    recognition: "The top layer has one matching side bar. The bottom layer has none. For the reverse case, turn the cube over first.",
    bars: [1,0],
  },
]

export const ortegaCases: PuzzleCase[] = ortegaEntries.map(({ id, name, notation, nickname, recognition, alternatives, bars }, index) => ({
  id, name, notation, nickname, recognition, alternatives,
  puzzle: '222',
  method: 'ortega',
  category: bars ? 'PBL' : 'OLL',
  caseNumber: bars ? index - 6 : index + 1,
  visualizationSetup: new Alg(notation).invert().toString(),
  startingOrientation: 'z2',
  expectedResult: bars ? 'Both layers are permuted. Align the top and bottom turns if needed.' : 'All four top corners face up and the white face stays on the bottom.',
  sourceUrl: ortegaSource + (bars ? '#page=3' : '#page=2'),
  attribution: ortegaAttribution,
  verificationStatus: 'model-verified',
}))
