import { socket } from './board'
import { createFan } from './fan'
import { materials } from './materials'
import { box, group } from './shapes'

const height = 1.2
const thickness = 0.5

export function createGpu(lengthMm, accent) {
  const length = lengthMm / 100
  const fanCount = lengthMm > 260 ? 3 : 2
  const spacing = length / fanCount

  const fans = Array.from({ length: fanCount }, (_, i) => {
    const fan = createFan(Math.min(spacing, height) * 0.44)
    fan.rotation.x = Math.PI / 2
    fan.position.set(0, -thickness / 2 - 0.01, (i + 0.5) * spacing - length / 2)
    return fan
  })

  const gpu = group(
    'gpu',
    box(materials.plastic, [height, thickness - 0.06, length], [0, 0, 0], 0.06),
    box(materials.heatsink, [height - 0.04, 0.03, length - 0.04], [0, thickness / 2 - 0.02, 0]),
    box(materials.heatsink, [0.02, 0.1, length * 0.86], [-height / 2 - 0.005, -0.1, 0]),
    box(accent, [0.03, 0.05, length * 0.5], [-height / 2 - 0.01, 0.07, length * 0.12]),
    box(materials.metal, [height + 0.1, thickness, 0.03], [0, 0, -length / 2 - 0.02]),
    ...fans,
  )
  gpu.position.set(socket.x - height / 2 - 0.08, socket.top - 1.86, socket.rear + length / 2 + 0.04)
  return gpu
}
