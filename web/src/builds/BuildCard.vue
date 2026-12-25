<script setup>
import { computed } from 'vue'
import { formatPrice } from '../overview/format'
import PartList from '../parts/PartList.vue'
import PcPreview from '../preview/PcPreview.vue'
import BudgetBar from './BudgetBar.vue'
import { partsOf, totalOf } from './totals'

const props = defineProps({
  build: { type: Object, required: true },
  overview: { type: Object, required: true },
  checked: { type: String, required: true },
})

const parts = computed(() => partsOf(props.build, props.overview.parts))
const total = computed(() => totalOf(props.build, props.overview))
</script>

<template>
  <article :style="{ '--accent': `var(--${build.accent})` }">
    <div class="head">
      <h2>{{ build.name }}</h2>
      <p class="figure num">{{ formatPrice(total) }}</p>
    </div>
    <PcPreview :name="build.name" :parts="parts" />
    <BudgetBar :total="total" :budget="overview.budget" />
    <PartList :parts="parts" :shipping="overview.shipping" :checked="checked" />
  </article>
</template>

<style scoped lang="scss">
article {
  display: grid;
  align-content: start;
  gap: 18px;
  padding: clamp(16px, 2.2vw, 28px);
  border-top: 6px solid var(--accent);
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
