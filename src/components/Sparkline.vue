<template>
  <svg :viewBox="`0 0 ${w} ${h}`" :width="w" :height="h" style="display: block; margin-left: auto;">
    <polyline :points="points" fill="none" :stroke="color" stroke-width="1.5" stroke-linejoin="round" />
  </svg>
</template>

<script setup>
import { computed } from 'vue';
const props = defineProps({
  data: { type: Array, default: () => [] },
  color: { type: String, default: '#00d4ff' },
  w: { type: Number, default: 80 },
  h: { type: Number, default: 22 }
});

const points = computed(() => {
  const d = props.data.slice(-30);
  if (d.length < 2) return '';
  const vals = d.map(p => p.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;
  return d.map((p, i) => {
    const x = (i / (d.length - 1)) * props.w;
    const y = props.h - ((p.v - min) / range) * (props.h - 2) - 1;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
});
</script>
