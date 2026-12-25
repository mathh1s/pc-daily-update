<script setup>
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  parts: { type: Array, required: true },
})

const frame = useTemplateRef('frame')
const canvas = useTemplateRef('canvas')
const labels = useTemplateRef('labels')
const apart = ref(false)
const failed = ref(false)

let stage
let resizing

onMounted(async () => {
  try {
    const { createStage } = await import('./stage')
    if (!canvas.value) return
    const { card } = props.parts.find((part) => part.card)
    const labelBySlot = Object.fromEntries(props.parts.map((part, index) => [part.slot, labels.value[index]]))
    stage = createStage(canvas.value, card, labelBySlot)
  } catch {
    failed.value = true
    return
  }
  watch(apart, (value) => stage.setApart(value))
  resizing = new ResizeObserver(([entry]) => stage.resize(entry.contentRect.width, entry.contentRect.height))
  resizing.observe(frame.value)
})

onBeforeUnmount(() => {
  resizing?.disconnect()
  stage?.dispose()
})
</script>

<template>
  <div class="preview">
    <p v-if="failed">This browser can't show the 3D preview.</p>
    <template v-else>
      <div ref="frame" class="frame">
        <canvas
          ref="canvas"
          tabindex="-1"
          role="img"
          title="Click, then scroll to zoom"
          :aria-label="`3D preview of ${name}, drag to turn, pinch to zoom`"
        />
        <span v-for="part in parts" :key="part.id" ref="labels" class="label" :class="{ shown: apart }">
          {{ part.role }}
        </span>
        <div class="zoom">
          <button type="button" aria-label="Zoom in" @click="stage?.zoomIn()">+</button>
          <button type="button" aria-label="Zoom out" @click="stage?.zoomOut()">−</button>
        </div>
      </div>
      <button type="button" @click="apart = !apart">{{ apart ? 'Put it back together' : 'Look inside' }}</button>
    </template>
  </div>
</template>

<style scoped lang="scss">
.preview {
  display: grid;
}

.frame {
  position: relative;
  height: clamp(300px, 34vw, 440px);
  overflow: hidden;
  background: var(--stage);

  &:focus-within {
    outline: 3px solid var(--accent);
  }
}

canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  outline: 0;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }
}

.label {
  position: absolute;
  top: 0;
  left: 0;
  padding: 1px 7px;
  background: var(--panel);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;

  &.shown {
    opacity: 1;
    transition-delay: 0.4s;
  }
}

.zoom {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: grid;

  button {
    width: 44px;
    padding: 0;
    font-size: 22px;

    + button {
      border-top: 0;
    }
  }
}
</style>
