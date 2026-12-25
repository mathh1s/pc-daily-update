<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { formatDay, formatPrice } from '../overview/format'

const props = defineProps({
  timeline: { type: Array, required: true },
  builds: { type: Array, required: true },
})

const height = 260
const margin = { top: 28, right: 12, bottom: 30, left: 12 }
const width = ref(640)
const frame = useTemplateRef('frame')
const observer = new ResizeObserver(([entry]) => (width.value = entry.contentRect.width))

onMounted(() => observer.observe(frame.value))
onBeforeUnmount(() => observer.disconnect())

const time = (date) => Date.parse(date)

const lines = computed(() => {
  const start = time(props.timeline[0].date)
  const span = time(props.timeline.at(-1).date) - start
  const values = props.timeline.flatMap((day) => day.totals)
  const low = Math.min(...values) - 40
  const high = Math.max(...values) + 40
  const x = (date) => margin.left + ((time(date) - start) / span) * (width.value - margin.left - margin.right)
  const y = (value) => margin.top + ((high - value) / (high - low)) * (height - margin.top - margin.bottom)

  return props.builds.map((build, index) => {
    const points = props.timeline.map((day) => ({ x: x(day.date), y: y(day.totals[index]) }))
    return {
      build,
      last: points.at(-1),
      total: props.timeline.at(-1).totals[index],
      path: points.map((point, i) => (i ? `H${point.x}V${point.y}` : `M${point.x},${point.y}`)).join(''),
    }
  })
})

const summary = computed(() =>
  props.builds
    .map((build, index) => {
      const [first, last] = [props.timeline[0], props.timeline.at(-1)].map((day) => formatPrice(day.totals[index]))
      return `${build.name}: from ${first} to ${last}`
    })
    .join('. '),
)
</script>

<template>
  <div ref="frame" class="frame">
    <svg :viewBox="`0 0 ${width} ${height}`" :height="height" role="img" :aria-label="summary">
      <line :x1="margin.left" :x2="width - margin.right" :y1="height - margin.bottom" :y2="height - margin.bottom" />
      <g v-for="line in lines" :key="line.build.id" :style="{ '--accent': `var(--${line.build.accent})` }">
        <path :d="line.path" />
        <circle :cx="line.last.x" :cy="line.last.y" r="5" />
        <text :x="width - margin.right" :y="line.last.y - 12" text-anchor="end">
          {{ line.build.name }}, {{ formatPrice(line.total) }}
        </text>
      </g>
      <text class="axis" :x="margin.left" :y="height - 8">{{ formatDay(timeline[0].date) }}</text>
      <text class="axis" :x="width - margin.right" :y="height - 8" text-anchor="end">
        {{ formatDay(timeline.at(-1).date) }}
      </text>
    </svg>
  </div>
</template>

<style scoped lang="scss">
.frame {
  padding: 12px;
  background: var(--panel);
}

svg {
  display: block;
  width: 100%;
}

line {
  stroke: var(--line);
}

path {
  fill: none;
  stroke: var(--accent);
  stroke-width: 3;
}

circle {
  fill: var(--accent);
}

text {
  fill: var(--accent);
  font-size: 14px;
  font-weight: 600;
}

.axis {
  fill: var(--soft);
  font-weight: 400;
}
</style>
