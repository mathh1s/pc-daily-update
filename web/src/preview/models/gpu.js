import { createFan } from './fan'
import { onBoard } from './layout'
import { materials } from './materials'
import { box, group } from './shapes'

export function createGpu({ lengthMm, heightMm, thicknessMm, fans, lit, silverTrim }) {
  const [length, height, thickness] = [lengthMm, heightMm, thicknessMm].map((mm) => mm / 100)
  const spacing = (length - 0.1) / fans
  const shroud = thickness * 0.62
  const face = -thickness / 2
  const edge = -height / 2
  const positions = Array.from({ length: fans }, (_, i) => (i + 0.5) * spacing - (length - 0.1) / 2)

  const card = group(
    'gpu',
    box(materials.plastic, [height, shroud, length], [0, face + shroud / 2, 0], 0.05),
    box(materials.fins, [height - 0.1, thickness * 0.3, length - 0.12], [0, thickness / 2 - 0.12, 0]),
    box(materials.steel, [height, 0.025, length - 0.04], [0, thickness / 2 - 0.0125, 0]),
    box(materials.gold, [0.08, 0.02, 0.86], [height / 2 + 0.03, thickness / 2 - 0.05, -length / 2 + 0.75]),
    box(materials.silver, [height + 0.08, thickness * 0.85, 0.02], [0, 0, -length / 2 - 0.01]),
  )

  for (const z of positions) {
    const fan = createFan(Math.min(spacing, height) * 0.47)
    fan.rotation.x = Math.PI / 2
    fan.position.set(0, face - 0.02, z)
    card.add(fan)
  }
  if (silverTrim) {
    const between = [...positions.slice(1).map((z) => z - spacing / 2), length / 2 - 0.09, -length / 2 + 0.09]
    for (const z of between) card.add(box(materials.silver, [height * 0.5, 0.02, 0.13], [0, face - 0.005, z]))
  }
  if (lit) card.add(box(materials.light, [0.02, 0.05, length * 0.38], [edge - 0.005, face + 0.05, -length * 0.27]))

  const [x, y, z] = onBoard(0.09 + height / 2, 1.8, 0.02 + length / 2)
  card.position.set(x, y - thickness / 2, z)
  return card
}
