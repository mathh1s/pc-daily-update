import { Box3, Group, MathUtils } from 'three'
import { createMainboard } from './models/board'
import { createCase } from './models/case'
import { createGpu } from './models/gpu'
import { createPsu } from './models/psu'

const faceGlass = -Math.PI / 2

const apart = {
  glass: { move: [-2, 0, 0], hide: true },
  gpu: { move: [-3.7, 0, 0.1], turn: faceGlass },
  psu: { move: [-3.6, -0.02, 0.1], turn: faceGlass },
  cpu: { move: [-3.7, 0.25, 0] },
  ram: { move: [-2.6, 0.3, 0.1] },
  ssd: { move: [-1.5, 0.05, 0.75] },
}

const labelHeight = { board: 0.72, case: 0.12 }

export function createPc(card) {
  const pc = new Group()
  pc.add(...createCase(), ...createMainboard(), createGpu(card), createPsu())
  const parts = pc.children.map((object) => ({ object, home: object.position.clone(), ...apart[object.name] }))
  const bounds = new Box3()

  return {
    object: pc,
    setSpread(spread) {
      for (const { object, home, move = [0, 0, 0], turn = 0, hide } of parts) {
        object.position.set(...home.toArray().map((value, axis) => value + move[axis] * spread))
        object.rotation.z = turn * spread
        object.visible = !hide || spread < 0.5
      }
    },
    labelPoint(name, target) {
      bounds.setFromObject(pc.getObjectByName(name)).getCenter(target)
      target.y = MathUtils.lerp(bounds.min.y, bounds.max.y, labelHeight[name] ?? 1)
      return target
    },
  }
}
