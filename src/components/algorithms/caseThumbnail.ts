import type { KPattern } from 'cubing/kpuzzle'
import type { AlgorithmCategory } from '../../types/algorithm'

// Turn the solved cube over while retaining green as the reference front.
export const caseOrientation = 'z2'

async function loadCubeDiagram() {
  const { cube3x3x3 } = await import('cubing/puzzles')
  const [puzzle, markup] = await Promise.all([cube3x3x3.kpuzzle(), cube3x3x3.svg()])
  const template = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement
  const colors = new Map(
    Array.from(template.querySelectorAll<SVGUseElement>('use[id]'), (sticker) => [sticker.id, sticker.style.fill]),
  )
  return { puzzle, colors }
}

let diagram: ReturnType<typeof loadCubeDiagram> | undefined

export async function caseThumbnail(setup: string, category: AlgorithmCategory) {
  diagram ??= loadCubeDiagram().catch((error: unknown) => {
    diagram = undefined
    throw error
  })
  const { puzzle, colors } = await diagram
  const pattern = puzzle.defaultPattern().applyAlg(`${caseOrientation} ${setup}`)
  const svg = category === 'F2L'
    ? f2lDiagram(pattern, colors)
    : lastLayerDiagram(pattern, colors, category)
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

type Facelet = [orbit: 'CORNERS' | 'EDGES' | 'CENTERS', position: number, face: number]

// Top layer as seen from above. The back row is at the top of the diagram.
const top: Facelet[] = [
  ['CORNERS', 2, 0], ['EDGES', 2, 0], ['CORNERS', 1, 0],
  ['EDGES', 3, 0], ['CENTERS', 0, 0], ['EDGES', 1, 0],
  ['CORNERS', 3, 0], ['EDGES', 0, 0], ['CORNERS', 0, 0],
]
const sides: Facelet[][] = [
  [['CORNERS', 2, 2], ['EDGES', 2, 1], ['CORNERS', 1, 1]],
  [['CORNERS', 1, 2], ['EDGES', 1, 1], ['CORNERS', 0, 1]],
  [['CORNERS', 3, 1], ['EDGES', 0, 1], ['CORNERS', 0, 2]],
  [['CORNERS', 2, 1], ['EDGES', 3, 1], ['CORNERS', 3, 2]],
]
const sideFrames = [
  { x: 12, y: 5, dx: 20, dy: 0, width: 20, height: 7 },
  { x: 72, y: 12, dx: 0, dy: 20, width: 7, height: 20 },
  { x: 12, y: 72, dx: 20, dy: 0, width: 20, height: 7 },
  { x: 5, y: 12, dx: 0, dy: 20, width: 7, height: 20 },
]
const diagramColors = new Map([
  ['white', '#f2f2ea'], ['yellow', '#ffe64f'], ['orange', '#f58c31'],
  ['red', '#e6514e'], ['limegreen', '#50bd69'], ['rgb(34, 102, 255)', '#5795ed'],
])

// Front and right faces, row by row. The right face starts at the front edge.
const front: Facelet[] = [
  ...sides[2],
  ['EDGES', 9, 0], ['CENTERS', 2, 0], ['EDGES', 8, 0],
  ['CORNERS', 5, 2], ['EDGES', 4, 1], ['CORNERS', 4, 1],
]
const right: Facelet[] = [
  ...sides[1].toReversed(),
  ['EDGES', 8, 1], ['CENTERS', 3, 0], ['EDGES', 10, 1],
  ['CORNERS', 4, 2], ['EDGES', 5, 1], ['CORNERS', 7, 1],
]

function f2lDiagram(pattern: KPattern, colors: Map<string, string>) {
  type Point = [number, number]
  const face = (stickers: Facelet[], [x, y]: Point, [ux, uy]: Point, [vx, vy]: Point) => {
    const point = (column: number, row: number) => `${x + column * ux + row * vx},${y + column * uy + row * vy}`
    return stickers.map((sticker, i) => {
      const column = i % 3
      const row = Math.floor(i / 3)
      const corners = [point(column, row), point(column + 1, row), point(column + 1, row + 1), point(column, row + 1)]
      const fill = stickerColor(pattern, colors, ...sticker) ?? '#858984'
      return `<polygon points="${corners.join(' ')}" fill="${fill}"/>`
    }).join('')
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 88">
    <g stroke="#171814" stroke-width="1.45" stroke-linejoin="round">
      ${face(top, [42, 5], [12, 7], [-12, 7])}
      ${face(front, [6, 26], [12, 7], [0, 12])}
      ${face(right, [42, 47], [12, -7], [0, 12])}
    </g>
  </svg>`
}

function permutationArrows(pattern: KPattern) {
  const solved = pattern.kpuzzle.defaultPattern().applyAlg(caseOrientation)
  // Some setups leave a whole-cube y rotation. Match the side centers so it
  // does not appear as a last-layer permutation.
  const front = pattern.patternData.CENTERS.pieces[2]
  const reference = [solved, solved.applyAlg('y'), solved.applyAlg('y2'), solved.applyAlg("y'")]
    .find((state) => state.patternData.CENTERS.pieces[2] === front) ?? solved
  const destinations = top.map(([orbit, position]) => {
    const piece = pattern.patternData[orbit].pieces[position]
    return top.findIndex(([slotOrbit, slot]) =>
      slotOrbit === orbit && reference.patternData[orbit].pieces[slot] === piece,
    )
  })
  const coordinate = (index: number) => [22 + (index % 3) * 20, 22 + Math.floor(index / 3) * 20]

  return destinations.map((to, from) => {
    if (to < 0 || to === from) return ''
    const swap = destinations[to] === from
    if (swap && to < from) return ''
    const [x1, y1] = coordinate(from)
    const [x2, y2] = coordinate(to)
    const inset = 4 / Math.hypot(x2 - x1, y2 - y1)
    const dx = (x2 - x1) * inset
    const dy = (y2 - y1) * inset
    const back = swap ? ' marker-start="url(#arrow)"' : ''
    return `<line x1="${x1 + dx}" y1="${y1 + dy}" x2="${x2 - dx}" y2="${y2 - dy}" marker-end="url(#arrow)"${back}/>`
  }).join('')
}

function lastLayerDiagram(pattern: KPattern, colors: Map<string, string>, category: 'OLL' | 'PLL') {
  const rect = (facelet: Facelet, x: number, y: number, width: number, height: number) => {
    const color = stickerColor(pattern, colors, ...facelet)
    const fill = category === 'OLL' && color !== 'yellow' ? '#858984' : diagramColors.get(color ?? '') ?? '#5795ed'
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`
  }
  const face = top.map((sticker, i) => rect(sticker, 12 + (i % 3) * 20, 12 + Math.floor(i / 3) * 20, 20, 20))
  const rim = sides.flatMap((stickers, side) => {
    const { x, y, dx, dy, width, height } = sideFrames[side]
    return stickers.map((sticker, i) => rect(sticker, x + i * dx, y + i * dy, width, height))
  })
  const arrows = category === 'PLL' ? permutationArrows(pattern) : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 84">
    <defs><marker id="arrow" markerWidth="4" markerHeight="4" refX="3.5" refY="2" orient="auto-start-reverse"><path d="M0 0L4 2L0 4Z" fill="#171814"/></marker></defs>
    <g stroke="#171814" stroke-width="1.5">${rim.join('')}${face.join('')}</g>
    <g stroke="#171814" stroke-width="1.45">${arrows}</g>
  </svg>`
}

function stickerColor(pattern: KPattern, colors: Map<string, string>, orbit: string, position: number, face: number) {
  const { pieces, orientation } = pattern.patternData[orbit]
  const { numOrientations } = pattern.kpuzzle.lookupOrbitDefinition(orbit)
  const sourceFace = (face + numOrientations - orientation[position]) % numOrientations
  return colors.get(`${orbit}-l${pieces[position]}-o${sourceFace}`)
}

