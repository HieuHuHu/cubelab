import type { PuzzleId } from '../puzzles'
import { advancedRows } from './advancedCases'
import { lastLayerCases, lastLayerSource } from './lastLayerCases'

export type AlgorithmSet = {
  id: string
  name: string
  sourceUrl: string
  groups: readonly { name: string; caseIds: readonly string[] }[]
}

const ortegaSource = 'https://hcubist.com/downloads/HCubist-2x2-Ortega-Sheet.pdf'
const fourLookSource = 'https://www.cubeskills.com/tutorials/4-look-last-layer'

export const ortegaSets: readonly AlgorithmSet[] = [
  {
    id: 'oll', name: 'Ortega OLL', sourceUrl: ortegaSource + '#page=2',
    groups: [
      { name: 'One Oriented Corner', caseIds: ['222-ortega-sune', '222-ortega-anti-sune'] },
      { name: 'No Oriented Corners', caseIds: ['222-ortega-h', '222-ortega-pi'] },
      { name: 'Two Oriented Corners', caseIds: ['222-ortega-u', '222-ortega-t', '222-ortega-l'] },
    ],
  },
  {
    id: 'pbl', name: 'Ortega PBL', sourceUrl: ortegaSource + '#page=3',
    groups: [
      { name: 'Top Layer Only', caseIds: ['222-ortega-adjacent-top', '222-ortega-diagonal-top'] },
      { name: 'Both Layers', caseIds: ['222-ortega-adjacent-both', '222-ortega-opp-opp', '222-ortega-adjacent-diagonal'] },
    ],
  },
]

export const fourLookSets: readonly AlgorithmSet[] = [
  {
    id: 'two-look-oll', name: '2-Look OLL', sourceUrl: fourLookSource,
    groups: [
      { name: 'Edge Orientation', caseIds: ['oll-2', 'oll-44', 'oll-45'] },
      { name: 'Corner Orientation', caseIds: ['oll-27', 'oll-26', 'oll-25', 'oll-23', 'oll-24', 'oll-21', 'oll-22'] },
    ],
  },
  {
    id: 'two-look-pll', name: '2-Look PLL', sourceUrl: fourLookSource,
    groups: [
      { name: 'Corner Permutation', caseIds: ['pll-t', 'pll-y'] },
      { name: 'Edge Permutation', caseIds: ['pll-ua', 'pll-ub', 'pll-h', 'pll-z'] },
    ],
  },
]

const sharedOrientedCases = {
  cll: ['222-ortega-adjacent-top', '222-ortega-diagonal-top'],
  'eg-1': ['222-ortega-adjacent-both'],
  'eg-2': ['222-ortega-adjacent-diagonal', '222-ortega-opp-opp'],
} as const

export const lastLayerSets: readonly AlgorithmSet[] = (['cll', 'eg-1', 'eg-2'] as const).map(id => {
  const cases = lastLayerCases.filter(row => row.method === id)
  return {
    id, name: id.toUpperCase(), sourceUrl: lastLayerSource,
    groups: ['Sune', 'Anti-Sune', 'H', 'Pi', 'U', 'T', 'L', 'Oriented Corners'].map(name => ({
      name,
      caseIds: [
        ...cases.filter(row => row.category === name).map(row => row.id),
        ...(name === 'Oriented Corners' ? sharedOrientedCases[id] : []),
      ],
    })),
  }
})

export const advancedSets: readonly AlgorithmSet[] = (['cmll', 'lse', 'coll'] as const).map(id => {
  const rows = advancedRows.filter(row => row[2] === id)
  const groups = [...new Set(rows.map(row => row[3]))].map(name => ({
    name, caseIds: rows.filter(row => row[3] === name).map(row => row[0]) as string[],
  }))
  if (id === 'cmll') groups.push({ name: 'Oriented Corners', caseIds: ['pll-t', 'pll-y'] })
  if (id === 'coll') groups.push({ name: 'Oriented Corners', caseIds: ['pll-aa', 'pll-e'] })
  return { id, name: id.toUpperCase(), sourceUrl: lastLayerSource + '#L' + rows[0][7], groups }
})

const setsByMethod: Record<string, readonly AlgorithmSet[]> = {
  '222:ortega': ortegaSets,
  ...Object.fromEntries(lastLayerSets.map(set => ['222:' + set.id, [set]])),
  '333:four-look': fourLookSets,
  '333:roux': advancedSets.filter(set => set.id !== 'coll'),
  '333:zz': advancedSets.filter(set => set.id === 'coll'),
  '333:coll': advancedSets.filter(set => set.id === 'coll'),
  '444:yau': [{ id: 'parity', name: 'Reduction Parity', sourceUrl: 'https://www.cubeskills.com/tutorials/intermediate-tips-and-yau-method', groups: [
    { name: 'OLL Parity', caseIds: ['444-reduction-oll-parity'] },
    { name: 'PLL Parity', caseIds: ['444-reduction-pll-parity'] },
  ] }],
  '555:yau5': [{ id: 'last-edges', name: 'Last Edges', sourceUrl: 'https://www.cubeskills.com/uploads/pdf/tutorials/the-yau5-method.pdf', groups: [
    { name: 'Last Two Edges', caseIds: ['555-reduction-l2e'] },
    { name: 'Wing Parity', caseIds: ['555-reduction-edge-parity'] },
  ] }],
}

export function getAlgorithmSets(puzzle: PuzzleId, method: string) {
  return setsByMethod[puzzle + ':' + method]
}

// Per-variant adjustment from the canonical hold. A null variant is excluded
// from the verified collection while the original CFOP record stays intact.
export const fourLookAlternativeAuf: Record<string, readonly (string | null)[]> = {
  'pll-t': [null, ''],
  'pll-ub': ['', 'U2'],
}

export const fourLookNames: Record<string, string> = {
  'oll-2': 'Dot', 'oll-44': 'L Shape', 'oll-45': 'Line',
  'oll-27': 'Sune', 'oll-26': 'Anti-Sune', 'oll-25': 'L', 'oll-23': 'U',
  'oll-24': 'T', 'oll-21': 'H', 'oll-22': 'Pi',
  'pll-t': 'Adjacent Corner Swap', 'pll-y': 'Diagonal Corner Swap',
}
