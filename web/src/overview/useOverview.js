import { ref, shallowRef } from 'vue'

export function useOverview() {
  const overview = shallowRef(null)
  const failed = ref(false)

  async function load() {
    failed.value = false
    try {
      const response = await fetch('/api/overview')
      if (!response.ok) throw new Error(response.statusText)
      overview.value = await response.json()
    } catch {
      failed.value = true
    }
  }

  load()
  return { overview, failed, load }
}
