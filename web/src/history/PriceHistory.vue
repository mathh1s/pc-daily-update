<script setup>
import { computed } from 'vue'
import { formatDay, formatPrice } from '../overview/format'
import TotalChart from './TotalChart.vue'
import { priceChanges, totalsOverTime } from './timeline'

const props = defineProps({
  builds: { type: Array, required: true },
  overview: { type: Object, required: true },
})

const timeline = computed(() => totalsOverTime(props.builds, props.overview))
const changes = computed(() => priceChanges(props.overview.parts).slice(0, 12))
</script>

<template>
  <section class="band band--panel">
    <div class="inner history">
      <h2>Price history</h2>
      <TotalChart v-if="timeline.length > 1" :timeline="timeline" :builds="builds" />
      <p v-else>Tracking started on {{ formatDay(timeline[0].date) }}. The chart appears after the next daily check.</p>
      <ul v-if="changes.length">
        <li v-for="{ part, date, from, to } in changes" :key="part.id + date">
          <span class="soft">{{ formatDay(date) }}</span>
          <span>{{ part.name }}</span>
          <span class="num" :class="{ alarm: to > from }">{{ formatPrice(from) }} → {{ formatPrice(to) }}</span>
        </li>
      </ul>
      <p v-else-if="timeline.length > 1">No part has changed its price yet.</p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.history {
  display: grid;
  gap: 20px;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  display: grid;
  grid-template-columns: 5em minmax(0, 1fr) auto;
  gap: 4px 16px;
  align-items: baseline;
  padding: 10px 0;
  border-top: 1px solid var(--line);
}

.alarm {
  color: var(--alarm);
}

@media (max-width: 600px) {
  li {
    grid-template-columns: 4em minmax(0, 1fr);
  }

  .num {
    grid-column: 2;
  }
}
</style>
