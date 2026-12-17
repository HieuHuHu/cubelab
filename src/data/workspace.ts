import { additionalCaseIds, isMethodProgressId } from './algorithms/caseIds.ts'
import { algorithms } from './algorithms.ts'
import { defaultPuzzle, isPuzzleId, type PuzzleId } from './puzzles.ts'
import { nextSessionId, readTimerData, type Session, type Solve, type TimerData } from '../components/timer/solveSessions.ts'

export const workspaceKey = 'cubelab:workspace-v2'
const legacyWorkspaceKey = 'cubelab:workspace-v1'
export const holdOptions = [100, 200, 300, 500, 750, 1000]
export const learningStates = ['not-learned', 'learning', 'mastered'] as const
export type LearningState = (typeof learningStates)[number]

export type Settings = {
  holdMs: number
  inspection: boolean
  precision: 1 | 2 | 3
  defaultSession: number | null
  showLegacyPuzzles: boolean
  theme: 'light' | 'dark' | 'system'
}

export const defaultSettings: Settings = {
  holdMs: 300, inspection: false, precision: 2, defaultSession: null, theme: 'dark', showLegacyPuzzles: false,
}

export type Workspace = {
  version: 2
  timer: TimerData
  favorites: string[]
  learning: Record<string, LearningState>
  settings: Settings
}

const caseIds = new Set([...algorithms.map(({ id }) => id), ...additionalCaseIds])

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

type BackupTimer = { activeId: number; sessions: (Omit<Session, 'puzzle'> & { puzzle?: PuzzleId })[]; lastSessionByPuzzle?: TimerData['lastSessionByPuzzle'] }

function validTimer(value: unknown, version: 1 | 2): value is BackupTimer {
  if (!isRecord(value) || !Array.isArray(value.sessions) || !value.sessions.length) return false
  const ids = new Set<number>()
  for (const session of value.sessions as unknown[]) {
    if (!isRecord(session) || typeof session.id !== 'number' || !Number.isSafeInteger(session.id) ||
      ids.has(session.id) || typeof session.name !== 'string' ||
      (version === 2 && !isPuzzleId(session.puzzle)) ||
      !Array.isArray(session.solves) || !session.solves.every(validSolve)) return false
    ids.add(session.id)
  }
  if (typeof value.activeId !== 'number' || !ids.has(value.activeId)) return false
  if (version === 1) return true
  if (!isRecord(value.lastSessionByPuzzle)) return false
  const sessions = value.sessions as Session[]
  const active = sessions.find(session => session.id === value.activeId)
  return !!active && value.lastSessionByPuzzle[active.puzzle] === active.id &&
    Object.entries(value.lastSessionByPuzzle).every(([puzzle, id]) =>
      isPuzzleId(puzzle) && sessions.some(session => session.puzzle === puzzle && session.id === id))
}

