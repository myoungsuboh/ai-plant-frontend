<template>
  <v-container fluid class="pa-6">
    <div class="text-caption text-medium-emphasis mono" style="letter-spacing: 0.2em;">PROJECT BRIEF</div>
    <h1 class="text-h4 font-weight-bold mb-4">NUI Offshore Digital Twin</h1>

    <v-row>
      <v-col cols="12" md="8">
        <div class="panel mb-4">
          <div class="panel-title"><v-icon size="14">mdi-target</v-icon> Mission</div>
          <div class="panel-body">
            <p class="mb-2">
              North Sea Central Sector (Quad 22) marginal field — first <b>Normally Unmanned Installation</b>
              with 12,000 BOE/day production. Cost saving > 12B KRW/year, zero on-platform personnel safety risk.
            </p>
            <p class="text-caption text-medium-emphasis">
              Integrated digital twin: physical sensor layer · AI intelligence layer · 3D visual + remote control.
            </p>
          </div>
        </div>

        <div class="panel mb-4">
          <div class="panel-title"><v-icon size="14">mdi-shield-check</v-icon> Standards & SLAs</div>
          <div class="panel-body">
            <v-row dense>
              <v-col cols="12" md="6" v-for="p in policies" :key="p.id">
                <div class="d-flex align-center pa-2" style="border-left: 2px solid #00d4ff;">
                  <div>
                    <div class="mono text-caption" style="opacity: 0.7;">{{ p.id }}</div>
                    <div class="font-weight-bold">{{ p.rule }}</div>
                    <div class="text-caption text-medium-emphasis">{{ p.target }}</div>
                  </div>
                </div>
              </v-col>
            </v-row>
          </div>
        </div>

        <div class="panel">
          <div class="panel-title"><v-icon size="14">mdi-graph-outline</v-icon> Bounded Contexts</div>
          <div class="panel-body">
            <v-row>
              <v-col v-for="b in contexts" :key="b.name" cols="12" md="4">
                <div class="bc-card">
                  <v-icon size="22" :color="b.color">{{ b.icon }}</v-icon>
                  <div class="font-weight-bold mt-2">{{ b.name }}</div>
                  <div class="text-caption text-medium-emphasis">{{ b.desc }}</div>
                </div>
              </v-col>
            </v-row>
          </div>
        </div>
      </v-col>

      <v-col cols="12" md="4">
        <div class="panel mb-4">
          <div class="panel-title"><v-icon size="14">mdi-server-network</v-icon> Service Topology</div>
          <div class="panel-body">
            <div v-for="s in services" :key="s.name" class="topology-row">
              <v-icon :color="s.color" size="18">{{ s.icon }}</v-icon>
              <div>
                <div class="font-weight-bold text-body-2">{{ s.name }}</div>
                <div class="text-caption text-medium-emphasis">{{ s.stack }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-title"><v-icon size="14">mdi-account-multiple</v-icon> Demo Roles</div>
          <div class="panel-body">
            <div class="mb-2 text-caption text-medium-emphasis">All passwords: <span class="mono">plant1234</span></div>
            <v-list density="compact" bg-color="transparent">
              <v-list-item class="mono"><v-icon start size="14">mdi-account</v-icon> operator</v-list-item>
              <v-list-item class="mono"><v-icon start size="14">mdi-account-tie</v-icon> supervisor</v-list-item>
              <v-list-item class="mono"><v-icon start size="14">mdi-shield-account</v-icon> admin</v-list-item>
            </v-list>
          </div>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
const policies = [
  { id: 'POL-01', rule: 'Uptime 99.99%',    target: 'Plant — fail-over multi-region' },
  { id: 'POL-02', rule: 'ESD ≤ 3s',          target: 'ControlCommand — QoS 2 MQTT' },
  { id: 'POL-03', rule: 'RTT ≤ 500ms',       target: 'Subsea cable + LEO/GEO SD-WAN' },
  { id: 'POL-04', rule: 'Auto-safety ≤ 30s', target: 'Edge Node-RED rule engine' },
  { id: 'POL-05', rule: 'E2E + HSM',         target: 'AES-256-GCM signed commands' }
];
const contexts = [
  { name: 'IdentityContext',         icon: 'mdi-account-key-outline', color: 'info',    desc: 'Auth, RBAC, sessions' },
  { name: 'PlantControlContext',     icon: 'mdi-power-settings',      color: 'error',   desc: 'ESD, modes, autonomy' },
  { name: 'PlantMonitoringContext',  icon: 'mdi-chart-areaspline',    color: 'success', desc: 'Sensors, twin sync' }
];
const services = [
  { name: 'Cloud API Gateway',     stack: 'Spring Boot — JWT, rate limit',     icon: 'mdi-router-network',         color: 'primary' },
  { name: 'Plant Control Service', stack: 'Spring Boot — HSM, 4-eyes',         icon: 'mdi-power-settings',          color: 'error' },
  { name: 'Plant Monitoring',      stack: 'Spring Boot — WebSocket delta',     icon: 'mdi-broadcast',               color: 'success' },
  { name: 'AI/ML Processing',      stack: 'Spring Boot — YOLOv8, SHAP, RUL',   icon: 'mdi-brain',                   color: 'secondary' },
  { name: 'Alarm & Notification',  stack: 'Spring Boot — ISA-18.2, FCM/SMS',   icon: 'mdi-bell-ring-outline',       color: 'warning' },
  { name: 'Offshore Edge Gateway', stack: 'Node-RED — HART/Modbus → MQTT TLS', icon: 'mdi-transit-connection-variant', color: 'info' },
  { name: 'Sensor Time-Series DB', stack: 'InfluxDB',                          icon: 'mdi-database-clock-outline',  color: 'accent' },
  { name: 'Primary Relational DB', stack: 'PostgreSQL',                        icon: 'mdi-database-outline',        color: 'primary' },
  { name: 'Real-time State Cache', stack: 'Redis',                             icon: 'mdi-flash-outline',           color: 'warning' }
];
</script>

<style scoped>
.bc-card {
  border: 1px solid rgba(0, 212, 255, 0.18);
  padding: 16px;
  border-radius: 10px;
  background: rgba(0, 212, 255, 0.03);
  height: 100%;
}
.topology-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(0, 212, 255, 0.08);
}
.topology-row:last-child { border-bottom: none; }
</style>
