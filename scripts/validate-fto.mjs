import assert from 'node:assert/strict'

// Stage expectations come from the published beginner and Bencisco guides.
// These supplement move legality. The display setups are still representative
// drills, so passing these checks does not certify the exact reference hold.
const drills = {
  'fto-beginner-center-cycle': { corners: 'fixed', movedCenters: 3 },
  'fto-bencisco-sledge': { corners: 'cycle' },
  'fto-bencisco-bottom-triple': { corners: 'cycle' },
  'fto-bencisco-double-flip': { corners: 'flip', movedCenters: 4 },
}

const moved = (actual, expected) => actual.reduce((count, piece, index) => count + Number(piece !== expected[index]), 0)

export function verifyFtoDrills(cases, model, applyNotation) {
  const byId = new Map(cases.map(row => [row.id, row]))
  const solved = model.defaultPattern()
  const baseline = solved.patternData

  for (const [id, expected] of Object.entries(drills)) {
    const algorithm = byId.get(id)
    assert.equal(algorithm?.puzzle, 'fto', id + ' must remain an FTO drill')
    assert.ok(!algorithm.startingOrientation, id + ' expects the standard FTO hold')
    const start = applyNotation(solved, algorithm.visualizationSetup)
    const { C4RNER: corners, CENTERS: centers, EDGES: edges } = start.patternData
    assert.deepEqual(edges, baseline.EDGES, id + ' changes protected edges')

    if (expected.corners === 'fixed') {
      assert.deepEqual(corners, baseline.C4RNER, id + ' changes protected corners')
    } else if (expected.corners === 'cycle') {
      assert.equal(moved(corners.pieces, baseline.C4RNER.pieces), 3, id + ' must move three corners')
      assert.notDeepEqual(centers.pieces, baseline.CENTERS.pieces, id + ' must move inner centers')
    } else {
      assert.deepEqual(corners.pieces, baseline.C4RNER.pieces, id + ' displaces a corner')
      assert.equal(corners.orientation.filter(value => value === 2).length, 2, id + ' must flip two corners')
      assert.equal(corners.orientation.filter(value => value === 0).length, corners.orientation.length - 2,
        id + ' must leave the other corners oriented')
    }

    if (expected.movedCenters !== undefined) {
      assert.equal(moved(centers.pieces, baseline.CENTERS.pieces), expected.movedCenters,
        id + ' has the wrong number of displaced centers')
    }

    for (const notation of [algorithm.notation, ...(algorithm.alternatives ?? [])]) {
      assert.deepEqual(applyNotation(start, notation).patternData, baseline, id + ' does not restore the drill state')
    }
  }
  return Object.keys(drills).length
}
