import {
  ACESFilmicToneMapping,
  DirectionalLight,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createPc } from './pc'

const spacing = 5.6
const apartScale = 0.6
const apartShift = 0.9
const turn = MathUtils.degToRad(52)
const calm = matchMedia('(prefers-reduced-motion: reduce)')

export function createStage(canvas, accents) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.25
  renderer.shadowMap.enabled = true

  const scene = new Scene()
  const environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = environment

  const sun = new DirectionalLight('#ffffff', 2.4)
  sun.position.set(-5, 9, 8)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0005
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 9, bottom: -7 })

  const floor = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: 0.28 }))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.14
  floor.receiveShadow = true
  const fill = new DirectionalLight('#dfeaf5', 1.6)
  fill.position.set(-8, 3, 5)
  scene.add(sun, fill, floor)

  const pcs = accents.map((accent) => {
    const pc = createPc(accent)
    pc.object.rotation.y = turn
    scene.add(pc.object)
    return pc
  })

  const camera = new PerspectiveCamera(22, 1, 0.1, 120)
  const controls = new OrbitControls(camera, canvas)
  controls.target.set(0, 2.1, 0)
  camera.position.set(-2, 7, 20)
  controls.enableDamping = true
  controls.enablePan = false
  controls.enableZoom = false
  controls.maxPolarAngle = Math.PI * 0.52
  // Lets phones scroll the page over the canvas
  canvas.style.touchAction = 'pan-y'

  let rotors = []
  let spread = 0
  let spreadGoal = 0
  let last = 0

  function arrange() {
    const scale = 1 + spread * apartScale
    pcs.forEach((pc, index) => {
      pc.setSpread(spread)
      pc.object.position.x = (index - (pcs.length - 1) / 2) * spacing * scale + spread * apartShift
    })
    const distance = Math.max(17.5, 29 / camera.aspect) * scale
    camera.position.sub(controls.target).setLength(distance).add(controls.target)
  }

  function draw(now) {
    const seconds = Math.min((now - last) / 1000, 0.1)
    last = now
    if (spread !== spreadGoal) {
      spread = calm.matches ? spreadGoal : MathUtils.damp(spread, spreadGoal, 5, seconds)
      if (Math.abs(spread - spreadGoal) < 0.001) spread = spreadGoal
      arrange()
    }
    if (!calm.matches) rotors.forEach((rotor) => (rotor.rotation.z -= seconds * 5))
    controls.update()
    renderer.render(scene, camera)
  }

  return {
    setGpus(lengths) {
      pcs.forEach((pc, index) => pc.setGpu(lengths[index]))
      rotors = pcs.flatMap((pc) => pc.rotors())
    },
    setApart(isApart) {
      spreadGoal = isApart ? 1 : 0
    },
    resize(width, height) {
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      arrange()
      camera.updateProjectionMatrix()
    },
    run(isVisible) {
      renderer.setAnimationLoop(isVisible ? draw : null)
    },
    dispose() {
      renderer.setAnimationLoop(null)
      controls.dispose()
      environment.dispose()
      renderer.dispose()
    },
  }
}
