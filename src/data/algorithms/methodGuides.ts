export type MethodGuide = {
  title: string
  source: string
  stages: [string, string][]
}

const four = 'https://www.cubeskills.com/uploads/pdf/tutorials/beginners-method-for-solving-the-4x4-cube.pdf'
const five = 'https://cubeskills.com/uploads/pdf/tutorials/beginners-method-for-solving-the-5x5-cube.pdf'
const sarah = 'https://sarah.cubing.net/skewb/my-method.html'

function bigCube(wings: string, centers: string, parity: string, source: string): MethodGuide {
  return {
    title: 'Reduce to a 3×3',
    source,
    stages: [
      ['Centers', `Build one color center at a time with ${centers}. Check the color order against a corner before completing the last centers.`],
      ['Edge groups', `Match both colors and build each edge into a group of ${wings} pieces. Store completed groups in an outer layer before restoring the working slice.`],
      ['Outer layers', 'Treat each complete center and edge group as one piece. Use outer-layer moves and your usual 3×3 method.'],
      ['Parity', parity],
    ],
  }
}

export const methodGuides: Record<string, MethodGuide> = {
  '222:ortega': {
    title: 'Solve a face, then both layers',
    source: 'https://cuborithm.com/methods/ortega',
    stages: [
      ['First face', 'Place the four corners of one color on the same face. The side colors can be out of order.'],
      ['OLL', 'Put the completed face down. Orient the four top stickers so they show the opposite color.'],
      ['PBL', 'Count side bars on the top and bottom layers to recognize the swaps. Align the final layer afterward.'],
    ],
  },
  '222:cll': {
    title: 'Solve the last layer in one look',
    source: 'https://www.speedcubedb.com/a/2x2/CLL',
    stages: [
      ['First layer', 'Build a complete layer with matching side colors and keep it on the bottom.'],
      ['Recognize the top', 'Use the U stickers to identify the shape. Check the side stickers to choose its permutation variant.'],
      ['Finish', 'Apply the matching CLL algorithm and align the U layer.'],
    ],
  },
  '444:reduction': bigCube('two', '2×2 blocks', 'A flipped edge group calls for OLL parity. Two exchanged edge groups call for PLL parity.', four),
  '555:reduction': bigCube('three', '3×3 blocks', 'If the last edge will not pair, check its wings against the middle edge and use the edge-parity case.', five),
  '666:reduction': bigCube('four', '4×4 blocks', 'Keep the inner and outer wing pairs distinct. Check the 6×6 source for the slice widths needed for a parity fix.', 'https://speedcubing.org/pages/6x6x6-1'),
  '777:reduction': bigCube('five', '5×5 blocks', 'The fixed centers determine color order. Use the middle edge as the reference when pairing the inner and outer wings.', 'https://thejokerhouse.com/en/rubiks-cube/6x6-and-7x7-cube'),
  'pyram:beginner': {
    title: 'Build a layer and solve three edges',
    source: 'https://www.speedcubedb.com/a/Pyraminx',
    stages: [
      ['Tips and centers', 'Turn each tip to match the pieces around it. Bring the three center stickers of your starting color onto one face.'],
      ['First layer', 'Insert the three matching edges and keep the completed face down.'],
      ['Last three edges', 'Compare the remaining edge stickers with the diagram, then apply the matching finish.'],
    ],
  },
  'pyram:l4e': {
    title: 'Build a V and finish four edges',
    source: 'https://www.speedcubedb.com/a/Pyraminx/L4E',
    stages: [
      ['Build a V', 'Match the three centers of one face and insert two edges that meet at a vertex.'],
      ['Last four edges', 'Use the remaining bars and flipped stickers to find a matching case, then apply its finish without disturbing the V.'],
    ],
  },
  'skewb:beginner': {
    title: 'Build one side and finish the centers',
    source: sarah,
    stages: [
      ['First side', 'Place four matching corners around a center. Check the colors on the adjacent faces.'],
      ['Upper corners', 'Turn the puzzle so the solved side is down. Use a sledge or hedge sequence to orient the opposite corners.'],
      ['Centers', 'Place the opposite center, then use a center cycle to finish the side centers.'],
    ],
  },
  'skewb:sarah': {
    title: 'Learn Sarah’s intermediate progression',
    source: sarah,
    stages: [
      ['First side', 'Solve a side with matching corner stickers and keep it down.'],
      ['Opposite side', 'Recognize the corner orientation together with the position of the opposite center. Use the source guide to pick the sledge or hedge sequence.'],
      ['Center permutation', 'Keep the solved sides intact and cycle the unsolved centers.'],
    ],
  },
  'minx:last-layer': {
    title: 'Finish the Megaminx in four looks',
    source: 'https://www.cubeskills.com/uploads/pdf/tutorials/intermediate-megaminx-techniques.pdf',
    stages: [
      ['Edge orientation', 'Orient all five top edges to complete the star.'],
      ['Corner orientation', 'Turn all five top corners so their last-layer stickers face up.'],
      ['Edge permutation', 'Match the star to the surrounding centers.'],
      ['Corner permutation', 'Cycle the remaining corners into their slots and align the top layer.'],
    ],
  },
  'sq1:beginner': {
    title: 'Restore the cube shape, then solve the layers',
    source: 'https://www.jaapsch.net/puzzles/square1.htm',
    stages: [
      ['Cube shape', 'Rearrange the pieces until corner and edge widths alternate on both layers. Check the clearance before each slash.'],
      ['Orientation', 'Put each layer color on its own side. Orient the corners before the edges.'],
      ['Permutation', 'Move the oriented corners and edges to match the side colors.'],
      ['Parity', 'Use a parity fix if the remaining permutation is odd, then finish the edge permutation.'],
    ],
  },
  'clock:beginner': {
    title: 'Bring the hands to twelve',
    source: 'https://www.jaapsch.net/puzzles/clock.htm#sol',
    stages: [
      ['Match the first cross', 'Raise the upper pins and lower the others. Turn a wheel next to a raised pin to match the center hand to the lower middle hand. Rotate the puzzle a quarter-turn and repeat on each side.'],
      ['Set the first cross', 'Raise all four pins and turn a wheel until the center and the four middle hands point to twelve.'],
      ['Match the reverse cross', 'Flip the puzzle and match the four middle hands to the center on the second side. Leave the hands aligned with each other for now.'],
      ['Finish the corners', 'Lower just the lower-left pin. Turn a wheel next to a raised pin to match the center to the lower-left corner. Rotate and repeat for all four corners. Raise all pins and set the aligned hands to twelve.'],
    ],
  },
}
