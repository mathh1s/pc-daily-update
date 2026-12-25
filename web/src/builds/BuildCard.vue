<script setup>
import { computed } from 'vue'
import { formatPrice } from '../overview/format'
import BudgetBar from './BudgetBar.vue'
import { totalOf } from './totals'

const props = defineProps({
  build: { type: Object, required: true },
  overview: { type: Object, required: true },
})

const total = computed(() => totalOf(props.build, props.overview))
</script>

<template>
  <article class="card">
    <div class="head">
      <h2>{{ build.name }}</h2>
      <p class="figure num">{{ formatPrice(total) }}</p>
    </div>
    <BudgetBar :total="total" :budget="overview.budget" />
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
