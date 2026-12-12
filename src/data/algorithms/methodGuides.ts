export type MethodGuide = {
  title: string
  source: string
  notation?: string
  stages: [string, string][]
}

const four = 'https://www.cubeskills.com/uploads/pdf/tutorials/beginners-method-for-solving-the-4x4-cube.pdf'
const five = 'https://cubeskills.com/uploads/pdf/tutorials/beginners-method-for-solving-the-5x5-cube.pdf'
const ftoNotation = 'U, F, R, L, B, D, BL, and BR name the eight faces. A turn is 120° clockwise when looking directly at that face. A prime reverses the turn. Lowercase r turns the two layers nearest R together.'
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
  '333:beginner': {
    title: 'Solve the 3×3 layer by layer',
    source: 'https://www.cubeskills.com/tutorials/the-beginners-method-for-solving-the-rubiks-cube',
    stages: [
      ['White cross', 'Put the white edge stickers around the white center. Match each side sticker to its center before turning the white face down.'],
      ['First two layers', 'Insert the white corners next to their matching cross edges. Then pair each middle-layer edge with its two side colors.'],
      ['Last layer', 'Keep yellow on top. Follow the source guide to orient and place the remaining pieces, or use the Four-Look Last Layer method once the first two layers are solved.'],
    ],
  },
  '333:roux': {
    title: 'Build two blocks with Roux',
    source: 'https://resources.rouxers.com/',
    stages: [
      ['First block', 'Build a 1×2×3 block at the lower left. Include the lower-left edge and match both corner-edge pairs.'],
      ['Second block', 'Build the corresponding block on the right. Keep the left block solved and leave the middle slice free.'],
      ['CMLL', 'Orient and permute the four top corners. Use the source’s CMLL diagrams to recognize both their twists and their side colors.'],
      ['Last six edges', 'Use U and M turns. Orient the six remaining edges, place the left and right top edges, then finish the four middle-slice edges and align the centers.'],
    ],
  },
  '333:zz': {
    title: 'Orient edges first with ZZ',
    source: 'https://cube.rider.biz/zz.php?p=eoline',
    stages: [
      ['EOLine', 'Choose the grip for the rest of the solve. Orient all twelve edges in that grip and place the front and back bottom edges against their matching centers.'],
      ['First two layers', 'Build the two side blocks around the line using R, U, and L. Keep your grip and the edge orientation.'],
      ['Last layer', 'The yellow cross is already oriented. Use corner orientation plus PLL, or learn COLL followed by edge PLL. ZBLL can finish the last layer in one look.'],
    ],
  },
  '222:eg-1': {
    title: 'Solve from a face with one bar',
    source: 'https://www.speedsolving.com/wiki/index.php/EG',
    stages: [
      ['First face', 'Build a white face. Check that exactly one side has a matching pair of bottom stickers.'],
      ['Last layer', 'Turn the cube around the vertical axis to match the bar and identify the top corner pattern. If both faces are already oriented, choose the matching top permutation from Oriented Corners.'],
    ],
  },
  '222:eg-2': {
    title: 'Solve from a face with no bar',
    source: 'https://www.speedsolving.com/wiki/index.php/EG',
    stages: [
      ['First face', 'Build a white face with no matching bottom pair on any side. The bottom corners need a diagonal swap.'],
      ['Last layer', 'Keep the white face on the bottom. Match the top-corner pattern and use the appropriate EG-2 case. If both faces are already oriented, use the Oriented Corners group.'],
    ],
  },
  '333:four-look': {
    title: 'Solve the last layer in four looks',
    source: 'https://www.cubeskills.com/tutorials/4-look-last-layer',
    stages: [
      ['Orient the edges', 'Keep the solved first two layers underneath. Make a yellow cross and ignore the corners for this step.'],
      ['Orient the corners', 'Keep the cross on top. Match the yellow stickers on the four corners to a case to finish the yellow face.'],
      ['Permute the corners', 'Look for a pair of matching side stickers to tell adjacent and diagonal cases apart. Ignore the edges.'],
      ['Permute the edges', 'Align the corners to the centers and match the remaining edge cycle or swaps.'],
    ],
  },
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
  '444:yau': {
    title: 'Build the cross early with Yau',
    source: 'https://www.cubeskills.com/tutorials/intermediate-tips-and-yau-method',
    stages: [
      ['Opposite centers', 'Build the two opposite centers for the cross and last-layer colors. Hold them on the left and right while you work.'],
      ['Three cross edges', 'Pair three cross edges against the matching center. Leave one cross edge out so you can turn the inner slices while building the other centers.'],
      ['Remaining centers and cross', 'Finish the other four centers in the correct color order. Pair and place the final cross edge.'],
      ['Remaining edges', 'Use the free slices to pair the remaining wings. Practice three edges together before working through the remaining groups.'],
      ['3×3 finish', 'Use outer moves once the centers and edges are complete. If a reduced edge is flipped or two reduced edges are exchanged, use the corresponding parity case.'],
    ],
  },
  '555:yau5': {
    title: 'Preserve pairs while reducing with Yau5',
    source: 'https://www.cubeskills.com/uploads/pdf/tutorials/the-yau5-method.pdf',
    stages: [
      ['Centers and cross', 'Build opposite centers and three cross edges. Finish the other centers around the fixed center colors, then add the fourth cross edge.'],
      ['Two first-layer pairs', 'Solve the four edges for the first two corner-edge pairs. Insert those pairs on the same side of the cube.'],
      ['Final four edges', 'Keep the solved pairs out of the working slices. Match each wing pair to its middle edge and restore the slices after pairing.'],
      ['3×3 finish', 'Use the last-two-edge or wing-parity case when its starting state matches. Finish the remaining outer-layer pairs and the last layer.'],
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
  'fto:beginner': {
    title: 'Solve the Face-Turning Octahedron',
    source: 'https://speedcubing.org/pages/how-to-solve-an-fto',
    notation: ftoNotation,
    stages: [
      ['First center', 'Choose a starting face. Match its three edges to the surrounding colors, then insert the three inner center pieces.'],
      ['First two triples', 'A triple pairs a corner with the two adjacent inner centers. Match two triples next to the starting face and leave the third slot open.'],
      ['Middle centers', 'Use that open slot to assemble the other centers. Check each center against the edges and the original color scheme.'],
      ['Last bottom triple', 'Pair the last bottom corner with its two inner centers, then insert the group while preserving the solved centers.'],
      ['Finish', 'Orient and place the remaining corners and edges. Finish by cycling the unsolved inner centers with the practice case.'],
    ],
  },
  'fto:bencisco': {
    title: 'Build centers and triples with Bencisco',
    source: 'https://www.youtube.com/watch?v=6JT2tU00ccs',
    notation: ftoNotation,
    stages: [
      ['First center', 'Build the first center and locate its three matching edges using the intended color scheme.'],
      ['First two triples', 'Build two groups of a corner and two inner triangles. Leave the last bottom slot free.'],
      ['E centers', 'Use the free slot to solve the remaining center and edge groups before filling the bottom slot.'],
      ['Last bottom triple', 'Build the third bottom triple and insert it. Use the sourced insert and sledge drills to practice preserving the edges.'],
      ['Last three triples', 'Match remaining corners to their two triangles and solve the triples. Use the Double Flip drill to practice the case where two corners need reorienting.'],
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
