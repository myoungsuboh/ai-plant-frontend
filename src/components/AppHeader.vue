<template>
  <v-app-bar flat class="app-header" :height="64">
    <div class="d-flex align-center px-4" style="gap: 14px;">
      <v-icon size="28" color="primary">mdi-hexagon-multiple-outline</v-icon>
      <div>
        <div class="text-body-2 font-weight-bold" style="letter-spacing: 0.18em;">NUI · OFFSHORE TWIN</div>
        <div class="text-caption text-medium-emphasis mono">Quad22-Alpha · Central North Sea</div>
      </div>
    </div>

    <v-spacer />

    <div class="d-flex align-center" style="gap: 16px;">
      <v-chip :color="wsColor" variant="flat" size="small" class="mono">
        <span class="status-dot" :class="wsDotClass"></span> {{ plant.wsState }}
      </v-chip>
      <v-chip variant="outlined" size="small" class="mono">
        <v-icon start size="14">mdi-clock-fast</v-icon> RTT {{ plant.rttMs }}ms
      </v-chip>
      <v-chip variant="outlined" size="small" class="mono">
        <v-icon start size="14">mdi-monitor-dashboard</v-icon> {{ now }}
      </v-chip>
    </div>

    <v-spacer />

    <v-btn variant="text" to="/control" prepend-icon="mdi-cube-scan">Control</v-btn>
    <v-btn variant="text" to="/alarms" prepend-icon="mdi-alarm-light-outline">
      Alarms
      <v-badge v-if="plant.criticalAlarms.length" color="critical" :content="plant.criticalAlarms.length" floating />
    </v-btn>
    <v-btn variant="text" to="/about" prepend-icon="mdi-information-outline">About</v-btn>

    <v-menu offset="8">
      <template #activator="{ props }">
        <v-btn icon v-bind="props" class="ml-2">
          <v-avatar size="36" color="primary" variant="tonal">
            <span class="text-caption font-weight-bold">{{ initials }}</span>
          </v-avatar>
        </v-btn>
      </template>
      <v-list>
        <v-list-item>
          <v-list-item-title>{{ auth.user?.displayName }}</v-list-item-title>
          <v-list-item-subtitle class="mono">{{ auth.user?.role }}</v-list-item-subtitle>
        </v-list-item>
        <v-divider />
        <v-list-item @click="logout" prepend-icon="mdi-logout">Sign out</v-list-item>
      </v-list>
    </v-menu>
  </v-app-bar>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { usePlantStore } from '../stores/plant';

const auth = useAuthStore();
const plant = usePlantStore();
const router = useRouter();

const now = ref('');
let timer;
onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date().toLocaleTimeString('en-GB', { hour12: false }) + ' UTC';
  }, 1000);
});
onBeforeUnmount(() => clearInterval(timer));

const initials = computed(() => (auth.user?.displayName || 'OP').split(' ').map(p => p[0]).slice(0,2).join(''));
const wsColor = computed(() => plant.wsState === 'CONNECTED' ? 'success' : plant.wsState === 'CONNECTING' ? 'warning' : 'error');
const wsDotClass = computed(() => plant.wsState === 'CONNECTED' ? 'normal' : plant.wsState === 'CONNECTING' ? 'warning' : 'critical');

function logout() {
  auth.logout();
  router.push('/login');
}
</script>
