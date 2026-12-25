import { Group, Mesh, Shape, ExtrudeGeometry, TorusGeometry } from 'three'
import { materials } from './materials'
import { disc } from './shapes'

function bladeGeometry(inner, outer) {
  const shape = new Shape()
  shape.moveTo(inner, -0.06)
  shape.quadraticCurveTo((inner + outer) / 2, -0.24, outer, -0.1)
  shape.lineTo(outer * 0.98, 0.16)
  shape.quadraticCurveTo((inner + outer) / 2, 0.02, inner, 0.1)
  return new ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false })
}

// Faces along z
export function createFan(radius, blades = 9) {
  const fan = new Group()

  const rim = new Mesh(new TorusGeometry(radius, 0.035, 8, 48), materials.plastic)
  const rotor = new Group()
  const hub = disc(materials.plastic, radius * 0.3, 0.12)
  hub.rotation.x = Math.PI / 2
  rotor.add(hub)

  const geometry = bladeGeometry(radius * 0.28, radius * 0.94)
  for (let i = 0; i < blades; i++) {
    const blade = new Mesh(geometry, materials.blade)
    blade.rotation.set(0.35, 0, (i / blades) * Math.PI * 2, 'ZXY')
    rotor.add(blade)
  }

  rotor.name = 'rotor'
  fan.add(rim, rotor)
  return fan
}
