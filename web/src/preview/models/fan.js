import { ExtrudeGeometry, Group, Mesh, Shape, TorusGeometry } from 'three'
import { materials } from './materials'
import { box, disc } from './shapes'

function bladeGeometry(inner, outer) {
  const shape = new Shape()
  shape.moveTo(inner, -0.06)
  shape.quadraticCurveTo((inner + outer) / 2, -0.24, outer, -0.1)
  shape.lineTo(outer * 0.98, 0.16)
  shape.quadraticCurveTo((inner + outer) / 2, 0.02, inner, 0.1)
  return new ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false })
}

// Faces along z
export function createFan(radius, blades = 9) {
  const fan = new Group()
  const hub = disc(materials.plastic, radius * 0.32, 0.1)
  hub.rotation.x = Math.PI / 2
  fan.add(new Mesh(new TorusGeometry(radius, 0.03, 8, 48), materials.plastic), hub)

  const geometry = bladeGeometry(radius * 0.28, radius * 0.95)
  for (let i = 0; i < blades; i++) {
    const blade = new Mesh(geometry, materials.blade)
    blade.rotation.set(0.35, 0, (i / blades) * Math.PI * 2, 'ZXY')
    fan.add(blade)
  }
  return fan
}

export function createFramedFan(side, depth) {
  const fan = createFan(side / 2 - 0.05)
  const half = side / 2
  const corner = side * 0.16
  for (const x of [-1, 1]) {
    fan.add(box(materials.plastic, [0.05, side, depth], [x * (half - 0.025), 0, 0]))
    fan.add(box(materials.plastic, [side, 0.05, depth], [0, x * (half - 0.025), 0]))
    for (const y of [-1, 1]) {
      fan.add(box(materials.plastic, [corner, corner, depth], [x * (half - corner / 2), y * (half - corner / 2), 0]))
    }
  }
  return fan
}
