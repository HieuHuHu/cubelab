import type { TwistyPlayer } from 'cubing/twisty'

type PlayerPuzzle = NonNullable<ConstructorParameters<typeof TwistyPlayer>[0]>['puzzle']

type PuzzleDefinition = {
  name: string
  event: string
  visualization: { puzzle: NonNullable<PlayerPuzzle>; format: '2D' }
  capabilities: { timer: true; preview: true }
  methods: readonly { id: string; name: string; cases: boolean }[]
}

const practice = { timer: true, preview: true } as const

export const puzzles = {
  '222': { name: '2×2', event: '222', visualization: { puzzle: '2x2x2', format: '2D' }, capabilities: practice,
    methods: [{ id: 'ortega', name: 'Ortega', cases: true }, { id: 'cll', name: 'Beginner CLL', cases: true }] },
  '333': { name: '3×3', event: '333', visualization: { puzzle: '3x3x3', format: '2D' }, capabilities: practice,
    methods: [{ id: 'cfop', name: 'CFOP', cases: true }] },
  '444': { name: '4×4', event: '444', visualization: { puzzle: '4x4x4', format: '2D' }, capabilities: practice,
    methods: [{ id: 'reduction', name: 'Reduction', cases: true }] },
  '555': { name: '5×5', event: '555', visualization: { puzzle: '5x5x5', format: '2D' }, capabilities: practice,
    methods: [{ id: 'reduction', name: 'Reduction', cases: true }] },
  '666': { name: '6×6', event: '666', visualization: { puzzle: '6x6x6', format: '2D' }, capabilities: practice,
    methods: [{ id: 'reduction', name: 'Reduction', cases: true }] },
  '777': { name: '7×7', event: '777', visualization: { puzzle: '7x7x7', format: '2D' }, capabilities: practice,
    methods: [{ id: 'reduction', name: 'Reduction', cases: true }] },
  pyram: { name: 'Pyraminx', event: 'pyram', visualization: { puzzle: 'pyraminx', format: '2D' }, capabilities: practice,
    methods: [{ id: 'beginner', name: 'Beginner', cases: true }, { id: 'l4e', name: 'L4E', cases: true }] },
  skewb: { name: 'Skewb', event: 'skewb', visualization: { puzzle: 'skewb', format: '2D' }, capabilities: practice,
    methods: [{ id: 'beginner', name: 'Beginner', cases: true }, { id: 'sarah', name: 'Sarah’s Method', cases: true }] },
  minx: { name: 'Megaminx', event: 'minx', visualization: { puzzle: 'megaminx', format: '2D' }, capabilities: practice,
    methods: [{ id: 'last-layer', name: 'Basic Last Layer', cases: true }] },
  sq1: { name: 'Square-1', event: 'sq1', visualization: { puzzle: 'square1', format: '2D' }, capabilities: practice,
    methods: [{ id: 'beginner', name: 'Beginner', cases: true }] },
  clock: { name: 'Clock', event: 'clock', visualization: { puzzle: 'clock', format: '2D' }, capabilities: practice,
    methods: [{ id: 'beginner', name: 'Beginner', cases: false }] },
} as const satisfies Record<string, PuzzleDefinition>

export type PuzzleId = keyof typeof puzzles
export const defaultPuzzle: PuzzleId = '333'
export const puzzleIds = Object.keys(puzzles) as PuzzleId[]

export function isPuzzleId(value: unknown): value is PuzzleId {
  return typeof value === 'string' && Object.hasOwn(puzzles, value)
}
