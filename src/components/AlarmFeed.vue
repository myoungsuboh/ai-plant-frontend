<template>
  <div class="panel h-100">
    <div class="panel-title">
      <v-icon size="14">mdi-bell-alert-outline</v-icon> ISA-18.2 Alarm Feed
      <v-spacer />
      <span class="mono text-caption" style="opacity: 0.7;">{{ visible.length }}</span>
    </div>
    <div class="panel-body pa-0" style="max-height: 320px; overflow-y: auto;">
      <div v-if="!visible.length" class="text-center py-6 text-medium-emphasis text-caption">
        <v-icon size="32" class="mb-2" color="success">mdi-check-decagram</v-icon>
        <div>All systems nominal</div>
      </div>
      <div v-for="a in visible" :key="a.id" class="alarm-row" :class="rowClass(a)">
        <div class="d-flex align-center" style="gap: 10px;">
          <span class="status-dot" :class="dotClass(a)"></span>
          <div>
            <div class="d-flex align-center" style="gap: 6px;">
              <span class="mono text-caption font-weight-bold">{{ a.level }}</span>
              <span class="tag-chip" style="font-size: 0.6rem;">{{ a.tag || a.source }}</span>
            </div>
            <div class="text-caption mt-1">{{ a.message }}</div>
            <div class="text-caption mono mt-1" style="opacity: 0.5;">{{ formatTime(a.timestamp) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { usePlantStore } from '../stores/plant';

const plant = usePlantStore();
const visible = computed(() => plant.alarms.slice(0, 12));

function dotClass(a) {
  if (a.level === 'CRITICAL') return 'critical';
  if (a.level === 'WARNING') return 'warning';
  return 'normal';
}
function rowClass(a) {
  return { 'is-critical': a.level === 'CRITICAL', 'is-warning': a.level === 'WARNING' };
}
function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('en-GB', { hour12: false }) + ' UTC';
}
</script>

<style scoped>
.alarm-row {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 212, 255, 0.08);
}
.alarm-row.is-critical {
  background: linear-gradient(90deg, rgba(255, 46, 99, 0.12), transparent);
  border-left: 3px solid #ff2e63;
}
.alarm-row.is-warning {
  background: linear-gradient(90deg, rgba(255, 182, 72, 0.08), transparent);
  border-left: 3px solid #ffb648;
}
</style>
