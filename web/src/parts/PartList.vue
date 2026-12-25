<script setup>
import { formatPrice } from '../overview/format'
import PartRow from './PartRow.vue'

defineProps({
  parts: { type: Array, required: true },
  shipping: { type: Number, required: true },
  checked: { type: String, required: true },
})
</script>

<template>
  <ul>
    <PartRow v-for="part in parts" :key="part.id" :part="part" :checked="checked" />
    <li class="shipping">
      <span>Shipping</span>
      <span class="num">{{ formatPrice(shipping) }}</span>
    </li>
  </ul>
</template>

<style scoped lang="scss">
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.shipping {
  display: flex;
  justify-content: space-between;
  padding: 12px 0 0;
  border-top: 1px solid var(--line);

  .num {
    font-size: 18px;
    font-weight: 600;
  }
}
</style>
