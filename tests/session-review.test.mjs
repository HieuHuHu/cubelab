import assert from 'node:assert/strict'
import { test } from 'node:test'
import { selectedAttemptIndex, sessionReviewUrl } from '../src/components/statistics/sessionReviewLink.ts'

test('review URLs scope the puzzle and session', () => {
  assert.equal(sessionReviewUrl({ id: 7, puzzle: 'fto' }), '/statistics?puzzle=fto&session=7&review=7')
})

test('a Dashboard attempt can be selected when attempts share a time or timestamp', () => {
  const first = { recordedAt: 1700000000000, durationMs: 12100, scramble: 'R U', penalty: 'ok' }
  const requested = { ...first, scramble: 'F R' }
  const later = { ...first, recordedAt: first.recordedAt + 1 }
  assert.equal(selectedAttemptIndex([later, first, requested], { ...requested }), 2)
  assert.equal(selectedAttemptIndex([later, first], requested), 0)
  assert.equal(selectedAttemptIndex([later, first], null), 0)
})
