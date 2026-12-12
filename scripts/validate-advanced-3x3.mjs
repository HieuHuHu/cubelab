import assert from 'node:assert/strict'
import { cyclicKey, familyTwists, topClass, topClasses } from './validate-2x2-last-layer.mjs'

// LSE source holds use face slots UF, UR, UB, UL, DF and DB.
const edgeMasks = {
  'eo-front-arrow': '110110', 'eo-back-arrow': '011101', 'eo-front-1-1': '100001',
  'eo-back-1-1': '001010', 'eo-2-adj-2': '001111', 'eo-2-adj-0': '011000',
  'eo-2-opp-2': '010111', 'eo-2-opp-0': '101000', 'eo-0-2': '000011',
  'eo-4-0': '111100', 'eo-all-6': '111111',
}
const edgeCycles = { 'ep-ua': '1320', 'ep-ub': '3021', 'ep-z': '3210', 'ep-h': '2301' }

function equalSlots(a, b, orbit, slots) {
  const left = a.patternData[orbit]
  const right = b.patternData[orbit]
  return slots.every(i => left.pieces[i] === right.pieces[i] && left.orientation[i] === right.orientation[i])
}

export function verifyAdvancedSets(sets, casesById, model, applyNotation) {
  const solved = model.defaultPattern().applyAlg('z2')
  const uTurns = ['', 'U', 'U2', "U'"]
  const frames = ['', 'y', 'y2', "y'"].map(yaw => solved.applyAlg(yaw))
  const uCorners = [0, 1, 2, 3]
  const mEdges = [0, 1, 2, 3, 4, 6]

  for (const set of sets) {
    const remaining = topClasses()
    remaining.delete(topClass(uCorners, [0, 0, 0, 0]))
    const lseSeen = new Set()
    const findFrame = pattern => frames.find(frame => equalSlots(pattern, frame, 'CORNERS', [4, 5, 6, 7]) &&
      equalSlots(pattern, frame, 'EDGES', set.id === 'coll' ? [4, 5, 6, 7, 8, 9, 10, 11] : [5, 7, 8, 9, 10, 11]) &&
      equalSlots(pattern, frame, 'CENTERS', set.id === 'coll' ? [0, 1, 2, 3, 4, 5] : [1, 3]))
    const orientationsMatch = (pattern, frame) => pattern.patternData.EDGES.orientation.every((value, i) =>
      value === frame.patternData.EDGES.orientation[i])
    const cornersAligned = (pattern, frame) => uTurns.some(auf => equalSlots(pattern.applyAlg(auf), frame, 'CORNERS', uCorners))
    for (const group of set.groups) for (const id of group.caseIds) {
      const row = casesById.get(id)
      const start = applyNotation(solved, row.visualizationSetup)
      const reference = findFrame(start)
      assert(reference, id + ': protected pieces do not match the displayed hold')
      if (set.id === 'lse') {
        assert(cornersAligned(start, reference), id + ': LSE requires solved corners')
        const { orientation, pieces } = start.patternData.EDGES
        const mask = mEdges.map(i => orientation[i]).join('')
        const key = id.slice('333-lse-'.length)
        if (group.name === 'EO') {
          assert.equal(mask, edgeMasks[key], id + ': wrong oriented-edge pattern')
          lseSeen.add(mask)
        } else {
          assert.equal(mask, '000000', id + ': edges must be oriented before EP')
          assert.equal(pieces.slice(0, 4).map(piece => reference.patternData.EDGES.pieces.indexOf(piece)).join(''), edgeCycles[key],
            id + ': wrong edge permutation')
          lseSeen.add(edgeCycles[key] + 'ep')
        }
      } else {
        const { orientation, pieces } = start.patternData.CORNERS
        const positions = pieces.slice(0, 4).map(piece => reference.patternData.CORNERS.pieces.indexOf(piece))
        assert(remaining.delete(topClass(positions, orientation.slice(0, 4))), id + ': duplicate or unexpected corner class')
        if (set.id === 'coll') assert(orientationsMatch(start, reference), id + ': COLL requires an oriented cross')
        assert.equal(cyclicKey(orientation.slice(0, 4)), cyclicKey([...familyTwists[group.name]]), id + ': wrong corner family')
      }
      for (const notation of [row.notation, ...(row.alternatives ?? [])]) {
        const end = applyNotation(start, notation)
        const frame = findFrame(end)
        assert(frame && cornersAligned(end, frame), id + ': solution disturbed blocks or left corners unsolved')
        if (set.id !== 'cmll') assert(orientationsMatch(end, frame), id + ': edge orientation failed')
        if (set.id === 'lse' && group.name === 'EP') {
          assert(uTurns.some(auf => end.applyAlg(auf).isIdentical(frame)), id + ': final edge permutation failed')
        }
      }
    }
    if (set.id === 'lse') assert.equal(lseSeen.size, 15)
    else assert.equal(remaining.size, 0, set.id + ': missing corner classes')
  }
}
