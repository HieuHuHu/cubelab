import assert from 'node:assert/strict'

export const familyTwists = { Sune: '2220', 'Anti-Sune': '1011', H: '2121', Pi: '2112', U: '0012', T: '0021', L: '2010', 'Oriented Corners': '0000' }
const bottomBars = { cll: 4, 'eg-1': 1, 'eg-2': 0 }
const orientedBars = {
  '222-ortega-adjacent-top': 1, '222-ortega-diagonal-top': 0, '222-ortega-adjacent-both': 1,
  '222-ortega-opp-opp': 0, '222-ortega-adjacent-diagonal': 1,
  '222-eg-1-top-solved': 4, '222-eg-1-top-diagonal': 0, '222-eg-2-top-solved': 4,
}
const offsets = [0, 1, 2, 3]

export function cyclicKey(values) {
  return offsets.map(shift => values.map((_, i) => values[(i + shift) % 4]).join('')).sort()[0]
}

export function topClass(pieces, twists) {
  // Rotate the four U positions and choose the side-color reference. The
  // resulting key identifies a top pattern without choosing a physical hold.
  return offsets.map(offset => cyclicKey(pieces.map((piece, i) => ((piece + offset) % 4) + ':' + twists[i] + ';'))).sort()[0]
}

function countBars(pieces) {
  return pieces.filter((piece, i) => (piece + 1) % 4 === pieces[(i + 1) % 4] % 4).length
}

function permutations(values) {
  if (values.length === 1) return [values]
  return values.flatMap(value => permutations(values.filter(item => item !== value)).map(rest => [value, ...rest]))
}

export function topClasses() {
  const cases = new Set()
  for (const pieces of permutations(offsets)) {
    for (let a = 0; a < 3; a += 1) for (let b = 0; b < 3; b += 1) for (let c = 0; c < 3; c += 1) {
      cases.add(topClass(pieces, [a, b, c, (9 - a - b - c) % 3]))
    }
  }
  return cases
}

export function verifyLastLayerSets(sets, casesById, model, applyNotation) {
  const solved = model.defaultPattern().applyAlg('z2')
  const pieceHome = solved.patternData.CORNERS.pieces
  const orientations = [solved]
  for (const frame of orientations) {
    for (const turn of ['x', 'y']) {
      const rotated = frame.applyAlg(turn)
      if (!orientations.some(item => item.isIdentical(rotated))) orientations.push(rotated)
    }
  }
  assert.equal(orientations.length, 24)
  const all = topClasses()
  assert.equal(all.size, 43)
  for (const set of sets) {
    const candidates = new Set(all)
    if (set.id === 'cll') candidates.delete(topClass(offsets, [0, 0, 0, 0]))
    for (const group of set.groups) for (const id of group.caseIds) {
      const row = casesById.get(id)
      assert(row && row.verificationStatus === 'model-verified', 'missing verified case ' + id)
      assert.equal(row.startingOrientation, 'z2', id + ': yellow must start on top')
      const start = applyNotation(solved, row.visualizationSetup)
      const { pieces, orientation } = start.patternData.CORNERS
      const top = pieces.slice(0, 4).map(piece => pieceHome.indexOf(piece))
      const bottom = pieces.slice(4).map(piece => pieceHome.indexOf(piece))
      assert(top.every(piece => piece < 4) && orientation.slice(4).every(value => !value), id + ': white face not built')
      assert.equal(countBars(bottom), bottomBars[set.id], id + ': wrong bottom permutation')
      assert.equal(cyclicKey(orientation.slice(0, 4)), cyclicKey([...familyTwists[group.name]]), id + ': wrong orientation family')
      if (group.name === 'Oriented Corners') assert.equal(countBars(top), orientedBars[id], id + ': wrong top permutation')
      assert(candidates.delete(topClass(top, orientation.slice(0, 4))), id + ': duplicate or unexpected top pattern')
      for (const alg of [row.notation, ...(row.alternatives ?? [])]) {
        const end = applyNotation(start, alg)
        assert(orientations.some(item => item.isIdentical(end)), id + ': solution does not fully solve the source hold')
      }
    }
    assert.equal(candidates.size, 0, set.id + ': missing top patterns')
  }
}
