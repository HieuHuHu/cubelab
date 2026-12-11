import { algorithms } from './algorithms'
import { readTimerData, solveTime, type Solve, type TimerData } from '../components/timer/solveSessions'

export const workspaceKey = 'cubelab:workspace-v1'
export const holdOptions = [100, 200, 300, 500, 750, 1000]
export const learningStates = ['not-learned', 'learning', 'mastered'] as const
export type LearningState = (typeof learningStates)[number]

export type Settings = {
  holdMs: number
  inspection: boolean
  precision: 1 | 2 | 3
  defaultSession: number | null
  theme: 'light' | 'dark' | 'system'
}

export const defaultSettings: Settings = {
  holdMs: 300, inspection: false, precision: 2, defaultSession: null, theme: 'dark',
}

export type Workspace = {
  version: 1
  timer: TimerData
  favorites: string[]
  learning: Record<string, LearningState>
  settings: Settings
}

const caseIds = new Set(algorithms.map(({ id }) => id))

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validSolve(value: unknown): value is Solve {
  return isRecord(value) &&
    typeof value.durationMs === 'number' && Number.isFinite(value.durationMs) && value.durationMs >= 0 &&
    typeof value.scramble === 'string' &&
    typeof value.recordedAt === 'number' && Number.isFinite(new Date(value.recordedAt).getTime()) &&
    (value.penalty === 'ok' || value.penalty === '+2' || value.penalty === 'dnf') &&
    (value.inspectionExpired === undefined || (value.inspectionExpired === true && value.penalty === 'dnf' && value.durationMs === 0))
}

function validTimer(value: unknown): value is TimerData {
  if (!isRecord(value) || !Array.isArray(value.sessions) || !value.sessions.length) return false
  const ids = new Set<number>()
  for (const session of value.sessions as unknown[]) {
    if (!isRecord(session) || typeof session.id !== 'number' || !Number.isSafeInteger(session.id) ||
      ids.has(session.id) || typeof session.name !== 'string' ||
      !Array.isArray(session.solves) || !session.solves.every(validSolve)) return false
    ids.add(session.id)
  }
  return typeof value.activeId === 'number' && ids.has(value.activeId)
}

function validSettings(value: unknown, timer: TimerData): value is Settings {
  return isRecord(value) &&
    typeof value.holdMs === 'number' && holdOptions.includes(value.holdMs) &&
    typeof value.inspection === 'boolean' &&
    (value.precision === 1 || value.precision === 2 || value.precision === 3) &&
    (value.defaultSession === null || timer.sessions.some(({ id }) => id === value.defaultSession)) &&
    (value.theme === 'dark' || value.theme === 'light' || value.theme === 'system')
}

export function parseBackup(contents: string): Workspace {
  let value: unknown
  try {
    value = JSON.parse(contents)
  } catch {
    throw new Error('This file is not valid JSON. Select a CubeLab JSON backup.')
  }
  if (!isRecord(value) || value.version !== 1) throw new Error('Select a CubeLab version 1 backup.')
  if (!validTimer(value.timer)) throw new Error('The backup has invalid sessions or solves.')
  if (!Array.isArray(value.favorites) || !value.favorites.every((id: unknown) =>
    typeof id === 'string' && caseIds.has(id))) throw new Error('The backup has invalid favorites.')
  if (!isRecord(value.learning) || !Object.entries(value.learning).every(([id, state]) =>
    (id === 'cross' || caseIds.has(id)) && learningStates.some((valid) => valid === state))) {
    throw new Error('The backup has invalid learning progress.')
  }
  if (!validSettings(value.settings, value.timer)) throw new Error('The backup has invalid settings.')
  // Construct the supported fields only. Preserve the order of solve history on replace.
  const { activeId, sessions } = value.timer
  const { holdMs, inspection, precision, defaultSession, theme } = value.settings
  return {
    version: 1,
    timer: {
      activeId,
      sessions: sessions.map(({ id, name, solves }) => ({
        id, name, solves: solves.map(({ durationMs, scramble, recordedAt, penalty, inspectionExpired }) => ({
          durationMs, scramble, recordedAt, penalty, ...(inspectionExpired && { inspectionExpired }),
        })),
      })),
    },
    favorites: [...new Set<string>(value.favorites)],
    learning: value.learning as Workspace['learning'],
    settings: { holdMs, inspection, precision, defaultSession, theme },
  }
}

