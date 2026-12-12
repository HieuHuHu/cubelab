import assert from 'node:assert/strict'
import expectedRecognition from './cfop-recognition.json' with { type: 'json' }

const uTurns = ['', 'U', 'U2', "U'"]
const yTurns = ['', 'y', 'y2', "y'"]
const top = [0, 1, 2, 3]
const bottomCorners = [4, 5, 6, 7]
const lowerEdges = [4, 5, 6, 7, 8, 9, 10, 11]
const orbits = ['CORNERS', 'EDGES']

function equalSlots(pattern, reference, orbit, slots) {
  const a = pattern.patternData[orbit]
  const b = reference.patternData[orbit]
  return slots.every(i => a.pieces[i] === b.pieces[i] && a.orientation[i] === b.orientation[i])
}

function f2lSignature(pattern, reference) {
  // DFR corner and FR edge, in the center-aligned frame used by the sources.
  return [4, 8].map((home, index) => {
    const orbit = orbits[index]
    const { pieces, orientation } = pattern.patternData[orbit]
    const slot = pieces.indexOf(reference.patternData[orbit].pieces[home])
    return slot + ':' + orientation[slot]
  }).join('|')
}

function recognitionKey(pattern, reference, category) {
  return uTurns.flatMap(auf => {
    const start = pattern.applyAlg(auf)
    if (category === 'F2L') return [f2lSignature(start, reference)]
    if (category === 'OLL') return [orbits.map(orbit => start.patternData[orbit].orientation.slice(0, 4).join('')).join('|')]
    return uTurns.map(offset => {
      // Ignore the solved U alignment while retaining the direction of cycles.
      const target = reference.applyAlg(offset)
      return orbits.map(orbit => start.patternData[orbit].pieces.slice(0, 4)
        .map(piece => target.patternData[orbit].pieces.indexOf(piece)).join('')).join('|')
    })
  }).sort()[0]
}

export function verifyCfop(cases, model, applyNotation, alternativeAuf) {
  const base = model.defaultPattern().applyAlg('z2')
  const frames = yTurns.map(turn => base.applyAlg(turn))
  const aligned = pattern => {
    const index = frames.findIndex(frame => equalSlots(pattern, frame, 'CENTERS', [0, 1, 2, 3, 4, 5]))
    return index < 0 ? null : pattern.applyAlg(yTurns[(4 - index) % 4])
  }
  const floorSolved = pattern => equalSlots(pattern, base, 'CORNERS', bottomCorners) &&
    equalSlots(pattern, base, 'EDGES', lowerEdges)
  const seen = { F2L: new Set(), OLL: new Set(), PLL: new Set() }
  assert.deepEqual(new Set(cases.map(row => row.id)), new Set(Object.keys(expectedRecognition)), 'CFOP inventory changed')

  for (const row of cases) {
    const { id, category } = row
    const start = applyNotation(base, row.visualizationSetup)
    const frame = aligned(start)
    assert(frame, id + ': wrong cube orientation')
    if (category === 'F2L') {
      assert(equalSlots(frame, base, 'CORNERS', [5, 6, 7]) &&
        equalSlots(frame, base, 'EDGES', [4, 5, 6, 7, 9, 10, 11]), id + ': cross or another slot is unsolved')
    } else {
      assert(floorSolved(frame), id + ': first two layers are unsolved in the preview')
      if (category === 'PLL') assert(orbits.every(orbit => top.every(i => !frame.patternData[orbit].orientation[i])),
        id + ': last layer is not oriented in the preview')
    }
    const signature = recognitionKey(frame, base, category)
    assert.equal(signature, expectedRecognition[id], id + ': preview differs from the reference pattern')
    assert(!seen[category].has(signature), id + ': duplicate recognition state')
    seen[category].add(signature)

    function achievesGoal(current) {
      const end = aligned(current)
      if (!end || !floorSolved(end)) return false
      if (category === 'F2L') return true
      if (category === 'OLL') return orbits.every(orbit => top.every(i => !end.patternData[orbit].orientation[i]))
      return uTurns.some(move => end.applyAlg(move).isIdentical(base))
    }

    assert(achievesGoal(applyNotation(start, row.notation)), id + ': primary fails the solve stage')
    const alignments = (row.alternatives ?? []).map(alg =>
      uTurns.find(auf => achievesGoal(applyNotation(start.applyAlg(auf), alg))) ?? null)
    assert.deepEqual(alignments, alternativeAuf[id] ?? alignments.map(() => ''), id + ': alternative verification changed')
  }
  assert.deepEqual(Object.values(seen).map(values => values.size), [41, 57, 21])
}
