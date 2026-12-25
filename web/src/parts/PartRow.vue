<script setup>
import { computed } from 'vue'
import { formatDay, formatPrice } from '../overview/format'
import { currentPrice, latest, previousPrice } from './price'

const props = defineProps({
  part: { type: Object, required: true },
  checked: { type: String, required: true },
})

const price = computed(() => currentPrice(props.part))
const previous = computed(() => previousPrice(props.part))
const isStale = computed(() => latest(props.part).date < props.checked)
</script>

<template>
  <li>
    <div>
      <p class="soft">{{ part.role }}</p>
      <a :href="part.url" target="_blank" rel="noopener">{{ part.name }}</a>
      <p v-if="!part.inStock" class="note alarm">Out of stock</p>
      <p v-if="isStale" class="note soft">Price from {{ formatDay(latest(part).date) }}</p>
    </div>
    <div class="price num">
      {{ formatPrice(price) }}
      <p v-if="previous" class="note" :class="price > previous ? 'alarm' : 'soft'">was {{ formatPrice(previous) }}</p>
    </div>
  </li>
</template>

<style scoped lang="scss">
li {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-top: 1px solid var(--line);
}

a {
  display: inline-block;
  padding-block: 3px;
  font-weight: 600;
}

.price {
  flex: none;
  padding-top: 21px;
  text-align: end;
  font-size: 18px;
  font-weight: 600;
}

.note {
  font-size: 14px;
  font-weight: 500;
}

.alarm {
  color: var(--alarm);
}
</style>