function validSettings(value: unknown, timer: BackupTimer): value is Omit<Settings, 'showLegacyPuzzles'> & { showLegacyPuzzles?: boolean } {
  return isRecord(value) &&
    typeof value.holdMs === 'number' && holdOptions.includes(value.holdMs) &&
    typeof value.inspection === 'boolean' &&
    (value.showLegacyPuzzles === undefined || typeof value.showLegacyPuzzles === 'boolean') &&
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
  if (!isRecord(value) || (value.version !== 1 && value.version !== 2)) throw new Error('Select a CubeLab version 1 or 2 backup.')
  if (!validTimer(value.timer, value.version)) throw new Error('The backup has invalid sessions or solves.')
  if (!Array.isArray(value.favorites) || !value.favorites.every((id: unknown) =>
    typeof id === 'string' && caseIds.has(id))) throw new Error('The backup has invalid favorites.')
  if (!isRecord(value.learning) || !Object.entries(value.learning).every(([id, state]) =>
    (id === 'cross' || caseIds.has(id) || isMethodProgressId(id)) && learningStates.some((valid) => valid === state))) {
    throw new Error('The backup has invalid learning progress.')
  }
  if (!validSettings(value.settings, value.timer)) throw new Error('The backup has invalid settings.')
  // Construct the supported fields only. Preserve the order of solve history on replace.
  const { activeId, sessions } = value.timer
  const { holdMs, inspection, precision, defaultSession, theme, showLegacyPuzzles = false } = value.settings
  return {
    version: 2,
    timer: {
      activeId,
      lastSessionByPuzzle: value.version === 2 ? { ...value.timer.lastSessionByPuzzle } : { [defaultPuzzle]: activeId },
      sessions: sessions.map(({ id, name, puzzle, solves }) => ({
        id, name, puzzle: value.version === 2 ? (puzzle ?? defaultPuzzle) : defaultPuzzle, solves: solves.map(({ durationMs, scramble, recordedAt, penalty, inspectionExpired }) => ({
          durationMs, scramble, recordedAt, penalty, ...(inspectionExpired && { inspectionExpired }),
        })),
      })),
    },
    favorites: [...new Set<string>(value.favorites)],
    learning: value.learning as Workspace['learning'],
    settings: { holdMs, inspection, precision, defaultSession, theme, showLegacyPuzzles },
  }
}

export function readWorkspace(storage: Pick<Storage, 'getItem'>): Workspace {
  for (const key of [workspaceKey, legacyWorkspaceKey]) {
    try {
      const saved = storage.getItem(key)
      if (saved) return parseBackup(saved)
    } catch {
      // Try the preceding storage format.
    }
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
    version: 2,
    timer: readTimerData(storage),
    favorites,
    learning: {},
    settings: { ...defaultSettings, holdMs },
  }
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
  if (!extra.length) return local
  return [...local, ...extra].sort((a, b) => b.recordedAt - a.recordedAt)
}

export function mergeBackup(
  local: Workspace,
  incoming: Pick<Workspace, 'timer' | 'favorites' | 'learning'>,
  preferIncomingSolves = false,
): Workspace {
  const sessions = [...local.timer.sessions]
  // An allocated ID must not take the place of a later incoming session.
  const reserved = [...sessions, ...incoming.timer.sessions]
  const matches = incoming.timer.sessions.map(incomingSession =>
    sessions.findIndex(({ id, name, puzzle }) => puzzle === incomingSession.puzzle && id === incomingSession.id && name === incomingSession.name))
  const available = new Set(sessions.map((_, index) => index))
  for (const match of matches) available.delete(match)
  incoming.timer.sessions.forEach((session, index) => {
    const match = matches[index] >= 0 ? matches[index]
      : sessions.findIndex(({ name, puzzle }, position) => available.has(position) && puzzle === session.puzzle && name === session.name)
    if (match >= 0) {
      available.delete(match)
      const localSession = sessions[match]
      const solves = preferIncomingSolves
        ? mergeSolves(session.solves, localSession.solves)
        : mergeSolves(localSession.solves, session.solves)
      sessions[match] = { ...localSession, solves }
    } else {
      const id = sessions.some(({ id }) => id === session.id) ? nextSessionId(reserved) : session.id
      sessions.push({ ...session, id })
      if (id !== session.id) reserved.push({ ...session, id })
    }
  })
  return {
    ...local,
    timer: { ...local.timer, sessions },
    favorites: [...new Set([...local.favorites, ...incoming.favorites])],
    learning: { ...incoming.learning, ...local.learning },
  }
}

export function replaceBackup(local: Workspace, backup: Workspace): Workspace {
  const archived = local.timer.sessions.filter(session => session.puzzle === 'clock')
  if (!archived.length) return backup

  return mergeBackup(backup, {
    timer: { ...local.timer, sessions: archived },
    favorites: [],
    learning: local.learning['guide:clock:beginner']
      ? { 'guide:clock:beginner': local.learning['guide:clock:beginner'] }
      : {},
  }, true)
}
