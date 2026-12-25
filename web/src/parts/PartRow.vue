<script setup>
import { computed } from 'vue'
import { formatDay, formatPrice } from '../overview/format'
import { currentPrice, lastChange, latest } from './price'

const props = defineProps({
  part: { type: Object, required: true },
  highest: { type: Number, required: true },
  usedBy: { type: String, default: '' },
})

const price = computed(() => currentPrice(props.part))
const change = computed(() => lastChange(props.part))
</script>

<template>
  <li class="row">
    <div>
      <a :href="part.url" target="_blank" rel="noopener">{{ part.name }}</a>
      <p class="soft">{{ part.detail }}{{ usedBy && `, for ${usedBy}` }}</p>
      <p class="soft">
        Checked {{ formatDay(latest(part).date) }}
        <strong v-if="!part.inStock" class="alarm">Out of stock</strong>
      </p>
    </div>
    <div class="track"><i :style="{ width: `${(price / highest) * 100}%` }" /></div>
    <div class="price num">
      {{ formatPrice(price) }}
      <p v-if="change" class="soft" :class="{ alarm: change > 0 }">
        {{ change > 0 ? '+' : '−' }}{{ formatPrice(Math.abs(change)) }}
      </p>
    </div>
  </li>
</template>

<style scoped lang="scss">
.row {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr) 7.5em;
  gap: 6px 20px;
  align-items: center;
  padding: 14px 0;
  border-top: 1px solid var(--line);
}

a {
  display: inline-block;
  padding-block: 4px;
  font-weight: 600;
}

.track {
  height: 12px;
  background: var(--bg);

  i {
    display: block;
    height: 100%;
    background: var(--bar);
  }
}

.price {
  text-align: end;
  font-size: 18px;
  font-weight: 600;
}

.alarm {
  color: var(--alarm);
}

@media (max-width: 600px) {
  .row {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .track {
    grid-column: 1 / -1;
    grid-row: 2;
  }
}
</style>
