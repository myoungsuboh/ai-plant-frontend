<template>
  <v-row dense>
    <v-col cols="6" md="3" v-for="k in kpis" :key="k.label">
      <div class="panel pa-4 d-flex align-center" style="gap: 14px;">
        <v-icon :color="k.color" size="32" class="kpi-icon">{{ k.icon }}</v-icon>
        <div>
          <div class="text-caption text-medium-emphasis" style="letter-spacing: 0.15em;">{{ k.label }}</div>
          <div class="kpi-value">{{ k.value }}<span class="text-caption ml-1" style="opacity:0.7;">{{ k.unit }}</span></div>
          <div class="text-caption mono" :class="`text-${k.color}`">{{ k.sub }}</div>
        </div>
      </div>
    </v-col>
  </v-row>
</template>

<script setup>
import { computed } from 'vue';
import { usePlantStore } from '../stores/plant';

const plant = usePlantStore();

const kpis = computed(() => {
  const s = plant.summary;
  const status = plant.plant?.operationalStatus || 'NORMAL';
  const statusLabel = status === 'EMERGENCY_SHUTDOWN' ? 'ESD ACTIVE' :
                      status === 'AUTONOMOUS_SAFETY' ? 'AUTONOMOUS' : 'NOMINAL';
  const statusColor = status === 'EMERGENCY_SHUTDOWN' ? 'error' :
                      status === 'AUTONOMOUS_SAFETY' ? 'warning' : 'success';
  return [
    { label: 'PLANT MODE',  value: statusLabel, unit: '',   sub: plant.plant?.operationMode || 'SCADA',  icon: 'mdi-cog-pause-outline', color: statusColor },
    { label: 'LIVE TAGS',   value: s.total,      unit: '',   sub: `${s.normal} normal`, icon: 'mdi-broadcast', color: 'info' },
    { label: 'WARNINGS',    value: s.warning,    unit: '',   sub: 'ISA-18.2 L2',        icon: 'mdi-alert-outline', color: 'warning' },
    { label: 'CRITICAL',    value: s.critical,   unit: '',   sub: 'ISA-18.2 L3',        icon: 'mdi-alert-octagram', color: 'error' }
  ];
});
</script>

<style scoped>
.kpi-icon {
  background: rgba(255,255,255,0.04);
  padding: 12px;
  border-radius: 12px;
}
</style>
