import { defaultPuzzle, puzzles, type PuzzleId } from '../../data/puzzles.ts'

export type Penalty = 'ok' | '+2' | 'dnf'

export type Solve = {
  durationMs: number
  scramble: string
  recordedAt: number
  penalty: Penalty
  inspectionExpired?: true
}

export type Session = {
  id: number
  name: string
  puzzle: PuzzleId
  solves: Solve[]
}

export type TimerData = {
  activeId: number
  lastSessionByPuzzle: Partial<Record<PuzzleId, number>>
  sessions: Session[]
}

export const sessionsKey = 'cubelab:timer-sessions'
const legacyHistoryKey = 'cubelab:solve-history'

function readSolves(value: unknown): Solve[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((solve: unknown) => {
    if (
      typeof solve !== 'object' || solve === null ||
      !('durationMs' in solve) || typeof solve.durationMs !== 'number' ||
      !Number.isFinite(solve.durationMs) || solve.durationMs < 0 ||
      !('scramble' in solve) || typeof solve.scramble !== 'string' ||
      !('recordedAt' in solve) || typeof solve.recordedAt !== 'number' ||
      !Number.isFinite(new Date(solve.recordedAt).getTime())
    ) {
      return []
    }

    const penalty = 'penalty' in solve && (solve.penalty === '+2' || solve.penalty === 'dnf')
      ? solve.penalty
      : 'ok'
    return [{ durationMs: solve.durationMs, scramble: solve.scramble, recordedAt: solve.recordedAt, penalty }]
  })
}

export function readTimerData(storage: Pick<Storage, 'getItem'>): TimerData {
  try {
    const saved: unknown = JSON.parse(storage.getItem(sessionsKey) ?? 'null')
    if (typeof saved === 'object' && saved && 'sessions' in saved && Array.isArray(saved.sessions)) {
      const seen = new Set<number>()
      const sessions = saved.sessions.flatMap((session: unknown) => {
        if (
          typeof session !== 'object' || session === null ||
          !('id' in session) || typeof session.id !== 'number' ||
          !Number.isSafeInteger(session.id) || seen.has(session.id) ||
          !('name' in session) || typeof session.name !== 'string' ||
          !('solves' in session) || !Array.isArray(session.solves)
        ) {
          return []
        }
        seen.add(session.id)
        return [{ id: session.id, name: session.name, puzzle: defaultPuzzle, solves: readSolves(session.solves) }]
      })

      if (sessions.length) {
        const active = 'activeId' in saved && sessions.find(session => session.id === saved.activeId)
        const activeId = (active || sessions[0]).id
        return { sessions, activeId, lastSessionByPuzzle: { [defaultPuzzle]: activeId } }
      }
    }
  } catch {
    // Try the earlier history format if session storage cannot be read.
  }

  let solves: Solve[] = []
  try {
    solves = readSolves(JSON.parse(storage.getItem(legacyHistoryKey) ?? '[]'))
  } catch {
    // Start with an empty practice session when storage is inaccessible.
  }
  return { activeId: 1, lastSessionByPuzzle: { [defaultPuzzle]: 1 }, sessions: [{ id: 1, puzzle: defaultPuzzle, name: '3×3 Practice', solves }] }
}

export function selectSession(timer: TimerData, session: Session): TimerData {
  return { ...timer, activeId: session.id, lastSessionByPuzzle: { ...timer.lastSessionByPuzzle, [session.puzzle]: session.id } }
}

export function selectPuzzle(timer: TimerData, puzzle: PuzzleId): TimerData {
  const saved = timer.lastSessionByPuzzle[puzzle]
  const session = timer.sessions.find(item => item.puzzle === puzzle && item.id === saved)
    ?? timer.sessions.find(item => item.puzzle === puzzle)
  if (session) return selectSession(timer, session)

  const created = { id: nextSessionId(timer.sessions), name: `${puzzles[puzzle].name} Practice`, puzzle, solves: [] }
  return selectSession({ ...timer, sessions: [...timer.sessions, created] }, created)
}

export function nextSessionId(sessions: Session[]) {
  const used = new Set(sessions.map(({ id }) => id))
  const largest = sessions.reduce((max, { id }) => Math.max(max, id), 0)
  if (largest < Number.MAX_SAFE_INTEGER) return largest + 1
  let id = 1
  while (used.has(id)) id += 1
  return id
}

export function solveTime(solve: Solve) {
  if (solve.penalty === 'dnf') return Infinity
  return solve.durationMs + (solve.penalty === '+2' ? 2000 : 0)
}

export function averageOf(solves: Solve[], count: number) {
  if (solves.length < count) return null

  const times = solves.slice(0, count)
    .map(solve => Math.floor(solveTime(solve) / 10))
    .sort((a, b) => a - b)
  const trim = Math.ceil(count * 0.05)
  const trimmed = times.slice(trim, -trim)
  return Math.round(trimmed.reduce((sum, time) => sum + time, 0) / trimmed.length) * 10
}

export function bestAverage(solves: Solve[], count: number) {
  if (solves.length < count) return null
  let best = Infinity
  for (let index = 0; index <= solves.length - count; index += 1) {
    const average = averageOf(solves.slice(index, index + count), count)
    if (average !== null) best = Math.min(best, average)
  }
  return best
}

export function summarizeSolves(solves: Solve[]) {
  let best = Infinity
  let worst = 0
  let total = 0
  let finished = 0
  let rawTime = 0
  for (const solve of solves) {
    rawTime += solve.durationMs
    const time = solveTime(solve)
    if (!Number.isFinite(time)) continue
    best = Math.min(best, time)
    worst = Math.max(worst, time)
    total += time
    finished += 1
  }
  return {
    count: solves.length,
    dnf: solves.length - finished,
    rawTime,
    best: finished ? best : null,
    worst: finished ? worst : null,
    mean: finished ? total / finished : null,
  }
}

export function formatTime(durationMs: number | null, precision: 1 | 2 | 3 = 2) {
  if (durationMs === null) return '—'
  if (durationMs === Infinity) return 'DNF'

  const unitsPerSecond = 10 ** precision
  const units = Math.floor(durationMs / (1000 / unitsPerSecond))
  const minutes = Math.floor(units / (60 * unitsPerSecond))
  const seconds = Math.floor(units / unitsPerSecond) % 60
  const fraction = String(units % unitsPerSecond).padStart(precision, '0')
  return minutes
    ? `${minutes}:${String(seconds).padStart(2, '0')}.${fraction}`
    : `${seconds}.${fraction}`
}
