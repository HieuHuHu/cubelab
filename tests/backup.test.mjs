import assert from 'node:assert/strict'
import { test } from 'node:test'
import { defaultSettings, mergeBackup, parseBackup, readWorkspace, replaceBackup } from '../src/data/workspace.ts'
import { parseSolveCsv, solveCsv } from '../src/data/solveCsv.ts'

const time = Date.UTC(2026, 11, 17, 12)
const solve = (overrides = {}) => ({ durationMs: 12345, recordedAt: time, scramble: "R U R'", penalty: 'ok', ...overrides })
const session = (id, puzzle, name, solves = []) => ({ id, puzzle, name, solves })
const workspace = (sessions, overrides = {}) => ({
  version: 2,
  timer: { sessions, activeId: sessions[0].id, lastSessionByPuzzle: { [sessions[0].puzzle]: sessions[0].id } },
  favorites: [], learning: {}, settings: { ...defaultSettings }, ...overrides,
})

test('reads legacy sessions and preferences while preserving raw solves', () => {
  const payload = {
    'cubelab:timer-sessions': JSON.stringify({ activeId: 7, sessions: [{ id: 7, name: 'Legacy', solves: [solve({ penalty: '+2' })] }] }),
    'cubelab:algorithm-favorites': JSON.stringify(['f2l-1', 'f2l-1', 'invalid']),
    'cubelab:timer-space-hold-ms': '500',
  }
  assert.deepEqual(readWorkspace({ getItem: key => payload[key] ?? null }),
    workspace([session(7, '333', 'Legacy', [solve({ penalty: '+2' })])], {
      favorites: ['f2l-1'], settings: { ...defaultSettings, holdMs: 500 },
    }))
})

test('v1 JSON restores as 3×3 and preserves hidden Clock attempts on replacement', () => {
  const previous = workspace([session(3, 'clock', 'Archive', [solve({ penalty: '+2' })])], {
    learning: { 'guide:clock:beginner': 'learning' },
  })
  const old = { version: 1, timer: { activeId: 3, sessions: [{ id: 3, name: 'Practice', solves: [solve()] }] },
    favorites: ['f2l-1'], learning: { 'f2l-1': 'mastered' },
    settings: { holdMs: 300, inspection: false, precision: 2, defaultSession: 3, theme: 'dark' } }
  const restored = replaceBackup(previous, parseBackup(JSON.stringify(old)))
  assert.deepEqual(restored.timer.sessions, [
    session(3, '333', 'Practice', [solve()]),
    session(4, 'clock', 'Archive', [solve({ penalty: '+2' })]),
  ])
  assert.deepEqual(restored.learning, { 'f2l-1': 'mastered', 'guide:clock:beginner': 'learning' })
  assert.equal(restored.settings.defaultSession, 3)
  assert.equal(restored.settings.showLegacyPuzzles, false)
  assert.deepEqual(parseBackup(JSON.stringify(restored)), restored)
})

test('rejects invalid puzzles, session references, and inspection records', () => {
  const backup = workspace([session(1, 'fto', 'Timers', [solve()])])
  for (const alter of [
    copy => { copy.timer.sessions[0].puzzle = 'unknown' },
    copy => { copy.timer.lastSessionByPuzzle.fto = 99 },
    copy => { copy.settings.defaultSession = 99 },
    copy => { copy.timer.sessions[0].solves[0].inspectionExpired = true },
  ]) {
    const copy = structuredClone(backup)
    alter(copy)
    assert.throws(() => parseBackup(JSON.stringify(copy)), /invalid/)
  }
})

test('merge reserves incoming IDs and repeats without mixing same-name sessions', () => {
  const local = workspace([session(1, '333', 'Practice')])
  const incoming = workspace([
    session(1, 'fto', 'Practice', [solve({ scramble: 'L U' })]),
    session(2, 'fto', 'Practice', [solve({ scramble: 'F U' })]),
    session(3, 'clock', 'Practice', [solve({ scramble: 'UR3+' })]),
  ])
  const merged = mergeBackup(local, incoming)
  assert.deepEqual(merged.timer.sessions.map(({ id }) => id), [1, 4, 2, 3])
  assert.deepEqual(mergeBackup(merged, incoming), merged)
  assert.deepEqual(parseBackup(JSON.stringify(merged)), merged)
})

test('local penalties and settings win and legitimate duplicate solves keep their count', () => {
  const localSolve = solve({ penalty: 'dnf' })
  const local = workspace([session(1, '333', 'Practice', [localSolve])], {
    settings: { ...defaultSettings, holdMs: 500 }, learning: { 'f2l-1': 'learning' },
  })
  const incoming = workspace([session(1, '333', 'Practice', [solve(), solve()])], {
    learning: { 'f2l-1': 'mastered' }, favorites: ['f2l-1'],
  })
  const merged = mergeBackup(local, incoming)
  assert.deepEqual(merged.timer.sessions[0].solves, [localSolve, solve()])
  assert.deepEqual(merged.settings, local.settings)
  assert.deepEqual(merged.learning, local.learning)
  assert.deepEqual(merged.favorites, ['f2l-1'])
  assert.deepEqual(mergeBackup(merged, incoming), merged)
})

test('CSV round-trips IDs, puzzle labels, raw penalties, escaped text, and inspection expiry', () => {
  const timer = workspace([
    session(5, 'clock', '=Archive, "A"', [
      solve({ scramble: 'UR3+\ny2', penalty: '+2' }),
      solve({ durationMs: 0, recordedAt: time - 1000, penalty: 'dnf', inspectionExpired: true }),
    ]),
    session(7, 'fto', '=Archive, "A"', [solve({ scramble: "'+L" })]),
  ]).timer
  const csv = solveCsv(timer)
  assert.ok(csv.includes(`"'=Archive, ""A"""`))
  assert.deepEqual(parseSolveCsv('\uFEFF' + csv), timer)
})

test('imports the old CSV format and rejects malformed quotes or contradictory session IDs', () => {
  const header = 'Puzzle,Session,Recorded at,Raw milliseconds,Penalty,Adjusted milliseconds,Scramble'
  const row = '333,Practice,2026-12-17T12:00:00.000Z,12345,OK,12345,R U'
  assert.equal(parseSolveCsv(header + '\n' + row).sessions[0].solves[0].durationMs, 12345)
  assert.throws(() => parseSolveCsv(header + '\n' + row + '"'), /quoting/)
  assert.throws(() => parseSolveCsv(header + ',Session ID\n' + row + ',1\n' + row.replace('333', 'fto') + ',1'), /record 3/)
})
