import { Mesh, TorusGeometry } from 'three'
import { createFan } from './fan'
import { feet, size } from './layout'
import { materials } from './materials'
import { box, group } from './shapes'

const [width, height, length] = [1.5, 0.86, 1.4]

export function createPsu() {
  const face = -height / 2 - 0.005
  const fan = createFan(0.6, 7)
  fan.rotation.x = Math.PI / 2
  fan.position.y = face

  const psu = group('psu', box(materials.plastic, [width, height, length], [0, 0, 0], 0.03), fan)
  for (const radius of [0.24, 0.36, 0.48, 0.6]) {
    const ring = new Mesh(new TorusGeometry(radius, 0.01, 6, 48), materials.fins)
    ring.rotation.x = Math.PI / 2
    ring.position.y = face - 0.05
    psu.add(ring)
  }
  psu.position.set(-0.15, feet + 0.1 + height / 2, -size.depth / 2 + 0.06 + length / 2)
  return psu
}
