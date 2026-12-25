<script setup>
import BuildCard from './builds/BuildCard.vue'
import GrandTotal from './builds/GrandTotal.vue'
import { useSelection } from './builds/useSelection'
import PriceHistory from './history/PriceHistory.vue'
import PartList from './parts/PartList.vue'

const props = defineProps({ overview: { type: Object, required: true } })

const builds = useSelection(props.overview)
</script>

<template>
  <header class="band">
    <div class="inner intro">
      <h1>Both PCs, part by part</h1>
      <p>Change the graphics card or RAM and the totals follow.</p>
      <GrandTotal :builds="builds" :overview="overview" />
    </div>
  </header>
  <main>
    <section class="band builds">
      <div class="inner">
        <BuildCard
          v-for="build in builds"
          :key="build.id"
          v-model:gpu="build.gpu"
          v-model:ram="build.ram"
          :build="build"
          :overview="overview"
        />
      </div>
    </section>
    <PartList :parts="overview.parts" :builds="builds" />
    <PriceHistory :builds="builds" :overview="overview" />
  </main>
</template>

<style scoped lang="scss">
.intro {
  display: grid;
  gap: 16px;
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
