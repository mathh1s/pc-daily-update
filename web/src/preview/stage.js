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
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createPc } from './pc'

const turn = MathUtils.degToRad(50)
const home = new Vector3(0, 2.15, 0)
const deepestZoom = 4
const zoomStep = 1.5
const calm = matchMedia('(prefers-reduced-motion: reduce)')

function keepPageScrolling(canvas) {
  canvas.style.touchAction = 'pan-y'
  const frame = canvas.parentElement
  const isFocused = () => frame.contains(document.activeElement)
  const onWheel = (event) => isFocused() || event.ctrlKey || event.metaKey || event.stopImmediatePropagation()
  const onTouch = (event) => event.touches.length > 1 && event.cancelable && event.preventDefault()
  canvas.addEventListener('wheel', onWheel, { capture: true })
  frame.addEventListener('mouseleave', () => isFocused() && document.activeElement.blur())
  canvas.addEventListener('touchstart', onTouch, { passive: false })
  canvas.addEventListener('touchmove', onTouch, { passive: false })
}

function createLights() {
  const sun = new DirectionalLight('#ffffff', 2.6)
  sun.position.set(-5, 9, 8)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.02
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -6 })
  const fill = new DirectionalLight('#eef2f5', 0.9)
  fill.position.set(-8, 3, 5)
  return [sun, fill]
}

function createFloor() {
  const floor = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: 0.25 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  return floor
}

export function createStage(canvas, card, labels) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.shadowMap.enabled = true

  const scene = new Scene()
  const environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = environment
  scene.environmentIntensity = 0.75

  const pc = createPc(card)
  pc.object.rotation.y = turn
  scene.add(...createLights(), createFloor(), pc.object)

  const camera = new PerspectiveCamera(22, 1, 0.1, 120)
  const controls = new OrbitControls(camera, canvas)
  controls.target.copy(home)
  camera.position.set(-1.5, 6, 20)
  controls.enableDamping = !calm.matches
  controls.zoomToCursor = true
  controls.maxPolarAngle = Math.PI * 0.5
  keepPageScrolling(canvas)

  const point = new Vector3()
  let spread = 0
  let goal = 0
  let last = 0
  let frame = 0
  let fitted = camera.position.distanceTo(home)
  let pendingZoom = 0

  function setDistance(distance) {
    camera.position.sub(controls.target).setLength(distance).add(controls.target)
  }

  function arrange() {
    pc.setSpread(spread)
    pc.object.position.x = spread
    const zoom = fitted / controls.getDistance()
    fitted = Math.max(MathUtils.lerp(15.5, 17, spread), MathUtils.lerp(17, 20.5, spread) / camera.aspect)
    controls.minDistance = fitted / deepestZoom
    controls.maxDistance = fitted
    setDistance(fitted / zoom)
  }

  function applyPendingZoom(seconds) {
    const rest = calm.matches ? 0 : MathUtils.damp(pendingZoom, 0, 10, seconds)
    const step = pendingZoom - rest
    pendingZoom = Math.abs(rest) < 0.001 ? 0 : rest
    setDistance(MathUtils.clamp(controls.getDistance() / Math.exp(step), controls.minDistance, controls.maxDistance))
    queue()
  }

  // Zooming out leads back to the middle, so the PC can't get lost
  function limitPan() {
    const reach = 3 * (1 - controls.getDistance() / fitted)
    const wanted = point.copy(controls.target).sub(home).clampLength(0, Math.max(reach, 0)).add(home)
    const correction = wanted.sub(controls.target)
    controls.target.add(correction)
    camera.position.add(correction)
  }

  function placeLabels() {
    for (const [slot, label] of Object.entries(labels)) {
      const { x, y } = pc.labelPoint(slot, point).project(camera)
      const left = ((x + 1) / 2) * canvas.clientWidth
      const top = ((1 - y) / 2) * canvas.clientHeight
      label.style.transform = `translate(${left}px, ${top}px) translate(-50%, -100%)`
    }
  }

  function draw(now) {
    frame = 0
    const seconds = Math.min((now - last) / 1000, 0.05)
    last = now
    if (spread !== goal) {
      spread = calm.matches ? goal : MathUtils.damp(spread, goal, 6, seconds)
      if (Math.abs(spread - goal) < 0.001) spread = goal
      arrange()
      queue()
    }
    if (pendingZoom) applyPendingZoom(seconds)
    controls.update()
    limitPan()
    renderer.render(scene, camera)
    if (spread) placeLabels()
  }

  function queue() {
    frame ||= requestAnimationFrame(draw)
  }

  controls.addEventListener('change', queue)

  return {
    setApart(isApart) {
      goal = isApart ? 1 : 0
      queue()
    },
    zoomIn() {
      pendingZoom += Math.log(zoomStep)
      queue()
    },
    zoomOut() {
      pendingZoom -= Math.log(zoomStep)
      queue()
    },
    resize(width, height) {
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      arrange()
      queue()
    },
    dispose() {
      cancelAnimationFrame(frame)
      controls.dispose()
      environment.dispose()
      renderer.dispose()
    },
  }
}
