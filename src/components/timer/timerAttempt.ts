import { inspectionPenalty, inspectionDnfLimit } from './inspection.ts'
import type { Penalty } from './solveSessions'

export type Attempt =
  | { phase: 'idle' }
  | { phase: 'inspection'; startedAt: number }
  | { phase: 'running'; startedAt: number; penalty: Exclude<Penalty, 'dnf'> }

type Action =
  | { type: 'activate'; inspection: boolean }
  | { type: 'cancel' }
  | { type: 'expire'; startedAt: number }

type Completion = { durationMs: number; penalty: Penalty; inspectionExpired?: true }

export function advanceAttempt(attempt: Attempt, action: Action, now: number): { attempt: Attempt; completion?: Completion } {
  if (action.type === 'cancel') {
    return { attempt: attempt.phase === 'inspection' ? { phase: 'idle' } : attempt }
  }

  if (action.type === 'expire') {
    if (attempt.phase !== 'inspection' || attempt.startedAt !== action.startedAt ||
      now - attempt.startedAt < inspectionDnfLimit) return { attempt }

    return { attempt: { phase: 'idle' }, completion: { durationMs: 0, penalty: 'dnf', inspectionExpired: true } }
  }

  if (attempt.phase === 'running') {
    return {
      attempt: { phase: 'idle' },
      completion: { durationMs: Math.round(now - attempt.startedAt), penalty: attempt.penalty },
    }
  }

  if (attempt.phase === 'idle' && action.inspection) {
    return { attempt: { phase: 'inspection', startedAt: now } }
  }

  const penalty = attempt.phase === 'inspection' ? inspectionPenalty(now - attempt.startedAt) : 'ok'
  if (penalty === 'dnf') {
    return { attempt: { phase: 'idle' }, completion: { durationMs: 0, penalty, inspectionExpired: true } }
  }
  return { attempt: { phase: 'running', startedAt: now, penalty } }
}
