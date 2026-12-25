import { Group } from 'three'
import { createBoard } from './models/board'
import { createCase } from './models/case'
import { createGpu } from './models/gpu'
import { accentMaterial } from './models/materials'

const apart = {
  glass: [-3, 0, 0],
  gpu: [-1.7, 0, 0],
  cooler: [-1.1, 0, 0],
  ram: [-0.8, 0, 0],
  ssd: [-0.5, 0, 0],
  front: [0, 0, 0.8],
}

export function createPc(accentName) {
  const accent = accentMaterial(accentName)
  const pc = new Group()
  pc.add(...createCase(accent), ...createBoard())

  const homes = new Map(pc.children.map((part) => [part, part.position.clone()]))
  let spread = 0

  function place(part) {
    const [x, y, z] = apart[part.name] ?? [0, 0, 0]
    part.position.copy(homes.get(part))
    part.position.x += x * spread
    part.position.y += y * spread
    part.position.z += z * spread
  }

  return {
    object: pc,
    rotors: () => {
      const found = []
      pc.traverse((node) => node.name === 'rotor' && found.push(node))
      return found
    },
    setSpread(value) {
      spread = value
      pc.children.forEach(place)
    },
    setGpu(lengthMm) {
      const old = pc.getObjectByName('gpu')
      if (old) {
        pc.remove(old)
        homes.delete(old)
        old.traverse((node) => node.geometry?.dispose())
      }
      const gpu = createGpu(lengthMm, accent)
      homes.set(gpu, gpu.position.clone())
      pc.add(gpu)
      place(gpu)
    },
  }
}
