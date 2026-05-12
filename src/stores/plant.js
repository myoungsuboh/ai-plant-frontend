import { defineStore } from 'pinia';
import { api } from '../services/api';

export const usePlantStore = defineStore('plant', {
  state: () => ({
    plantId: 'PLT-NS-22A',
    plant: null,
    sensors: new Map(),
    alarms: [],
    lastUpdate: null,
    ws: null,
    wsState: 'DISCONNECTED', // CONNECTING, CONNECTED, DISCONNECTED
    fps: 60,
    rttMs: 0,
    pendingCommand: null
  }),
  getters: {
    sensorsArr: (state) => [...state.sensors.values()],
    criticalAlarms: (state) => state.alarms.filter(a => a.level === 'CRITICAL' && !a.acknowledged),
    warningAlarms: (state) => state.alarms.filter(a => a.level === 'WARNING' && !a.acknowledged),
    summary(state) {
      const arr = [...state.sensors.values()];
      return {
        total: arr.length,
        normal: arr.filter(s => s.status === 'NORMAL').length,
        warning: arr.filter(s => s.status === 'WARNING').length,
        critical: arr.filter(s => s.status === 'CRITICAL').length
      };
    }
  },
  actions: {
    async loadInitial() {
      const t0 = performance.now();
      const data = await api.get(`/plants/${this.plantId}/twin-data`);
      this.rttMs = Math.round(performance.now() - t0);
      this.plant = {
        plantId: data.plantId,
        operationalStatus: data.plantStatus,
        operationMode: data.operationMode,
        lockState: data.lockState
      };
      for (const s of data.sensors) this.sensors.set(s.tag, s);
      this.lastUpdate = data.lastUpdate;
      const alarms = await api.get('/alarms?limit=50');
      this.alarms = alarms.items;
    },
    async refreshPlantHeader() {
      this.plant = await api.get(`/plants/${this.plantId}`);
    },
    async issueEsd(reason, pin) {
      const r = await api.post(`/plants/${this.plantId}/commands/esd`, { reason, pin });
      this.pendingCommand = r.command;
      return r;
    },
    async approveEsd(commandId) {
      const r = await api.post(`/plants/${this.plantId}/commands/${commandId}/approve`, {});
      this.pendingCommand = null;
      this.plant = r.plant;
      return r;
    },
    async simulateEdgeAutonomous() {
      const r = await api.post(`/plants/${this.plantId}/states/safety-mode`, {
        reason: 'Manual drill: simulated comm loss',
        triggeredAt: new Date().toISOString()
      });
      this.plant = r.plant;
      return r;
    },
    async resumeNormal() {
      const r = await api.post(`/plants/${this.plantId}/states/resume`, {});
      this.plant = r.plant;
      return r;
    },
    connectWs() {
      if (this.ws) return;
      this.wsState = 'CONNECTING';
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      const ws = new WebSocket(`${proto}://${location.host}/ws/twin`);
      this.ws = ws;
      ws.onopen = () => { this.wsState = 'CONNECTED'; };
      ws.onclose = () => {
        this.wsState = 'DISCONNECTED';
        this.ws = null;
        setTimeout(() => this.connectWs(), 2000);
      };
      ws.onerror = () => { this.wsState = 'DISCONNECTED'; };
      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === 'TWIN_DELTA') {
          for (const s of msg.sensors) this.sensors.set(s.tag, s);
          this.lastUpdate = msg.timestamp;
        } else if (msg.type === 'ALARM') {
          this.alarms.unshift(msg.alarm);
          if (this.alarms.length > 200) this.alarms.length = 200;
        }
      };
    }
  }
});
