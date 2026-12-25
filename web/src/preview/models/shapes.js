import { BoxGeometry, CylinderGeometry, Group, Mesh, PlaneGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { meshMaterial } from './materials'

export function box(material, [x, y, z], [px, py, pz], radius = 0) {
  const geometry = radius ? new RoundedBoxGeometry(x, y, z, 3, radius) : new BoxGeometry(x, y, z)
  const mesh = new Mesh(geometry, material)
  mesh.position.set(px, py, pz)
  mesh.castShadow = !material.transparent
  mesh.receiveShadow = !material.transparent
  return mesh
}

export function disc(material, radius, depth, segments = 48) {
  const mesh = new Mesh(new CylinderGeometry(radius, radius, depth, segments), material)
  mesh.castShadow = true
  return mesh
}

export function perforated(width, height, [x, y, z]) {
  const sheet = new Mesh(new PlaneGeometry(width, height), meshMaterial(width, height))
  sheet.position.set(x, y, z)
  return sheet
}

export function group(name, ...children) {
  const result = new Group()
  result.name = name
  result.add(...children)
  return result
}
