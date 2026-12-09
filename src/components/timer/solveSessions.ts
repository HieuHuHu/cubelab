export type Penalty = 'ok' | '+2' | 'dnf'

export type Solve = {
  durationMs: number
  scramble: string
  recordedAt: number
  penalty: Penalty
}

type Session = {
  id: number
  name: string
  solves: Solve[]
}

export type TimerData = {
  activeId: number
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
      !Number.isFinite(solve.recordedAt)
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
      const sessions = saved.sessions.flatMap((session: unknown) => {
        if (
          typeof session !== 'object' || session === null ||
          !('id' in session) || typeof session.id !== 'number' ||
          !Number.isSafeInteger(session.id) ||
          !('name' in session) || typeof session.name !== 'string' ||
          !('solves' in session) || !Array.isArray(session.solves)
        ) {
          return []
        }
        return [{ id: session.id, name: session.name, solves: readSolves(session.solves) }]
      })

      if (sessions.length) {
        const active = 'activeId' in saved && sessions.find(session => session.id === saved.activeId)
        return { sessions, activeId: (active || sessions[0]).id }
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
  return { activeId: 1, sessions: [{ id: 1, name: '3×3 Practice', solves }] }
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
  const trimmed = times.slice(1, -1)
  return Math.round(trimmed.reduce((sum, time) => sum + time, 0) / trimmed.length) * 10
}

export function formatTime(durationMs: number | null) {
  if (durationMs === null) return '—'
  if (durationMs === Infinity) return 'DNF'

  const centiseconds = Math.floor(durationMs / 10)
  const minutes = Math.floor(centiseconds / 6000)
  const seconds = Math.floor(centiseconds / 100) % 60
  const fraction = String(centiseconds % 100).padStart(2, '0')
  return minutes
    ? `${minutes}:${String(seconds).padStart(2, '0')}.${fraction}`
    : `${seconds}.${fraction}`
}
