import { createFan } from './fan'
import { onBoard } from './layout'
import { materials } from './materials'
import { box, disc, group } from './shapes'

const side = 2.44

function createBoard() {
  const chip = (material, size, out, down, forward, radius) => box(material, size, onBoard(out, down, forward), radius)
  return group(
    'board',
    chip(materials.board, [0.02, side, side], -0.01, side / 2, side / 2),
    chip(materials.silver, [0.3, 0.42, 0.36], 0.15, 0.3, 0.18),
    chip(materials.slot, [0.32, 0.4, 0.36], 0.16, 0.73, 0.18),
    chip(materials.silver, [0.3, 0.58, 0.36], 0.15, 1.26, 0.18),
    ...[0, 1, 2, 3].map((i) => chip(materials.silver, [0.3, 0.86, 0.07], 0.15, 0.72, 0.5 + i * 0.09)),
    chip(materials.slot, [0.05, 0.62, 0.62], 0.025, 0.91, 1.3),
    ...[1.87, 1.97, 2.08, 2.18].map((forward) => chip(materials.slot, [0.08, 1.42, 0.06], 0.04, 0.9, forward)),
    chip(materials.slot, [0.11, 0.07, 0.9], 0.055, 1.84, 1.0),
    ...[2.04, 2.25].map((down) => chip(materials.slot, [0.11, 0.07, 0.26], 0.055, down, 0.68)),
    chip(materials.silver, [0.09, 0.4, 0.4], 0.045, 2.0, 1.84, 0.02),
    chip(materials.slot, [0.12, 0.5, 0.1], 0.06, 0.95, 2.38),
  )
}

function createCooler() {
  const base = disc(materials.fins, 0.44, 0.3)
  const shroud = disc(materials.plastic, 0.49, 0.2)
  const fan = createFan(0.46, 7)
  base.rotation.z = shroud.rotation.z = Math.PI / 2
  base.position.x = -0.2
  shroud.position.x = -0.42
  fan.rotation.y = -Math.PI / 2
  fan.position.x = -0.54
  const cooler = group('cpu', base, shroud, fan)
  cooler.position.set(...onBoard(0, 0.91, 1.3))
  return cooler
}

const createRam = () =>
  group(
    'ram',
    ...[1.97, 2.18].flatMap((forward) => [
      box(materials.ram, [0.36, 1.33, 0.07], onBoard(0.26, 0.9, forward), 0.02),
      box(materials.gold, [0.05, 1.28, 0.02], onBoard(0.07, 0.9, forward)),
    ]),
  )

const createSsd = () =>
  group(
    'ssd',
    box(materials.board, [0.02, 0.22, 0.8], onBoard(0.08, 1.6, 1.13)),
    box(materials.fins, [0.015, 0.18, 0.62], onBoard(0.1, 1.6, 1.1)),
    box(materials.gold, [0.022, 0.2, 0.04], onBoard(0.08, 1.6, 1.52)),
  )

export const createMainboard = () => [createBoard(), createCooler(), createRam(), createSsd()]
