import assert from 'node:assert/strict'
import { test } from 'node:test'
import { advanceAttempt } from '../src/components/timer/timerAttempt.ts'

const activate = (attempt, now, inspection = true) => advanceAttempt(attempt, { type: 'activate', inspection }, now)
const idle = { phase: 'idle' }
const startedAt = 1000
const inspection = activate(idle, startedAt).attempt
const expire = { type: 'expire', startedAt }

test('inspection runs at 15s and 17s boundaries without changing the raw solve time', () => {
  const dnf = { durationMs: 0, penalty: 'dnf', inspectionExpired: true }
  for (const [elapsed, penalty] of [[14999.999, 'ok'], [15000, '+2'], [16999.999, '+2']]) {
    const now = startedAt + elapsed
    const running = activate(inspection, now)
    assert.deepEqual(running, { attempt: { phase: 'running', startedAt: now, penalty } })
    assert.deepEqual(activate(running.attempt, now + 10932.25), { attempt: idle, completion: { durationMs: 10932, penalty } })
  }
  assert.deepEqual(activate(inspection, 18000), { attempt: idle, completion: dnf })
  assert.deepEqual(advanceAttempt(inspection, expire, 18000), { attempt: idle, completion: dnf })
})

test('early, stale, or repeated expiry cannot create an inspection DNF', () => {
  assert.deepEqual(advanceAttempt(inspection, expire, 17999.999), { attempt: inspection })
  const expired = advanceAttempt(inspection, expire, 18000)
  assert.deepEqual(advanceAttempt(expired.attempt, expire, 18100), { attempt: idle })
  const later = activate(idle, 18001).attempt
  assert.deepEqual(advanceAttempt(later, expire, 36000), { attempt: later })
  const running = activate(inspection, 13000).attempt
  assert.deepEqual(advanceAttempt(running, expire, 18000), { attempt: running })
})

test('cancel clears only inspection, and inspection-off starts immediately', () => {
  const cancel = { type: 'cancel' }
  assert.deepEqual(advanceAttempt(inspection, cancel, 15000), { attempt: idle })
  assert.deepEqual(advanceAttempt(idle, expire, 18000), { attempt: idle })
  const running = activate(idle, 20000, false).attempt
  assert.deepEqual(advanceAttempt(running, cancel, 21000), { attempt: running })
  assert.deepEqual(activate(running, 21001, false), { attempt: idle, completion: { durationMs: 1001, penalty: 'ok' } })
})
