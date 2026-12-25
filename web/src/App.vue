<script setup>
import { useOverview } from './overview/useOverview'
import PartList from './parts/PartList.vue'

const { overview, failed, load } = useOverview()
</script>

<template>
  <header class="band">
    <div class="inner">
      <h1>Both PCs, part by part</h1>
      <p v-if="failed" class="failed">
        The prices could not be loaded.
        <button type="button" @click="load">Try again</button>
      </p>
    </div>
  </header>
  <main v-if="overview">
    <PartList :parts="overview.parts" />
  </main>
</template>

<style scoped lang="scss">
.failed {
  margin-top: 16px;
}
</style>
