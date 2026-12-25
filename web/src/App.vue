<script setup>
import { useOverview } from './overview/useOverview'
import PriceBoard from './PriceBoard.vue'

const { overview, failed, load } = useOverview()
</script>

<template>
  <PriceBoard v-if="overview" :overview="overview" />
  <main v-else class="band">
    <div v-if="failed" class="inner">
      <h1>The prices could not be loaded</h1>
      <p><button type="button" @click="load">Try again</button></p>
    </div>
  </main>
</template>

<style scoped lang="scss">
p {
  margin-top: 16px;
}
</style>
