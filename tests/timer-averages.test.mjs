import assert from 'node:assert/strict'
import { test } from 'node:test'
import { averageOf, bestAverage, solveTime, summarizeSolves } from '../src/components/timer/solveSessions.ts'

function solve(durationMs, penalty = 'ok') {
  return { durationMs, penalty, scramble: 'R U', recordedAt: 0 }
}

test('applies +2 and counts DNF without including it in finite statistics', () => {
  const solves = [solve(10000), solve(12000, '+2'), solve(9000, 'dnf')]

  assert.equal(solveTime(solves[1]), 14000)
  assert.equal(solveTime(solves[2]), Infinity)
  assert.deepEqual(summarizeSolves(solves), {
    count: 3, dnf: 1, rawTime: 31000, best: 10000, worst: 14000, mean: 12000,
  })
})

test('applies +2 before ranking attempts for trimming', () => {
  const solves = [solve(10000, '+2'), solve(11000), solve(11500), solve(12500), solve(15000)]

  assert.equal(averageOf(solves, 5), 12000)
})

const averages = [
  { count: 5, trim: 1, expected: 16670 },
  { count: 12, trim: 1, expected: 15500 },
  { count: 50, trim: 3, expected: 15110 },
  { count: 100, trim: 5, expected: 15060 },
]

for (const { count, trim, expected } of averages) {
  const central = [solve(20000), ...Array(count - 2 * trim - 1).fill(solve(15000))]
  const fastest = Array(trim).fill(solve(1000))
  const slowest = Array(trim).fill(solve(60000))

  test(`ao${count} requires ${count} attempts and trims ${trim} at each end`, () => {
    const solves = [...slowest, ...central, ...fastest]

    assert.equal(averageOf(solves.slice(1), count), null)
    assert.equal(bestAverage(solves.slice(1), count), null)
    assert.equal(averageOf([...solves, solve(1)], count), expected)
  })

  test(`ao${count} can discard ${trim} DNFs, but one more makes it a DNF`, () => {
    const dnfs = Array(trim).fill(solve(500, 'dnf'))

    assert.equal(averageOf([...dnfs, ...central, ...fastest], count), expected)
    assert.equal(averageOf([...dnfs, solve(500, 'dnf'), ...central.slice(1), ...fastest], count), Infinity)
  })
}

test('best ao5 evaluates overlapping windows, including past a DNF window', () => {
  const solves = [solve(10000, 'dnf'), solve(10000, 'dnf'), ...[12000, 14000, 16000, 18000, 22000].map(time => solve(time))]

  assert.equal(averageOf(solves, 5), Infinity)
  assert.equal(bestAverage(solves, 5), 16000)
})
