import type { Session, Solve } from '../timer/solveSessions'

export function sessionReviewUrl({ id, puzzle }: Pick<Session, 'id' | 'puzzle'>) {
  return `/statistics?puzzle=${puzzle}&session=${id}&review=${id}`
}

export function selectedAttemptIndex(solves: Solve[], target: unknown) {
  if (!target || typeof target !== 'object') return 0
  const attempt = target as Partial<Solve>
  const index = solves.findIndex(solve =>
    solve.recordedAt === attempt.recordedAt &&
    solve.durationMs === attempt.durationMs &&
    solve.scramble === attempt.scramble &&
    solve.penalty === attempt.penalty &&
    solve.inspectionExpired === attempt.inspectionExpired,
  )
  return Math.max(0, index)
}
