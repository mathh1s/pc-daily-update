<script setup>
import { computed } from 'vue'
import PartRow from './PartRow.vue'
import { currentPrice } from './price'

const props = defineProps({ parts: { type: Array, required: true } })

const sorted = computed(() => props.parts.toSorted((a, b) => currentPrice(b) - currentPrice(a)))
</script>

<template>
  <section class="band band--panel">
    <div class="inner">
      <h2>What each part costs</h2>
      <p class="intro">Every part links to Alternate, where its price is checked once a day.</p>
      <ul>
        <PartRow v-for="part in sorted" :key="part.id" :part="part" :highest="currentPrice(sorted[0])" />
      </ul>
    </div>
  </section>
</template>

<style scoped lang="scss">
.intro {
  margin: 10px 0 20px;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
