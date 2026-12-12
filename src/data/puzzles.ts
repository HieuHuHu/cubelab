import type { TwistyPlayer } from 'cubing/twisty'

type PlayerPuzzle = NonNullable<ConstructorParameters<typeof TwistyPlayer>[0]>['puzzle']

export type EventStatus = 'Official' | 'Upcoming' | 'Retiring' | 'Legacy' | 'Unofficial'

type PuzzleDefinition = {
  eventStatus: EventStatus
  statusTransition?: { at: string; status: EventStatus }
  legacy?: boolean
  name: string
  event: string
  visualization: { puzzle: NonNullable<PlayerPuzzle>; format: '2D' }
  capabilities: { timer: true; preview: true }
  methods: readonly { id: string; name: string; cases: boolean }[]
}

const practice = { timer: true, preview: true } as const

export const puzzles = {
  '222': { eventStatus: 'Official', name: '2×2', event: '222', visualization: { puzzle: '2x2x2', format: '2D' }, capabilities: practice,
    methods: [{ id: 'ortega', name: 'Ortega', cases: true }, { id: 'cll', name: 'CLL', cases: true },
      { id: 'eg-1', name: 'EG-1', cases: true }, { id: 'eg-2', name: 'EG-2', cases: true }] },
  '333': { eventStatus: 'Official', name: '3×3', event: '333', visualization: { puzzle: '3x3x3', format: '2D' }, capabilities: practice,
    methods: [{ id: 'cfop', name: 'CFOP', cases: true }, { id: 'beginner', name: 'Beginner', cases: false },
      { id: 'four-look', name: 'Four-Look Last Layer', cases: true }, { id: 'roux', name: 'Roux', cases: true },
      { id: 'zz', name: 'ZZ', cases: true }, { id: 'coll', name: 'COLL', cases: true }] },
  '444': { eventStatus: 'Official', name: '4×4', event: '444', visualization: { puzzle: '4x4x4', format: '2D' }, capabilities: practice,
    methods: [{ id: 'reduction', name: 'Reduction', cases: true }, { id: 'yau', name: 'Yau', cases: true }] },
  '555': { eventStatus: 'Official', name: '5×5', event: '555', visualization: { puzzle: '5x5x5', format: '2D' }, capabilities: practice,
    methods: [{ id: 'reduction', name: 'Reduction', cases: true }, { id: 'yau5', name: 'Yau5', cases: true }] },
  '666': { eventStatus: 'Official', name: '6×6', event: '666', visualization: { puzzle: '6x6x6', format: '2D' }, capabilities: practice,
    methods: [{ id: 'reduction', name: 'Reduction', cases: true }] },
  '777': { eventStatus: 'Official', name: '7×7', event: '777', visualization: { puzzle: '7x7x7', format: '2D' }, capabilities: practice,
    methods: [{ id: 'reduction', name: 'Reduction', cases: true }] },
  pyram: { eventStatus: 'Official', name: 'Pyraminx', event: 'pyram', visualization: { puzzle: 'pyraminx', format: '2D' }, capabilities: practice,
    methods: [{ id: 'beginner', name: 'Beginner', cases: true }, { id: 'l4e', name: 'L4E', cases: true }] },
  skewb: { eventStatus: 'Official', name: 'Skewb', event: 'skewb', visualization: { puzzle: 'skewb', format: '2D' }, capabilities: practice,
    methods: [{ id: 'beginner', name: 'Beginner', cases: true }, { id: 'sarah', name: 'Sarah’s Method', cases: true }] },
  minx: { eventStatus: 'Official', name: 'Megaminx', event: 'minx', visualization: { puzzle: 'megaminx', format: '2D' }, capabilities: practice,
    methods: [{ id: 'last-layer', name: 'Basic Last Layer', cases: true }] },
  sq1: { eventStatus: 'Official', name: 'Square-1', event: 'sq1', visualization: { puzzle: 'square1', format: '2D' }, capabilities: practice,
    methods: [{ id: 'beginner', name: 'Beginner', cases: true }] },
  fto: { name: 'FTO', event: 'fto', eventStatus: 'Upcoming',
    statusTransition: { at: '2027-01-02T00:00:00', status: 'Official' },
    visualization: { puzzle: 'fto', format: '2D' }, capabilities: practice,
    methods: [{ id: 'beginner', name: 'Beginner', cases: true }, { id: 'bencisco', name: 'Bencisco', cases: true }] },
  clock: { name: 'Clock', eventStatus: 'Retiring', legacy: true,
    // The published retirement follows Worlds, scheduled through July 25 in Uppsala.
    statusTransition: { at: '2027-07-26T00:00:00+02:00', status: 'Legacy' },
    event: 'clock', visualization: { puzzle: 'clock', format: '2D' }, capabilities: practice,
    methods: [{ id: 'beginner', name: 'Beginner', cases: false }] },
} as const satisfies Record<string, PuzzleDefinition>

export type PuzzleId = keyof typeof puzzles
export const defaultPuzzle: PuzzleId = '333'
export const puzzleIds = Object.keys(puzzles) as PuzzleId[]

export function isPuzzleId(value: unknown): value is PuzzleId {
  return typeof value === 'string' && Object.hasOwn(puzzles, value)
}

export function isPuzzleAvailable(value: unknown, showLegacyPuzzles: boolean): value is PuzzleId {
  if (!isPuzzleId(value)) return false
  const puzzle: PuzzleDefinition = puzzles[value]
  return !puzzle.legacy || showLegacyPuzzles
}

export function getEventStatus(id: PuzzleId, now = Date.now()): EventStatus {
  const { eventStatus, statusTransition }: PuzzleDefinition = puzzles[id]
  return statusTransition && now >= Date.parse(statusTransition.at) ? statusTransition.status : eventStatus
}
