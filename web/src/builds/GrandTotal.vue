<script setup>
import { computed } from 'vue'
import { formatDay, formatPrice } from '../overview/format'
import { latest } from '../parts/price'
import { totalOf } from './totals'

const props = defineProps({
  builds: { type: Array, required: true },
  overview: { type: Object, required: true },
})

const total = computed(() => props.builds.reduce((sum, build) => sum + totalOf(build, props.overview), 0))
const checked = computed(() => props.overview.parts.map((part) => latest(part).date).sort().at(-1))
</script>

<template>
  <div class="total">
    <p>Both together, with shipping</p>
    <p class="figure num">{{ formatPrice(total) }}</p>
    <p>Last price check: {{ formatDay(checked) }}</p>
  </div>
</template>

<style scoped lang="scss">
.total {
  display: grid;
  gap: 8px;
  padding: 20px;
  background: #0b0d0f;
  color: #c3ccd3;
  font-size: 15px;
}

.figure {
  color: #fff;
  font-size: clamp(40px, 5.2vw, 64px);
}
</style>
