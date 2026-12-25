<script setup>
import { computed } from 'vue'
import { formatPrice } from '../overview/format'
import { totalOf } from './totals'

const props = defineProps({ overview: { type: Object, required: true } })

const total = computed(() => props.overview.builds.reduce((sum, build) => sum + totalOf(build, props.overview), 0))
</script>

<template>
  <div class="total">
    <p>Both PCs together</p>
    <p class="figure num">{{ formatPrice(total) }}</p>
  </div>
</template>

<style scoped lang="scss">
.total {
  display: grid;
  gap: 8px;
  padding: 16px 20px;
  background: #0b0d0f;
  color: #c3ccd3;
  font-size: 15px;
}

.figure {
  color: #fff;
  font-size: clamp(34px, 4.4vw, 52px);
}
</style>
