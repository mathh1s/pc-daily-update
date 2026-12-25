import { createFan } from './fan'
import { materials } from './materials'
import { box, group } from './shapes'

export const size = { width: 2.1, height: 4.45, depth: 4.3 }

const sheet = 0.04
const shroudHeight = 0.95
const { width, height, depth } = size

function caseFan(z) {
  const fan = createFan(0.56)
  fan.position.set(0, height - 0.85, z)
  return fan
}

export function createCase(accent) {
  const middle = height / 2
  const shell = group(
    'shell',
    box(materials.shell, [sheet, height, depth], [width / 2 - sheet / 2, middle, 0]),
    box(materials.shell, [width, sheet, depth], [0, sheet / 2, 0]),
    box(materials.shell, [width, sheet, depth], [0, height - sheet / 2, 0]),
    box(materials.shell, [width, height, sheet], [0, middle, -depth / 2]),
    box(materials.inside, [width - 0.1, shroudHeight, depth - 0.1], [0, shroudHeight / 2 + sheet, 0]),
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((z) => box(materials.plastic, [0.3, 0.14, 0.5], [x * 0.75, -0.07, z * 1.6], 0.04)),
    ),
  )

  const front = group(
    'front',
    box(materials.shell, [width, height, 0.12], [0, middle, depth / 2 + 0.06], 0.04),
    ...Array.from({ length: 13 }, (_, i) =>
      box(materials.slot, [width - 0.7, 0.07, 0.02], [0, 0.75 + i * 0.25, depth / 2 + 0.125]),
    ),
    box(accent, [0.05, height - 1, 0.03], [-width / 2 + 0.17, middle, depth / 2 + 0.125]),
  )

  const glass = group(
    'glass',
    box(materials.glass, [0.03, height - 0.08, depth - 0.08], [-width / 2, middle, 0]),
    ...[-1, 1].flatMap((side) => [
      box(materials.shell, [0.035, 0.09, depth], [-width / 2, middle + side * (height / 2 - 0.045), 0]),
      box(materials.shell, [0.035, height, 0.09], [-width / 2, middle, side * (depth / 2 - 0.045)]),
    ]),
  )
  glass.children[0].castShadow = false

  return [shell, front, glass, group('fans', caseFan(depth / 2 - 0.2), caseFan(-depth / 2 + 0.2))]
}
