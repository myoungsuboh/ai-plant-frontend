<template>
  <div class="panel h-100">
    <div class="panel-title">
      <v-icon size="14">mdi-radar</v-icon> Live Tag Stream
      <v-spacer />
      <span class="mono text-caption" style="opacity: 0.7;">{{ filtered.length }} / {{ plant.sensorsArr.length }}</span>
    </div>
    <div class="panel-body pt-3" style="max-height: 540px; overflow-y: auto;">
      <div class="d-flex mb-3" style="gap: 6px;">
        <v-btn-toggle v-model="filter" mandatory variant="outlined" density="compact" divided>
          <v-btn value="all" size="x-small">All</v-btn>
          <v-btn value="CRITICAL" size="x-small">Crit</v-btn>
          <v-btn value="WARNING" size="x-small">Warn</v-btn>
          <v-btn value="NORMAL" size="x-small">Norm</v-btn>
        </v-btn-toggle>
      </div>

      <div v-for="s in filtered" :key="s.tag" class="sensor-row row-hover">
        <div class="d-flex align-center" style="gap: 10px;">
          <span class="status-dot" :class="dotClass(s.status)"></span>
          <div>
            <div class="mono font-weight-bold" style="font-size: 0.82rem;">{{ s.tag }}</div>
            <div class="text-caption text-medium-emphasis">{{ s.kind }} · {{ s.deck }}</div>
          </div>
        </div>
        <div class="text-right">
          <div class="mono font-weight-bold" :style="{ color: valueColor(s.status) }">
            {{ s.value }}<span class="text-caption ml-1" style="opacity: 0.6;">{{ s.unit }}</span>
          </div>
          <Sparkline :data="s.history || []" :color="valueColor(s.status)" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { usePlantStore } from '../stores/plant';
import Sparkline from './Sparkline.vue';

const plant = usePlantStore();
const filter = ref('all');

const filtered = computed(() => {
  const arr = plant.sensorsArr;
  if (filter.value === 'all') return arr;
  return arr.filter(s => s.status === filter.value);
});

function dotClass(s) {
  if (s === 'CRITICAL') return 'critical';
  if (s === 'WARNING') return 'warning';
  return 'normal';
}
function valueColor(s) {
  if (s === 'CRITICAL') return '#ff2e63';
  if (s === 'WARNING') return '#ffb648';
  return '#00d68f';
}
</script>

<style scoped>
.sensor-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid transparent;
  margin-bottom: 6px;
  transition: background 0.18s;
}
</style>
