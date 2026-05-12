<template>
  <v-container fluid class="pa-6">
    <div class="text-caption text-medium-emphasis mono mb-1" style="letter-spacing: 0.2em;">ISA-18.2 · ALARM MANAGEMENT</div>
    <h1 class="text-h4 font-weight-bold mb-4">Alarm Journal</h1>

    <div class="panel">
      <div class="panel-title">
        <v-icon size="14">mdi-clipboard-list-outline</v-icon> Latest Events
        <v-spacer />
        <v-btn-toggle v-model="filter" mandatory variant="outlined" density="compact" divided>
          <v-btn value="all" size="x-small">All</v-btn>
          <v-btn value="CRITICAL" size="x-small">Critical</v-btn>
          <v-btn value="WARNING" size="x-small">Warning</v-btn>
        </v-btn-toggle>
      </div>
      <v-table density="comfortable" class="mono" style="background: transparent;">
        <thead>
          <tr>
            <th class="text-caption">Time (UTC)</th>
            <th class="text-caption">Level</th>
            <th class="text-caption">Source</th>
            <th class="text-caption">Tag</th>
            <th class="text-caption">Message</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in visible" :key="a.id">
            <td><span style="opacity: 0.7;">{{ formatTime(a.timestamp) }}</span></td>
            <td>
              <v-chip size="x-small" :color="levelColor(a.level)" variant="flat">{{ a.level }}</v-chip>
            </td>
            <td>{{ a.source }}</td>
            <td>{{ a.tag }}</td>
            <td style="font-family: 'Inter', sans-serif;">{{ a.message }}</td>
          </tr>
          <tr v-if="!visible.length">
            <td colspan="5" class="text-center text-medium-emphasis py-6">No alarms.</td>
          </tr>
        </tbody>
      </v-table>
    </div>
  </v-container>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue';
import { usePlantStore } from '../stores/plant';

const plant = usePlantStore();
const filter = ref('all');

onMounted(() => {
  if (!plant.alarms.length) plant.loadInitial();
  if (!plant.ws) plant.connectWs();
});

const visible = computed(() => {
  if (filter.value === 'all') return plant.alarms;
  return plant.alarms.filter(a => a.level === filter.value);
});

function levelColor(l) {
  if (l === 'CRITICAL') return 'error';
  if (l === 'WARNING') return 'warning';
  return 'info';
}
function formatTime(ts) {
  return new Date(ts).toISOString().replace('T', ' ').slice(0, 19);
}
</script>
