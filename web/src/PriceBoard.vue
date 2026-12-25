<script setup>
import BuildCard from './builds/BuildCard.vue'
import GrandTotal from './builds/GrandTotal.vue'
import { useSelection } from './builds/useSelection'
import PriceHistory from './history/PriceHistory.vue'
import PartList from './parts/PartList.vue'
import PcPreview from './preview/PcPreview.vue'

const props = defineProps({ overview: { type: Object, required: true } })

const builds = useSelection(props.overview)
</script>

<template>
  <header class="band">
    <div class="inner intro">
      <PcPreview :builds="builds" :parts="overview.parts" />
      <div class="lead">
        <div>
          <h1>Both PCs, part by part</h1>
          <p>Swap the graphics card or RAM below. The totals and the 3D preview follow.</p>
          <p class="soft">The preview shows simplified shapes. Only the card lengths match the real products.</p>
        </div>
        <GrandTotal :builds="builds" :overview="overview" />
      </div>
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
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: clamp(20px, 3vw, 40px);
}

.lead {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;

  > :first-child {
    display: grid;
    gap: 12px;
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

@media (max-width: 820px) {
  .intro {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
