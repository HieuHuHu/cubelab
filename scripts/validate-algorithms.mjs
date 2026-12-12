import assert from 'node:assert/strict'
import { Alg, Move } from 'cubing/alg'
import { puzzles } from 'cubing/puzzles'
import { createServer } from 'vite'
import { getPuzzleGeometryByName } from 'cubing/puzzle-geometry'
import { hasParityCheck, verifyReductionParity, verifyFourLook, verifyOrtega } from './algorithm-stages.mjs'

const square1Cuts = [[11, 0], [5, 6], [23, 12], [17, 18]]

function square1Piece(wedge) {
  // In the cubing.js model each corner occupies two wedges. Edges take one.
  const edgeOffset = wedge < 12 ? 2 : 0
  return wedge - Number((wedge + 3 - edgeOffset) % 3 === 2)
}

export function applyNotation(pattern, notation) {
  assert(typeof notation === 'string' && notation.trim(), 'missing notation')
  const alg = new Alg(notation)
  for (const step of alg.experimentalExpand()) {
    if (!(step instanceof Move)) continue
    if (pattern.kpuzzle.name() === 'Square-1' && step.toString() === '/') {
      const { pieces } = pattern.patternData.WEDGES
      assert(square1Cuts.every(([before, after]) => square1Piece(pieces[before]) !== square1Piece(pieces[after])),
        'Square-1 slice would split a corner')
    }
    pattern = pattern.applyMove(step)
  }
  return pattern
}

function auditCase(algorithm, model) {
  const solved = model.defaultPattern()
  const reference = algorithm.startingOrientation ? applyNotation(solved, algorithm.startingOrientation) : solved
  const start = applyNotation(reference, algorithm.visualizationSetup)
  applyNotation(start, algorithm.notation)
  for (const alternative of algorithm.alternatives ?? []) applyNotation(start, alternative)
}

async function main() {
  const vite = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, watch: null },
  })
  try {
    const { algorithms } = await vite.ssrLoadModule('/src/data/algorithms/index.ts')
    const { additionalCases } = await vite.ssrLoadModule('/src/data/algorithms/additionalCases.ts')
    const { additionalCaseIds } = await vite.ssrLoadModule('/src/data/algorithms/caseIds.ts')
    const { ortegaEntries } = await vite.ssrLoadModule('/src/data/algorithms/ortegaCases.ts')
    const { ortegaSets, fourLookSets, fourLookAlternativeAuf } = await vite.ssrLoadModule('/src/data/algorithms/collections.ts')
    const registry = (await vite.ssrLoadModule('/src/data/puzzles.ts')).puzzles
    const cases = [...algorithms, ...additionalCases]
    const ids = new Set()
    const models = new Map()
    const ortegaById = new Map(ortegaEntries.map(entry => [entry.id, entry]))
    const fourLookIds = new Set(fourLookSets.flatMap(set => set.groups.flatMap(group => group.caseIds)))
    const ortegaIds = new Set(ortegaSets.flatMap(set => set.groups.flatMap(group => group.caseIds)))
    assert.deepEqual(new Set(ortegaById.keys()), ortegaIds, 'Ortega sets must include every verified case exactly once')
    assert.deepEqual(ortegaSets.map(set => set.groups.flatMap(group => group.caseIds).length), [7, 5])
    assert.deepEqual(fourLookSets.map(set => set.groups.flatMap(group => group.caseIds).length), [10, 6])
    assert.equal(fourLookIds.size, 16)
    const geometry = new Map()
    let checkedParity = 0
    let checkedFourLook = 0
    let checkedOrtega = 0
    let failures = 0

    assert.equal(algorithms.length, 119, 'the original CFOP inventory must be preserved')
    assert.deepEqual(new Set(additionalCases.map(({ id }) => id)), new Set(additionalCaseIds), 'backup ID index must match additional cases')

    for (const algorithm of cases) {
      const puzzle = algorithm.puzzle ?? '333'
      try {
        assert(!ids.has(algorithm.id), 'duplicate case ID')
        ids.add(algorithm.id)
        assert.equal(new URL(algorithm.sourceUrl).protocol, 'https:', 'case must link to an HTTPS source')
        if (algorithm.method) assert(registry[puzzle].methods.some(({ id }) => id === algorithm.method), 'unregistered method')
        const playerId = registry[puzzle].visualization.puzzle
        if (!models.has(playerId)) models.set(playerId, await puzzles[playerId].kpuzzle())
        const model = models.get(playerId)
        auditCase(algorithm, model)
        if (ortegaById.has(algorithm.id)) {
          verifyOrtega(algorithm, ortegaById.get(algorithm.id), model, applyNotation)
          checkedOrtega += 1
        } else if (hasParityCheck(algorithm.id)) {
          if (!geometry.has(playerId)) geometry.set(playerId, getPuzzleGeometryByName(playerId, { allMoves: true, orientCenters: true }).get3d())
          verifyReductionParity(algorithm, model, geometry.get(playerId), applyNotation)
          checkedParity += 1
        } else if (algorithm.verificationStatus === 'model-verified') {
          assert.fail('missing independent case validation')
        }
        if (fourLookIds.has(algorithm.id)) {
          const alternatives = verifyFourLook(algorithm, model, applyNotation).map(alternative => alternative?.alignment ?? null)
          assert.deepEqual(alternatives, fourLookAlternativeAuf[algorithm.id] ?? alternatives.map(() => ''),
            'published alternative alignment does not match the verified result')
          checkedFourLook += 1
        }
      } catch (error) {
        failures += 1
        console.error(algorithm.id + ' — ' + error.message)
      }
    }
    console.log((cases.length - failures) + '/' + cases.length + ' cases passed the notation and puzzle-model audit.')
    assert.equal(checkedOrtega, ortegaIds.size, 'all Ortega records must pass recognition and outcome checks')
    assert.equal(checkedFourLook, fourLookIds.size, 'all four-look selections must pass recognition and outcome checks')
    console.log(checkedOrtega + ' Ortega cases and ' + checkedFourLook + ' four-look selections passed independent start-state and solve-stage checks.')
    assert.equal(checkedParity, 5, 'all five reduction parity cases must pass')
    console.log(checkedParity + ' reduction parity cases passed wing, center-color, and protected-piece checks.')
    if (failures) process.exitCode = 1
  } finally {
    await vite.close()
  }
}

await main()
