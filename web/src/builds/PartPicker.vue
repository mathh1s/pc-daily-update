<script setup>
import { formatPrice } from '../overview/format'
import { currentPrice } from '../parts/price'

defineProps({
  label: { type: String, required: true },
  parts: { type: Array, required: true },
  recommended: { type: String, required: true },
})

const selected = defineModel({ type: String, required: true })
</script>

<template>
  <label>
    {{ label }}
    <select v-model="selected">
      <option v-for="part in parts" :key="part.id" :value="part.id">
        {{ part.name }} · {{ formatPrice(currentPrice(part)) }}{{ part.id === recommended ? ' (planned)' : '' }}
      </option>
    </select>
  </label>
</template>

<style scoped lang="scss">
label {
  display: grid;
  gap: 4px;
  font-size: 14px;
  font-weight: 500;
}

select {
  width: 100%;
}
</style>
