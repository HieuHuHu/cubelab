import type { PuzzleId } from '../puzzles'
import { isPuzzleId, puzzles } from '../puzzles'

export const additionalCaseIds = [
  '222-ortega-sune', '222-ortega-opp-opp', '222-cll-sune-1',
  '222-ortega-anti-sune', '222-ortega-h', '222-ortega-pi', '222-ortega-u', '222-ortega-t', '222-ortega-l',
  '222-ortega-adjacent-top', '222-ortega-diagonal-top', '222-ortega-adjacent-both', '222-ortega-adjacent-diagonal',
  '444-reduction-edge-pair', '444-reduction-oll-parity', '444-reduction-pll-parity',
  '555-reduction-l2e', '555-reduction-edge-parity',
  '666-reduction-inner-pair', '666-reduction-inner-wing-parity',
  '777-reduction-outer-pair', '777-reduction-outer-wing-parity',
  'pyram-beginner-sledge', 'pyram-beginner-hedge', 'pyram-l4e-two-flip',
  'skewb-beginner-center-u', 'skewb-sarah-center-z',
  'minx-last-layer-edge-orientation', 'minx-last-layer-corner-orientation', 'minx-last-layer-edge-permutation',
  'sq1-beginner-shape', 'sq1-beginner-co', 'sq1-beginner-cp', 'sq1-beginner-parity',
  'fto-beginner-center-cycle', 'fto-bencisco-sledge', 'fto-bencisco-bottom-triple', 'fto-bencisco-double-flip',
] as const
export type AdditionalCaseId = typeof additionalCaseIds[number]

export function methodProgressId(puzzle: PuzzleId, method: string) {
  return `guide:${puzzle}:${method}`
}

export function isMethodProgressId(id: string) {
  const [prefix, puzzle, method, ...rest] = id.split(':')
  return prefix === 'guide' && !rest.length && isPuzzleId(puzzle) &&
    puzzles[puzzle].methods.some(item => item.id === method)
}
