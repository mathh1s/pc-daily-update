<script setup>
import { computed } from 'vue'
import { partsOf } from '../builds/totals'
import PartRow from './PartRow.vue'
import { currentPrice } from './price'

const props = defineProps({
  parts: { type: Array, required: true },
  builds: { type: Array, required: true },
})

const used = computed(() =>
  props.parts
    .map((part) => ({ part, builds: props.builds.filter((build) => partsOf(build, props.parts).includes(part)) }))
    .filter((row) => row.builds.length)
    .sort((a, b) => currentPrice(b.part) - currentPrice(a.part)),
)

const describe = (builds) => (builds.length === props.builds.length ? 'both PCs' : builds[0].name)
</script>

<template>
  <section class="band band--panel">
    <div class="inner">
      <h2>What each part costs</h2>
      <p class="intro">Every part links to Alternate, where its price is checked once a day.</p>
      <ul>
        <PartRow
          v-for="{ part, builds: users } in used"
          :key="part.id"
          :part="part"
          :highest="currentPrice(used[0].part)"
          :used-by="describe(users)"
        />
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
