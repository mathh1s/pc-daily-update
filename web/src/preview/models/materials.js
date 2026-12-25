import {
  CanvasTexture,
  DoubleSide,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
} from 'three'

const standard = (color, roughness, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness })

export const materials = {
  steel: standard('#202326', 0.6, 0.35),
  inside: standard('#2d3135', 0.75, 0.15),
  plastic: standard('#17191b', 0.5),
  blade: standard('#3a4046', 0.4),
  board: standard('#1c2226', 0.7),
  slot: standard('#08090a', 0.55),
  silver: standard('#c3c9ce', 0.35, 0.75),
  fins: standard('#9aa3aa', 0.4, 0.7),
  ram: standard('#71777c', 0.35, 0.65),
  gold: standard('#c69a45', 0.35, 0.8),
  light: new MeshBasicMaterial({ color: '#25c7e8', toneMapped: false }),
  glass: new MeshPhysicalMaterial({
    color: '#6f7d87',
    roughness: 0.05,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  }),
}

function holes(columns, rows) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 32
  const pen = tile.getContext('2d')
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, 32, 32)
  pen.fillStyle = '#000'
  for (const [x, y] of [[16, 16], [0, 0], [32, 0], [0, 32], [32, 32]]) {
    pen.beginPath()
    pen.arc(x, y, 8.5, 0, Math.PI * 2)
    pen.fill()
  }
  const texture = new CanvasTexture(tile)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(columns, rows)
  texture.anisotropy = 8
  return texture
}

export const meshMaterial = (width, height) =>
  new MeshStandardMaterial({
    color: '#2a2e32',
    roughness: 0.6,
    metalness: 0.35,
    alphaMap: holes(width * 9, height * 9),
    transparent: true,
    side: DoubleSide,
  })
