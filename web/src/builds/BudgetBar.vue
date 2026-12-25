<script setup>
import { computed } from 'vue'
import { formatPrice } from '../overview/format'

const props = defineProps({
  total: { type: Number, required: true },
  budget: { type: Number, required: true },
})

const over = computed(() => props.total - props.budget)
const scale = computed(() => Math.max(props.budget * 1.3, props.total * 1.05))
const percent = (value) => `${(value / scale.value) * 100}%`
</script>

<template>
  <div>
    <div class="meter">
      <i :style="{ width: percent(Math.min(total, budget)) }" />
      <b v-if="over > 0" :style="{ left: percent(budget), width: percent(over) }" />
      <span :style="{ left: percent(budget) }">{{ budget.toLocaleString('en-GB') }} € budget</span>
    </div>
    <p class="soft">{{ over > 0 ? `${formatPrice(over)} over budget` : `${formatPrice(-over)} left` }}</p>
  </div>
</template>

<style scoped lang="scss">
.meter {
  position: relative;
  height: 18px;
  margin: 26px 0 10px;
  background: var(--bg);

  i,
  b {
    position: absolute;
    inset-block: 0;
  }

  i {
    left: 0;
    background: var(--bar);
  }

  b {
    background: var(--alarm);
  }

  span {
    position: absolute;
    bottom: 24px;
    transform: translateX(-50%);
    font-size: 13px;
    white-space: nowrap;

    &::after {
      content: '';
      position: absolute;
      top: calc(100% + 1px);
      left: 50%;
      width: 2px;
      height: 28px;
      background: var(--ink);
    }
  }
}
</style>
