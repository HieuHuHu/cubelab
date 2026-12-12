import type { PuzzleId } from '../../data/puzzles'
import { averageOf, solveTime, summarizeSolves, type Session } from '../timer/solveSessions'

export function practiceStats(sessions: Session[], puzzle: PuzzleId) {
  let ao5: number | null = null
  let ao12: number | null = null
  const points = sessions.filter(session => session.puzzle === puzzle).flatMap(session => {
    const ordered = [...session.solves].sort((a, b) => b.recordedAt - a.recordedAt)
    return ordered.map((solve, index) => {
      const five = averageOf(ordered.slice(index, index + 5), 5)
      const twelve = averageOf(ordered.slice(index, index + 12), 12)
      if (five !== null) ao5 = Math.min(five, ao5 ?? Infinity)
      if (twelve !== null) ao12 = Math.min(twelve, ao12 ?? Infinity)
      const single = solveTime(solve)
      return {
        solve,
        session: session.name,
        single: Number.isFinite(single) ? single / 1000 : null,
        ao5: five !== null && Number.isFinite(five) ? five / 1000 : null,
        ao12: twelve !== null && Number.isFinite(twelve) ? twelve / 1000 : null,
      }
    })
  }).sort((a, b) => a.solve.recordedAt - b.solve.recordedAt)
  return {
    ...summarizeSolves(points.map(({ solve }) => solve)),
    ao5, ao12,
    points: points.map((point, index) => ({ ...point, attempt: index + 1 })),
  }
}

export type PracticePoint = ReturnType<typeof practiceStats>['points'][number]

export function distribution(points: PracticePoint[]) {
  let min = Infinity
  let max = -Infinity
  for (const { single } of points) {
    if (single === null) continue
    min = Math.min(min, single)
    max = Math.max(max, single)
  }
  if (!Number.isFinite(min)) return []
  const start = Math.floor(min)
  const width = Math.max(1, Math.ceil((max - start) / 8))
  const count = Math.min(8, Math.floor((max - start) / width) + 1)
  const bins = Array.from({ length: count }, (_, index) => ({
    label: `${start + index * width}–${start + (index + 1) * width} s`,
    solves: 0,
  }))
  for (const { single } of points) {
    if (single === null) continue
    bins[Math.min(count - 1, Math.floor((single - start) / width))].solves += 1
  }
  return bins
}
