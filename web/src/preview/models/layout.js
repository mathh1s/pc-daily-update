// One unit is 100 mm
export const size = { width: 2.16, height: 4.47, depth: 4.13 }
export const feet = 0.17
export const frontDepth = 0.38
export const shroudTop = 1.21

const boardX = 0.6
const boardTop = 4.09
const boardRear = -size.depth / 2 + 0.14

// Distances as printed on the board: from its surface, its top edge and its rear edge
export const onBoard = (out, down, forward) => [boardX - out, boardTop - down, boardRear + forward]
