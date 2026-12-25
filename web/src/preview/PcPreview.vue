<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

const props = defineProps({
  builds: { type: Array, required: true },
  parts: { type: Array, required: true },
})

const frame = useTemplateRef('frame')
const canvas = useTemplateRef('canvas')
const apart = ref(false)
const failed = ref(false)
const gpus = computed(() => props.builds.map((build) => props.parts.find((part) => part.id === build.gpu)))

let stage
let resizing
let watching

onMounted(async () => {
  try {
    const { createStage } = await import('./stage')
    if (!canvas.value) return
    stage = createStage(canvas.value, props.builds.map((build) => build.accent))
  } catch {
    failed.value = true
    return
  }
  watch(gpus, (cards) => stage.setGpus(cards.map((card) => card.lengthMm)), { immediate: true })
  watch(apart, (value) => stage.setApart(value))
  resizing = new ResizeObserver(([entry]) => stage.resize(entry.contentRect.width, entry.contentRect.height))
  resizing.observe(frame.value)
  watching = new IntersectionObserver(([entry]) => stage.run(entry.isIntersecting))
  watching.observe(frame.value)
})

onBeforeUnmount(() => {
  resizing?.disconnect()
  watching?.disconnect()
  stage?.dispose()
})
</script>

<template>
  <figure>
    <div ref="frame" class="frame">
      <p v-if="failed">This browser can't show the 3D preview.</p>
      <canvas v-else ref="canvas" role="img" aria-label="3D preview of both PCs, drag to turn" />
      <button v-if="!failed" type="button" :aria-pressed="apart" @click="apart = !apart">
        {{ apart ? 'Put together' : 'Take apart' }}
      </button>
    </div>
    <figcaption>
      <p v-for="(build, index) in builds" :key="build.id" :style="{ '--accent': `var(--${build.accent})` }">
        <strong>{{ build.name }}</strong>
        <span class="soft">{{ gpus[index].name }}, {{ gpus[index].lengthMm }} mm</span>
      </p>
    </figcaption>
  </figure>
</template>

<style scoped lang="scss">
figure {
  display: flex;
  flex-direction: column;
  margin: 0;
  background: var(--stage);
}

.frame {
  position: relative;
  flex: 1 0 auto;
  min-height: clamp(300px, 36vw, 480px);
  overflow: hidden;

  > p {
    padding: 20px;
  }
}

canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }
}

button {
  position: absolute;
  top: 12px;
  right: 12px;
}

figcaption {
  display: grid;
  grid-template-columns: 1fr 1fr;

  p {
    display: grid;
    padding: 10px 14px;
    border-top: 4px solid var(--accent);
  }
}
</style>