export function readWorkspace(storage: Pick<Storage, 'getItem'>): Workspace {
  try {
    const saved = storage.getItem(workspaceKey)
    if (saved) return parseBackup(saved)
  } catch {
    // Fall back to pre-workspace storage.
  }

  let favorites: string[] = []
  let holdMs = defaultSettings.holdMs
  try {
    const saved: unknown = JSON.parse(storage.getItem('cubelab:algorithm-favorites') ?? '[]')
    if (Array.isArray(saved)) favorites = [...new Set(saved.filter((id): id is string =>
      typeof id === 'string' && caseIds.has(id)))]
  } catch { /* keep the defaults */ }
  try {
    const saved = Number(storage.getItem('cubelab:timer-space-hold-ms'))
    if (holdOptions.includes(saved)) holdMs = saved
  } catch { /* keep the defaults */ }
  return {
    version: 1,
    timer: readTimerData(storage),
    favorites,
    learning: {},
    settings: { ...defaultSettings, holdMs },
  }
}

export function nextSessionId(sessions: TimerData['sessions']) {
  const used = new Set(sessions.map(({ id }) => id))
  const largest = sessions.reduce((max, { id }) => Math.max(max, id), 0)
  if (largest < Number.MAX_SAFE_INTEGER) return largest + 1
  let id = 1
  while (used.has(id)) id += 1
  return id
}

function mergeSolves(local: Solve[], incoming: Solve[]) {
  const counts = new Map<string, number>()
  const key = ({ durationMs, recordedAt, scramble }: Solve) =>
    JSON.stringify([durationMs, recordedAt, scramble])
  for (const solve of local) {
    const id = key(solve)
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  const extra = incoming.filter(solve => {
    const id = key(solve)
    const count = counts.get(id) ?? 0
    if (count === 0) return true
    counts.set(id, count - 1)
    return false
  })
  return [...local, ...extra].sort((a, b) => b.recordedAt - a.recordedAt)
}

export function mergeBackup(local: Workspace, incoming: Workspace): Workspace {
  const sessions = [...local.timer.sessions]
  const matches = incoming.timer.sessions.map(incomingSession =>
    sessions.findIndex(({ id, name }) => id === incomingSession.id && name === incomingSession.name))
  const available = new Set(sessions.map((_, index) => index))
  for (const match of matches) available.delete(match)
  incoming.timer.sessions.forEach((session, index) => {
    const match = matches[index] >= 0 ? matches[index]
      : sessions.findIndex(({ name }, position) => available.has(position) && name === session.name)
    if (match >= 0) {
      available.delete(match)
      sessions[match] = { ...sessions[match], solves: mergeSolves(sessions[match].solves, session.solves) }
    } else {
      const id = sessions.some(({ id }) => id === session.id) ? nextSessionId(sessions) : session.id
      sessions.push({ ...session, id })
    }
  })
  return {
    ...local,
    timer: { ...local.timer, sessions },
    favorites: [...new Set([...local.favorites, ...incoming.favorites])],
    learning: { ...incoming.learning, ...local.learning },
  }
}

export function solveCsv({ sessions }: TimerData) {
  function cell(value: string) {
    // Keep spreadsheet apps from interpreting exported free text as a formula.
    const text = /^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value
    return '"' + text.replaceAll('"', '""') + '"'
  }
  return [
    'Session,Recorded at,Raw milliseconds,Penalty,Adjusted milliseconds,Scramble',
    ...sessions.flatMap(({ name, solves }) => solves.map(solve =>
      [cell(name), new Date(solve.recordedAt).toISOString(), solve.inspectionExpired ? '' : solve.durationMs,
        solve.penalty === 'dnf' ? 'DNF' : solve.penalty === '+2' ? cell('+2') : 'OK',
        solve.penalty === 'dnf' ? '' : solveTime(solve), cell(solve.scramble)].join(','))),
  ].join('\r\n')
}
