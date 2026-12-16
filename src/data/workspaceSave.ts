import type { Session, Solve } from '../components/timer/solveSessions'
import type { Workspace } from './workspace'

export type AppendSolve = { session: Session; solve: Solve }
export type SaveMode = AppendSolve | 'import'
export type SaveError = 'conflict' | 'storage' | 'unsupported'

// Only rebase a single newly timed attempt. Never resurrect deleted history or
// apply an index-based edit to a different solve after another tab prepends one.
export function appendSolve(latest: Workspace, { session, solve }: AppendSolve): Workspace | null {
  const target = latest.timer.sessions.find(item => item.id === session.id)
  if (!target || target.name !== session.name || target.puzzle !== session.puzzle) return null
  const added = target.solves.length - session.solves.length
  if (added < 0 || JSON.stringify(target.solves.slice(added)) !== JSON.stringify(session.solves)) return null

  const solves = [...target.solves]
  const index = solves.findIndex(item => item.recordedAt <= solve.recordedAt)
  solves.splice(index === -1 ? solves.length : index, 0, solve)
  const sessions = latest.timer.sessions.map(item => item === target ? { ...item, solves } : item)
  return { ...latest, timer: { ...latest.timer, sessions } }
}

export type Snapshot = { workspace: Workspace; raw: string }

// Both the comparison and setItem must happen inside the same exclusive lock.
// Comparing the original bytes also works for older v2 snapshots with optional fields.
export async function commitSnapshot(
  locks: Pick<LockManager, 'request'> | undefined,
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  key: string,
  expected: string | null,
  next: Snapshot,
  reconcile?: (raw: string) => Workspace | null,
): Promise<Snapshot | SaveError> {
  if (!locks) return 'unsupported'
  try {
    return await locks.request(key, () => {
      const raw = storage.getItem(key)
      let saved = next
      if (raw !== expected) {
        const merged = raw && reconcile?.(raw)
        if (!merged) return 'conflict' as const
        saved = { workspace: merged, raw: JSON.stringify(merged) }
      }
      storage.setItem(key, saved.raw)
      return saved
    })
  } catch {
    return 'storage'
  }
}
