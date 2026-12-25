<script setup>
import BuildCard from './builds/BuildCard.vue'
import GrandTotal from './builds/GrandTotal.vue'
import { useOverview } from './overview/useOverview'
import PartList from './parts/PartList.vue'

const { overview, failed, load } = useOverview()
</script>

<template>
  <header class="band">
    <div class="inner intro">
      <h1>Both PCs, part by part</h1>
      <p v-if="failed">
        The prices could not be loaded.
        <button type="button" @click="load">Try again</button>
      </p>
      <GrandTotal v-if="overview" :builds="overview.builds" :overview="overview" />
    </div>
  </header>
  <main v-if="overview">
    <section class="band builds">
      <div class="inner">
        <BuildCard v-for="build in overview.builds" :key="build.id" :build="build" :overview="overview" />
      </div>
    </section>
    <PartList :parts="overview.parts" />
  </main>
</template>

<style scoped lang="scss">
.intro {
  display: grid;
  gap: 20px;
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
