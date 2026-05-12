<template>
  <v-container fluid class="pa-4 pa-md-6">
    <div class="d-flex align-end mb-4">
      <div>
        <div class="text-caption text-medium-emphasis mono" style="letter-spacing: 0.2em;">DIGITAL TWIN · CONTROL CENTER</div>
        <h1 class="text-h4 font-weight-bold">{{ plant.plant?.plantId || 'PLT-NS-22A' }} <span class="text-caption text-medium-emphasis ml-2">Quad22-Alpha · NUI</span></h1>
      </div>
      <v-spacer />
      <v-chip variant="flat" color="primary" class="mono">
        <v-icon start size="14">mdi-shield-check-outline</v-icon> ISA-18.2 · IEC 61511 · DNV
      </v-chip>
    </div>

    <KpiStrip class="mb-4" />

    <v-row>
      <v-col cols="12" md="8">
        <PlantTwin3D style="height: 560px;" />
        <AlarmFeed class="mt-4" />
      </v-col>
      <v-col cols="12" md="4">
        <EsdControlPanel class="mb-4" />
        <SensorGrid />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { onMounted } from 'vue';
import KpiStrip from '../components/KpiStrip.vue';
import PlantTwin3D from '../components/PlantTwin3D.vue';
import SensorGrid from '../components/SensorGrid.vue';
import AlarmFeed from '../components/AlarmFeed.vue';
import EsdControlPanel from '../components/EsdControlPanel.vue';
import { usePlantStore } from '../stores/plant';

const plant = usePlantStore();
onMounted(async () => {
  await plant.loadInitial();
  plant.connectWs();
});
</script>
