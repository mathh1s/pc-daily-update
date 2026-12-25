import { size } from './case'
import { createFan } from './fan'
import { materials } from './materials'
import { box, disc, group } from './shapes'

const side = 2.44
const surface = size.width / 2 - 0.28

export const socket = {
  x: surface - 0.03,
  rear: -size.depth / 2 + 0.08,
  top: size.height - 0.2,
}

const at = (down, forward) => [socket.top - down, socket.rear + forward]

function createCooler() {
  const [y, z] = at(0.8, 0.95)
  const fins = disc(materials.heatsink, 0.47, 0.32)
  const fan = createFan(0.47, 7)
  fins.rotation.z = Math.PI / 2
  fins.position.x = -0.2
  fan.rotation.y = -Math.PI / 2
  fan.position.x = -0.42
  const cooler = group('cooler', fins, fan)
  cooler.position.set(socket.x, y, z)
  return cooler
}

function createRam() {
  const [y] = at(0.82, 0)
  const sticks = [1.72, 1.92].map((forward) =>
    box(materials.ram, [0.36, 1.33, 0.07], [socket.x - 0.2, y, socket.rear + forward]),
  )
  return group('ram', ...sticks)
}

export function createBoard() {
  const [middle, center] = at(side / 2, side / 2)
  const [ioY, ioZ] = at(0.7, 0.12)
  const [slotY, slotZ] = at(1.62, 0.95)
  const [chipY, chipZ] = at(2.05, 1.95)
  const [ssdY, ssdZ] = at(1.44, 1)

  const board = group(
    'board',
    box(materials.board, [0.03, side, side], [surface, middle, center]),
    box(materials.metal, [0.3, 1.1, 0.16], [socket.x - 0.15, ioY, ioZ]),
    box(materials.heatsink, [0.16, 0.9, 0.18], [socket.x - 0.08, ioY, ioZ + 0.24], 0.03),
    box(materials.slot, [0.1, 0.08, 0.9], [socket.x - 0.05, slotY, slotZ]),
    box(materials.heatsink, [0.08, 0.46, 0.46], [socket.x - 0.04, chipY, chipZ], 0.03),
  )
  const ssd = group(
    'ssd',
    box(materials.board, [0.03, 0.22, 0.8], [socket.x - 0.04, ssdY, ssdZ]),
    box(materials.slot, [0.02, 0.16, 0.5], [socket.x - 0.06, ssdY, ssdZ]),
    box(materials.gold, [0.032, 0.2, 0.04], [socket.x - 0.04, ssdY, ssdZ - 0.4]),
  )
  return [board, createCooler(), createRam(), ssd]
}
