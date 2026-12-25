import { reactive, watch } from 'vue'

const storageKey = 'pc-selection'

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {}
  } catch {
    return {}
  }
}

export function useSelection({ builds, parts }) {
  const saved = readSaved()
  const keepIfKnown = (slot, id, fallback) =>
    parts.some((part) => part.slot === slot && part.id === id) ? id : fallback

  const selection = reactive(
    builds.map((build) => ({
      ...build,
      gpu: keepIfKnown('gpu', saved[build.id]?.gpu, build.gpu),
      ram: keepIfKnown('ram', saved[build.id]?.ram, build.ram),
    })),
  )

  watch(selection, () => {
    const picks = Object.fromEntries(selection.map(({ id, gpu, ram }) => [id, { gpu, ram }]))
    try {
      localStorage.setItem(storageKey, JSON.stringify(picks))
    } catch {
      // Private mode can refuse storage
    }
  })

  return selection
}
