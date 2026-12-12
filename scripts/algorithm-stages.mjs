import assert from 'node:assert/strict'

const auf = ['', 'U', 'U2', "U'"]
const frontRotations = ['', 'y', 'y2', "y'"]
const top = [0, 1, 2, 3]
const bottomCorners = [4, 5, 6, 7]
const lowerEdges = [4, 5, 6, 7, 8, 9, 10, 11]

function equalSlots(left, right, orbit, positions) {
  const a = left.patternData[orbit]
  const b = right.patternData[orbit]
  return positions.every(i => a.pieces[i] === b.pieces[i] && a.orientation[i] === b.orientation[i])
}

function signature(pattern, orbit, positions) {
  return positions.map(i => pattern.patternData[orbit].orientation[i]).join('')
}

function cyclicKey(values) {
  return values.map((_, i) => values.slice(i).concat(values.slice(0, i)).join('')).sort()[0]
}

function sideBars(pieces, reference) {
  const indexes = pieces.map(piece => reference.indexOf(piece))
  assert(!indexes.includes(-1), 'corner moved to the other layer')
  return indexes.filter((value, i) => (value + 1) % 4 === indexes[(i + 1) % 4]).length
}

export function verifyOrtega(caseData, recognition, model, applyNotation) {
  const solved = model.defaultPattern().applyAlg('z2')
  assert.equal(caseData.startingOrientation, 'z2', 'use yellow on top and white on bottom')
  const start = applyNotation(solved, caseData.visualizationSetup)
  const reference = solved.patternData.CORNERS.pieces
  const corners = start.patternData.CORNERS
  const checkLayers = ({ patternData }) => {
    assert(patternData.CORNERS.pieces.slice(0, 4).every(value => reference.slice(0, 4).includes(value)), 'top corners left the top layer')
    assert.equal(signature({ patternData }, 'CORNERS', bottomCorners), '0000', 'white face was disturbed')
  }
  checkLayers(start)

  if (recognition.topTwists) {
    assert.equal(signature(start, 'CORNERS', top), recognition.topTwists, 'setup does not match the published yellow stickers')
  } else {
    assert.equal(signature(start, 'CORNERS', top), '0000', 'PBL requires both faces oriented')
    assert.deepEqual([
      sideBars(corners.pieces.slice(0, 4), reference.slice(0, 4)),
      sideBars(corners.pieces.slice(4), reference.slice(4)),
    ], recognition.bars, 'setup does not match the published top/bottom bar pattern')
  }

  for (const notation of [caseData.notation, ...(caseData.alternatives ?? [])]) {
    const end = applyNotation(start, notation)
    checkLayers(end)
    assert.equal(signature(end, 'CORNERS', top), '0000', 'solution did not orient the top corners')
    if (recognition.bars) {
      const after = end.patternData.CORNERS
      assert.equal(sideBars(after.pieces.slice(0, 4), reference.slice(0, 4)), 4, 'top layer remains permuted')
      assert.equal(sideBars(after.pieces.slice(4), reference.slice(4)), 4, 'bottom layer remains permuted')
    }
  }
}

const edgeShapes = { 'oll-2': '1111', 'oll-44': '0011', 'oll-45': '0101' }
const cornerShapes = {
  'oll-27': '2220', 'oll-26': '1011', 'oll-25': '2010', 'oll-23': '0012',
  'oll-24': '0021', 'oll-21': '2121', 'oll-22': '2112',
}
const cornerBars = { 'pll-t': 1, 'pll-y': 0 }
const edgePermutations = { 'pll-ua': '0231', 'pll-ub': '0312', 'pll-h': '2301', 'pll-z': '1032' }

function centersAligned(pattern, reference) {
  return equalSlots(pattern, reference, 'CENTERS', [0, 1, 2, 3, 4, 5])
}

function floorAligned(pattern, reference) {
  return centersAligned(pattern, reference) && equalSlots(pattern, reference, 'CORNERS', bottomCorners) &&
    equalSlots(pattern, reference, 'EDGES', lowerEdges)
}

function edgeKey(pattern, reference) {
  const a = pattern.patternData.EDGES.pieces.slice(0, 4)
  const b = reference.patternData.EDGES.pieces.slice(0, 4)
  const perm = a.map(value => b.indexOf(value))
  return top.map(rotation => perm.map((_, i) => (perm[(i + rotation) % 4] - rotation + 4) % 4).join('')).sort()[0]
}

