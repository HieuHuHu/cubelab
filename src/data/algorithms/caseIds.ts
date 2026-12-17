import type { PuzzleId } from '../puzzles'
import { isPuzzleId, puzzles } from '../puzzles.ts'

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
  '222-cll-anti-sune-1', '222-cll-anti-sune-2', '222-cll-anti-sune-3', '222-cll-anti-sune-4', '222-cll-anti-sune-5',
  '222-cll-anti-sune-6', '222-cll-h-1', '222-cll-h-2', '222-cll-h-3', '222-cll-h-4',
  '222-cll-l-1', '222-cll-l-2', '222-cll-l-3', '222-cll-l-4', '222-cll-l-5',
  '222-cll-l-6', '222-cll-pi-1', '222-cll-pi-2', '222-cll-pi-3', '222-cll-pi-4',
  '222-cll-pi-5', '222-cll-pi-6', '222-cll-sune-2', '222-cll-sune-3', '222-cll-sune-4',
  '222-cll-sune-5', '222-cll-sune-6', '222-cll-t-1', '222-cll-t-2', '222-cll-t-3',
  '222-cll-t-4', '222-cll-t-5', '222-cll-t-6', '222-cll-u-1', '222-cll-u-2',
  '222-cll-u-3', '222-cll-u-4', '222-cll-u-5', '222-cll-u-6', '222-eg-1-anti-sune-1',
  '222-eg-1-anti-sune-2', '222-eg-1-anti-sune-3', '222-eg-1-anti-sune-4', '222-eg-1-anti-sune-5', '222-eg-1-anti-sune-6',
  '222-eg-1-h-1', '222-eg-1-h-2', '222-eg-1-h-3', '222-eg-1-h-4', '222-eg-1-l-1',
  '222-eg-1-l-2', '222-eg-1-l-3', '222-eg-1-l-4', '222-eg-1-l-5', '222-eg-1-l-6',
  '222-eg-1-pi-1', '222-eg-1-pi-2', '222-eg-1-pi-3', '222-eg-1-pi-4', '222-eg-1-pi-5',
  '222-eg-1-pi-6', '222-eg-1-sune-1', '222-eg-1-sune-2', '222-eg-1-sune-3', '222-eg-1-sune-4',
  '222-eg-1-sune-5', '222-eg-1-sune-6', '222-eg-1-t-1', '222-eg-1-t-2', '222-eg-1-t-3',
  '222-eg-1-t-4', '222-eg-1-t-5', '222-eg-1-t-6', '222-eg-1-u-1', '222-eg-1-u-2',
  '222-eg-1-u-3', '222-eg-1-u-4', '222-eg-1-u-5', '222-eg-1-u-6', '222-eg-2-anti-sune-1',
  '222-eg-2-anti-sune-2', '222-eg-2-anti-sune-3', '222-eg-2-anti-sune-4', '222-eg-2-anti-sune-5', '222-eg-2-anti-sune-6',
  '222-eg-2-h-1', '222-eg-2-h-2', '222-eg-2-h-3', '222-eg-2-h-4', '222-eg-2-l-1',
  '222-eg-2-l-2', '222-eg-2-l-3', '222-eg-2-l-4', '222-eg-2-l-5', '222-eg-2-l-6',
  '222-eg-2-pi-1', '222-eg-2-pi-2', '222-eg-2-pi-3', '222-eg-2-pi-4', '222-eg-2-pi-5',
  '222-eg-2-pi-6', '222-eg-2-sune-1', '222-eg-2-sune-2', '222-eg-2-sune-3', '222-eg-2-sune-4',
  '222-eg-2-sune-5', '222-eg-2-sune-6', '222-eg-2-t-1', '222-eg-2-t-2', '222-eg-2-t-3',
  '222-eg-2-t-4', '222-eg-2-t-5', '222-eg-2-t-6', '222-eg-2-u-1', '222-eg-2-u-2',
  '222-eg-2-u-3', '222-eg-2-u-4', '222-eg-2-u-5', '222-eg-2-u-6', '222-eg-1-top-solved',
  '222-eg-1-top-diagonal', '222-eg-2-top-solved',
  '333-cmll-h-columns', '333-cmll-h-rows', '333-cmll-h-column', '333-cmll-h-row', '333-cmll-pi-right-bar',
  '333-cmll-pi-down-slash', '333-cmll-pi-x', '333-cmll-pi-up-slash', '333-cmll-pi-columns', '333-cmll-pi-left-bar',
  '333-cmll-u-up-slash', '333-cmll-u-down-slash', '333-cmll-u-bottom-row', '333-cmll-u-rows', '333-cmll-u-x',
  '333-cmll-u-upper-row', '333-cmll-t-left-bar', '333-cmll-t-right-bar', '333-cmll-t-rows', '333-cmll-t-bottom-row',
  '333-cmll-t-top-row', '333-cmll-t-columns', '333-cmll-sune-left-bar', '333-cmll-sune-x', '333-cmll-sune-up-slash',
  '333-cmll-sune-columns', '333-cmll-sune-right-bar', '333-cmll-sune-down-slash', '333-cmll-anti-sune-right-bar', '333-cmll-anti-sune-columns',
  '333-cmll-anti-sune-down-slash', '333-cmll-anti-sune-x', '333-cmll-anti-sune-up-slash', '333-cmll-anti-sune-left-bar', '333-cmll-l-best',
  '333-cmll-l-good', '333-cmll-l-pure', '333-cmll-l-front-commutator', '333-cmll-l-diagonal', '333-cmll-l-back-commutator',
  '333-coll-as-1', '333-coll-as-2', '333-coll-as-3', '333-coll-as-4', '333-coll-as-5',
  '333-coll-as-6', '333-coll-s-1', '333-coll-s-2', '333-coll-s-3', '333-coll-s-4',
  '333-coll-s-5', '333-coll-s-6', '333-coll-l-1', '333-coll-l-2', '333-coll-l-3',
  '333-coll-l-4', '333-coll-l-5', '333-coll-l-6', '333-coll-u-1', '333-coll-u-2',
  '333-coll-u-3', '333-coll-u-4', '333-coll-u-5', '333-coll-u-6', '333-coll-t-1',
  '333-coll-t-2', '333-coll-t-3', '333-coll-t-4', '333-coll-t-5', '333-coll-t-6',
  '333-coll-pi-1', '333-coll-pi-2', '333-coll-pi-3', '333-coll-pi-4', '333-coll-pi-5',
  '333-coll-pi-6', '333-coll-h-1', '333-coll-h-2', '333-coll-h-3', '333-coll-h-4',
  '333-lse-eo-front-arrow', '333-lse-eo-back-arrow', '333-lse-eo-front-1-1', '333-lse-eo-back-1-1', '333-lse-eo-2-adj-2',
  '333-lse-eo-2-adj-0', '333-lse-eo-2-opp-2', '333-lse-eo-2-opp-0', '333-lse-eo-0-2', '333-lse-eo-4-0',
  '333-lse-eo-all-6', '333-lse-ep-ua', '333-lse-ep-ub', '333-lse-ep-z', '333-lse-ep-h',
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
