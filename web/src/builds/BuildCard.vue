<script setup>
import { computed } from 'vue'
import { formatPrice } from '../overview/format'
import BudgetBar from './BudgetBar.vue'
import PartPicker from './PartPicker.vue'
import { totalOf } from './totals'

const gpu = defineModel('gpu', { type: String, required: true })
const ram = defineModel('ram', { type: String, required: true })
const props = defineProps({
  build: { type: Object, required: true },
  overview: { type: Object, required: true },
})

const total = computed(() => totalOf(props.build, props.overview))
const planned = computed(() => props.overview.builds.find((build) => build.id === props.build.id))
const options = (slot) => props.overview.parts.filter((part) => part.slot === slot)
</script>

<template>
  <article class="card">
    <div class="head">
      <h2>{{ build.name }}</h2>
      <p class="figure num">{{ formatPrice(total) }}</p>
    </div>
    <BudgetBar :total="total" :budget="overview.budget" />
    <PartPicker v-model="gpu" label="Graphics card" :parts="options('gpu')" :recommended="planned.gpu" />
    <PartPicker v-model="ram" label="RAM" :parts="options('ram')" :recommended="planned.ram" />
  </article>
</template>

<style scoped lang="scss">
.card {
  display: grid;
  align-content: start;
  gap: 18px;
  padding: clamp(16px, 2.2vw, 28px);
  background: var(--panel);
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 8px 16px;
}

.figure {
  font-size: clamp(34px, 4.4vw, 52px);
}
</style>