export function verifyFourLook(algorithm, model, applyNotation) {
  const solved = model.defaultPattern().applyAlg('z2')
  const refs = frontRotations.map(y => y ? solved.applyAlg(y) : solved)
  const start = applyNotation(solved, algorithm.visualizationSetup)
  const reference = refs.find(ref => floorAligned(start, ref))
  assert(reference, 'the first two layers must be solved in the displayed state')
  const { id } = algorithm
  const isOll = algorithm.category === 'OLL'
  const edgeOrientation = signature(start, 'EDGES', top)
  const cornerOrientation = signature(start, 'CORNERS', top)

  if (id in edgeShapes) assert.equal(cyclicKey([...edgeOrientation]), cyclicKey([...edgeShapes[id]]), 'wrong edge orientation case')
  else if (id in cornerShapes) {
    assert.equal(edgeOrientation, '0000', 'corner orientation requires an oriented cross')
    assert.equal(cyclicKey([...cornerOrientation]), cyclicKey([...cornerShapes[id]]), 'wrong corner orientation case')
  } else {
    assert.equal(edgeOrientation + cornerOrientation, '00000000', 'PLL requires all top stickers oriented')
    if (id in cornerBars) {
      assert.equal(sideBars(start.patternData.CORNERS.pieces.slice(0, 4), reference.patternData.CORNERS.pieces.slice(0, 4)),
        cornerBars[id], 'wrong corner permutation case')
    } else {
      const aligned = auf.map(turn => turn ? start.applyAlg(turn) : start)
        .find(state => equalSlots(state, reference, 'CORNERS', top))
      assert(aligned, 'the edge permutation case must start with aligned corners after AUF')
      const expected = { patternData: { EDGES: { pieces: [...edgePermutations[id]].map(i => reference.patternData.EDGES.pieces[Number(i)]) } } }
      assert.equal(edgeKey(aligned, reference), edgeKey(expected, reference), 'wrong edge permutation case')
    }
  }

  function solvesStage(end) {
    const target = refs.find(ref => floorAligned(end, ref))
    if (!target || signature(end, 'EDGES', top) !== '0000') return false
    if (id in edgeShapes) return true
    if (signature(end, 'CORNERS', top) !== '0000') return false
    if (isOll) return true
    return auf.some(turn => {
      const aligned = turn ? end.applyAlg(turn) : end
      return equalSlots(aligned, target, 'CORNERS', top) &&
        (id in cornerBars || equalSlots(aligned, target, 'EDGES', top))
    })
  }

  assert(solvesStage(applyNotation(start, algorithm.notation)), 'primary fails its expected four-look stage from the displayed hold')
  return (algorithm.alternatives ?? []).map(notation => {
    const alignment = auf.find(turn => solvesStage(applyNotation(turn ? start.applyAlg(turn) : start, notation)))
    return alignment === undefined ? null : { notation, alignment }
  })
}

const parityOrbits = {
  '444-reduction-oll-parity': 'EDGES',
  '444-reduction-pll-parity': 'EDGES',
  '555-reduction-edge-parity': 'EDGES',
  '666-reduction-inner-wing-parity': 'EDGES2',
  '777-reduction-outer-wing-parity': 'EDGES',
}

export function hasParityCheck(id) {
  return Object.hasOwn(parityOrbits, id)
}

export function verifyReductionParity(algorithm, model, geometry, applyNotation) {
  const solved = model.defaultPattern()
  const start = applyNotation(solved, algorithm.visualizationSetup)
  const orbit = parityOrbits[algorithm.id]
  const wingFaces = new Map()
  const centerFaces = new Map()
  for (const { orbit: name, ord, face } of geometry.stickers) {
    if (name === orbit) {
      const faces = wingFaces.get(ord) ?? new Set()
      faces.add(geometry.faces[face].name)
      wingFaces.set(ord, faces)
    }
    if (name.startsWith('CENTERS')) centerFaces.set(name + ':' + ord, face)
  }
  const wingsAt = side => [...wingFaces].filter(([, faces]) => faces.has('U') && faces.has(side)).map(([id]) => id).sort((a, b) => a - b)
  const front = wingsAt('F')
  const back = wingsAt('B')
  assert.equal(front.length, 2, 'expected two wings at UF in the selected orbit')
  assert.equal(back.length, 2, 'expected two wings at UB in the selected orbit')
  const oppositeSwap = algorithm.id === '444-reduction-pll-parity'
  const wingPairs = oppositeSwap ? [[back[0], front[0]], [front[1], back[1]]] : [front]
  const expected = new Map(wingPairs.flatMap(([a, b]) => [[a, b], [b, a]]))
  const wingState = start.patternData[orbit]
  for (const [name, reference] of Object.entries(solved.patternData)) {
    const slots = reference.pieces.map((_, i) => i)
    if (name === orbit) {
      for (const i of slots) {
        assert.equal(wingState.pieces[i], expected.get(i) ?? i, 'unexpected wing permutation at ' + i)
        assert.equal(wingState.orientation[i], Number(!oppositeSwap && expected.has(i)), 'unexpected wing orientation at ' + i)
      }
    } else if (name.startsWith('CENTERS')) {
      assert(slots.every(i => centerFaces.get(name + ':' + start.patternData[name].pieces[i]) ===
        centerFaces.get(name + ':' + reference.pieces[i])), 'setup changed a center color')
    } else {
      assert(equalSlots(start, solved, name, slots), 'setup disturbed protected orbit ' + name)
    }
  }
  for (const notation of [algorithm.notation, ...(algorithm.alternatives ?? [])]) {
    const end = applyNotation(start, notation)
    assert(end.isIdentical(solved), 'parity sequence did not resolve the displayed wings')
  }
}
