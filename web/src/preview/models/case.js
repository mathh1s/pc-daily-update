import { createFramedFan } from './fan'
import { feet, frontDepth, shroudTop, size } from './layout'
import { materials } from './materials'
import { box, disc, group, perforated } from './shapes'

const { width, height, depth } = size
const sheet = 0.03
const half = { width: width / 2, depth: depth / 2 }
const body = height - feet
const middle = feet + body / 2
const seam = half.depth - frontDepth
const bodyDepth = depth - frontDepth
const bodyCenter = -frontDepth / 2

// Beside the ports of the mainboard, close to the glass
const rearFan = { x: -0.43, y: 3.4 }

function caseFan(x, y, z) {
  const fan = createFramedFan(1.2, 0.25)
  fan.position.set(x, y, z)
  return fan
}

function createShell() {
  const topMesh = perforated(width - 0.5, bodyDepth - 0.6, [0, height - 0.005, bodyCenter])
  topMesh.rotation.x = -Math.PI / 2

  const feetBlocks = [-1, 1].flatMap((x) =>
    [-1, 1].map((z) => {
      const foot = disc(materials.plastic, 0.15, feet)
      foot.position.set(x * 0.8, feet / 2, bodyCenter + z * 1.45)
      return foot
    }),
  )
  const slotCovers = Array.from({ length: 7 }, (_, i) =>
    box(materials.steel, [1.1, 0.18, 0.02], [0.05, 1.45 + i * 0.2, -half.depth + 0.05]),
  )

  return group(
    'case',
    box(materials.steel, [sheet, body, bodyDepth], [half.width - sheet / 2, middle, bodyCenter]),
    box(materials.inside, [sheet, body - 0.1, bodyDepth - 0.1], [0.72, middle, bodyCenter]),
    box(materials.steel, [width, sheet, bodyDepth], [0, feet + sheet / 2, bodyCenter]),
    ...[-1, 1].map((x) => box(materials.steel, [0.25, 0.05, bodyDepth], [x * (half.width - 0.125), height - 0.025, bodyCenter])),
    ...[-1, 1].map((z) =>
      box(materials.steel, [width, 0.05, 0.3], [0, height - 0.025, bodyCenter + z * (bodyDepth / 2 - 0.15)]),
    ),
    topMesh,
    perforated(1.2, 1.2, [rearFan.x, rearFan.y, -half.depth + 0.02]),
    box(materials.steel, [0.52, 1.6, sheet], [-half.width + 0.3, 2, -half.depth + 0.015]),
    box(materials.steel, [0.45, 1.5, sheet], [half.width - 0.24, 3.45, -half.depth + 0.015]),
    box(materials.steel, [width - 0.06, 0.3, sheet], [0, height - 0.17, -half.depth + 0.015]),
    box(materials.steel, [0.45, 1.6, sheet], [half.width - 0.24, 2, -half.depth + 0.015]),
    ...slotCovers,
    box(materials.inside, [1.75, sheet, bodyDepth - 0.1], [-0.18, shroudTop, bodyCenter]),
    box(materials.inside, [sheet, shroudTop - feet, bodyDepth - 0.1], [-half.width + 0.07, (shroudTop + feet) / 2, bodyCenter]),
    ...feetBlocks,
  )
}

function createFront() {
  const rail = 0.16
  const front = group(
    'front',
    ...[-1, 1].flatMap((x) => [
      box(materials.steel, [rail, body, 0.08], [x * (half.width - rail / 2), middle, half.depth - 0.04], 0.03),
      box(materials.steel, [0.04, body, 0.1], [x * (half.width - 0.02), middle, seam + 0.05]),
    ]),
    ...[-1, 1].map((y) =>
      box(materials.steel, [width, 0.1, frontDepth], [0, middle + y * (body / 2 - 0.05), half.depth - frontDepth / 2], 0.03),
    ),
    perforated(width - rail * 2, body - 0.2, [0, middle, half.depth - 0.02]),
  )
  for (const x of [-1, 1]) {
    const intake = perforated(frontDepth - 0.1, body - 0.2, [x * (half.width - 0.015), middle, half.depth - frontDepth / 2])
    intake.rotation.y = Math.PI / 2
    front.add(intake)
  }
  return front
}

function createGlass() {
  const x = -half.width
  const border = 0.24
  const tall = body - 0.12
  const pane = box(materials.glass, [0.03, tall, bodyDepth], [x, middle, bodyCenter])
  const frame = [-1, 1].flatMap((side) => [
    box(materials.slot, [0.034, border * 0.7, bodyDepth], [x, middle + side * (tall / 2 - border * 0.35), bodyCenter]),
    box(materials.slot, [0.034, tall, border], [x, middle, bodyCenter + side * (bodyDepth / 2 - border / 2)]),
  ])
  const screws = [-1, 1].flatMap((y) =>
    [-1, 1].map((z) => {
      const screw = disc(materials.fins, 0.065, 0.08, 24)
      screw.rotation.z = Math.PI / 2
      screw.position.set(x - 0.04, middle + y * (tall / 2 - 0.16), bodyCenter + z * (bodyDepth / 2 - 0.13))
      return screw
    }),
  )
  return group('glass', pane, ...frame, ...screws)
}

export const createCase = () => [
  createShell(),
  createFront(),
  createGlass(),
  group('fans', caseFan(0, 2.25, seam - 0.13), caseFan(rearFan.x, rearFan.y, -half.depth + 0.17)),
]
