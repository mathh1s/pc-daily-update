import { MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial } from 'three'

const standard = (color, roughness, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness })

export const materials = {
  shell: standard('#1b1f23', 0.55, 0.4),
  inside: standard('#30363c', 0.75, 0.1),
  plastic: standard('#14171a', 0.5),
  blade: standard('#454d54', 0.45),
  board: standard('#24323a', 0.75),
  slot: standard('#0a0c0e', 0.6),
  metal: standard('#aeb7be', 0.3, 0.9),
  heatsink: standard('#79838b', 0.4, 0.7),
  ram: standard('#626c74', 0.35, 0.7),
  gold: standard('#c69a45', 0.35, 0.8),
  glass: new MeshPhysicalMaterial({
    color: '#9fb0bb',
    roughness: 0.05,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  }),
}

const accents = { blue: '#1f7dff', orange: '#ff6a00' }

export const accentMaterial = (name) => new MeshBasicMaterial({ color: accents[name], toneMapped: false })
