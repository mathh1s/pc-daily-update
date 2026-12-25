<script setup>
import { computed } from 'vue'
import BuildCard from './builds/BuildCard.vue'
import GrandTotal from './builds/GrandTotal.vue'
import PriceHistory from './history/PriceHistory.vue'
import { formatDay } from './overview/format'
import { lastCheck } from './parts/price'

const props = defineProps({ overview: { type: Object, required: true } })

const checked = computed(() => lastCheck(props.overview.parts))
</script>

<template>
  <header class="band">
    <div class="inner intro">
      <div>
        <h1>What our two PCs cost</h1>
        <p>Every price is from Alternate and checked once a day, last on {{ formatDay(checked) }}.</p>
      </div>
      <GrandTotal :overview="overview" />
    </div>
  </header>
  <main>
    <section class="band builds">
      <div class="inner">
        <BuildCard
          v-for="build in overview.builds"
          :key="build.id"
          :build="build"
          :overview="overview"
          :checked="checked"
        />
      </div>
    </section>
    <PriceHistory :builds="overview.builds" :overview="overview" />
  </main>
</template>

<style scoped lang="scss">
.intro {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 20px;

  h1 {
    margin-bottom: 12px;
  }
}

.builds {
  padding-top: 0;

  .inner {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
    gap: 20px;
  }
}
</style>
