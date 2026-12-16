import assert from 'node:assert/strict'
import { test } from 'node:test'
import { appendSolve, commitSnapshot } from '../src/data/workspaceSave.ts'

const first = { durationMs: 12010, scramble: 'R', recordedAt: 1, penalty: 'ok' }
const session = { id: 1, name: 'Practice', puzzle: '333', solves: [first] }
const original = { version: 2, timer: { activeId: 1, sessions: [session] }, settings: { holdMs: 300 } }
const snapshot = workspace => ({ workspace, raw: JSON.stringify(workspace) })
const history = solves => ({ ...original, timer: { ...original.timer, sessions: [{ ...session, solves }] } })

function fixture() {
  let locked = false
  let raw = JSON.stringify(original)
  let pending = Promise.resolve()
  const locks = {
    request(key, action) {
      assert.equal(key, 'workspace')
      pending = pending.then(async () => {
        locked = true
        try { return await action() } finally { locked = false }
      })
      return pending
    },
  }
  const storage = {
    getItem() { assert.ok(locked); return raw },
    setItem(key, value) { assert.ok(locked); assert.equal(key, 'workspace'); raw = value },
  }
  const save = (next, solve) => commitSnapshot(locks, storage, 'workspace', JSON.stringify(original), snapshot(next),
    solve && (value => appendSolve(JSON.parse(value), { session, solve })))
  return { save, read: () => JSON.parse(raw), storage, locks }
}

test('two concurrent attempts survive in recording order, preserving raw times and penalties', async () => {
  const { save, read } = fixture()
  const a = { ...first, recordedAt: 3, penalty: '+2' }
  const b = { ...first, recordedAt: 2, durationMs: 0, penalty: 'dnf', inspectionExpired: true }
  await Promise.all([save(history([a, first]), a), save(history([b, first]), b)])
  assert.deepEqual(read(), history([a, b, first]))
})

test('stale reset, import and settings edits cannot overwrite a simultaneous save', async () => {
  const { save, read } = fixture()
  const updated = history([{ ...first, recordedAt: 2 }, first])
  const [, ...results] = await Promise.all([save(updated), save(history([])), save(original), save({ ...original, settings: { holdMs: 500 } })])
  assert.deepEqual(results, ['conflict', 'conflict', 'conflict'])
  assert.deepEqual(read(), updated)
})

test('a solve can preserve a newer setting but cannot restore a cleared or changed session', () => {
  const solve = { ...first, recordedAt: 2 }
  const settings = { holdMs: 500 }
  assert.deepEqual(appendSolve({ ...original, settings }, { session, solve }), { ...history([solve, first]), settings })
  for (const target of [{ solves: [] }, { name: 'Changed' }, { puzzle: 'fto' }, { id: 2 }, { solves: [{ ...first, penalty: '+2' }] }]) {
    const latest = { timer: { sessions: [{ ...session, ...target }] } }
    assert.equal(appendSolve(latest, { session, solve }), null)
  }
})

test('lock or storage unavailability never falls back to a blind overwrite', async () => {
  const { locks, storage, read } = fixture()
  const next = snapshot(history([]))
  assert.equal(await commitSnapshot(undefined, storage, 'workspace', null, next), 'unsupported')
  assert.equal(await commitSnapshot(locks, { getItem() { throw Error('blocked') } }, 'workspace', null, next), 'storage')
  assert.deepEqual(read(), original)
})
