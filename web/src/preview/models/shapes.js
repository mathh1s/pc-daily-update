import { BoxGeometry, CylinderGeometry, Group, Mesh } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function box(material, [x, y, z], [px, py, pz], radius = 0) {
  const geometry = radius ? new RoundedBoxGeometry(x, y, z, 3, radius) : new BoxGeometry(x, y, z)
  const mesh = new Mesh(geometry, material)
  mesh.position.set(px, py, pz)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

export function disc(material, radius, depth, segments = 40) {
  const mesh = new Mesh(new CylinderGeometry(radius, radius, depth, segments), material)
  mesh.castShadow = true
  return mesh
}

export function group(name, ...children) {
  const result = new Group()
  result.name = name
  result.add(...children)
  return result
}
