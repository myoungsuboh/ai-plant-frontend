<template>
  <div ref="container" class="twin-container">
    <div class="twin-overlay-tl">
      <div class="tag-chip"><v-icon size="14" start>mdi-cube-outline</v-icon> 3D DIGITAL TWIN · WebGL 2.0</div>
      <div class="text-caption text-medium-emphasis mono mt-2">{{ plant.summary.total }} live tags · InstancedMesh · Adaptive LOD</div>
    </div>
    <div class="twin-overlay-tr">
      <div class="text-caption mono" :class="modeClass">
        <span class="status-dot" :class="modeDot"></span>
        {{ plant.plant?.operationalStatus || 'NORMAL' }} · {{ plant.plant?.operationMode || 'SCADA' }}
      </div>
    </div>
    <div class="twin-overlay-br mono">
      <span>FPS {{ fps }}</span> · <span>{{ plant.summary.critical }} CRIT</span> · <span>{{ plant.summary.warning }} WARN</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue';
import * as THREE from 'three';
import { usePlantStore } from '../stores/plant';

const plant = usePlantStore();
const container = ref(null);
const fps = ref(60);

const modeClass = computed(() => {
  const s = plant.plant?.operationalStatus;
  if (s === 'EMERGENCY_SHUTDOWN') return 'text-error';
  if (s === 'AUTONOMOUS_SAFETY') return 'text-warning';
  return 'text-success';
});
const modeDot = computed(() => {
  const s = plant.plant?.operationalStatus;
  if (s === 'EMERGENCY_SHUTDOWN') return 'critical';
  if (s === 'AUTONOMOUS_SAFETY') return 'warning';
  return 'normal';
});

let scene, camera, renderer, animId, sensorMeshes = new Map(), clock;
let pulseTime = 0;

function buildScene() {
  const w = container.value.clientWidth;
  const h = container.value.clientHeight;

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x05080f, 30, 140);

  camera = new THREE.PerspectiveCamera(55, w/h, 0.1, 500);
  camera.position.set(40, 32, 50);
  camera.lookAt(0, 8, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.setClearColor(0x000000, 0);
  container.value.appendChild(renderer.domElement);

  // Lights
  scene.add(new THREE.AmbientLight(0x556088, 0.6));
  const dir = new THREE.DirectionalLight(0x00d4ff, 0.9);
  dir.position.set(20, 40, 30);
  scene.add(dir);
  const dir2 = new THREE.DirectionalLight(0x7c5cff, 0.4);
  dir2.position.set(-30, 20, -10);
  scene.add(dir2);

  // Sea (animated grid)
  const seaGeo = new THREE.PlaneGeometry(300, 300, 60, 60);
  const seaMat = new THREE.MeshBasicMaterial({
    color: 0x00d4ff, wireframe: true, transparent: true, opacity: 0.12
  });
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -4;
  sea.name = 'sea';
  scene.add(sea);

  // Platform jacket (legs)
  const legMat = new THREE.MeshStandardMaterial({ color: 0x3a4a70, metalness: 0.8, roughness: 0.3 });
  const legGeo = new THREE.CylinderGeometry(0.6, 0.8, 14, 8);
  const legs = [[-10,-10],[10,-10],[10,10],[-10,10]];
  for (const [x,z] of legs) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, 3, z);
    scene.add(leg);
    // Cross braces
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 14, 6), legMat);
    brace.position.set(x*0.5, 3, z);
    brace.rotation.z = Math.PI / 2.4;
    scene.add(brace);
  }

  // Deck-01, Deck-02, Deck-03
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x1a2540, metalness: 0.6, roughness: 0.4, emissive: 0x0a1424 });
  const deckEdgeMat = new THREE.LineBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.6 });
  for (const [y, size, name] of [[10, 22, 'Deck-01'], [16, 18, 'Deck-02'], [22, 14, 'Deck-03']]) {
    const g = new THREE.BoxGeometry(size, 0.4, size);
    const m = new THREE.Mesh(g, deckMat);
    m.position.y = y;
    m.userData.deck = name;
    scene.add(m);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(g), deckEdgeMat);
    edges.position.y = y;
    scene.add(edges);
  }

  // Process modules
  const modBlue = new THREE.MeshStandardMaterial({ color: 0x2a3a60, metalness: 0.7, roughness: 0.35, emissive: 0x081530 });
  const tankGeo = new THREE.CylinderGeometry(1.6, 1.6, 4.5, 24);
  for (const [x,y,z] of [[-5,12.6,-5], [4,12.6,3], [-3,18.4,-2], [3,18.4,2], [0,24.4,0]]) {
    const t = new THREE.Mesh(tankGeo, modBlue);
    t.position.set(x,y,z);
    scene.add(t);
  }
  // Flare boom
  const boomGeo = new THREE.CylinderGeometry(0.2, 0.2, 12, 6);
  const boom = new THREE.Mesh(boomGeo, legMat);
  boom.position.set(10, 28, 8);
  boom.rotation.z = -0.4;
  scene.add(boom);
  // Flare flame
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.4, 1.2, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8a3c, transparent: true, opacity: 0.85 })
  );
  flame.name = 'flare';
  flame.position.set(13.4, 33.6, 9.6);
  scene.add(flame);

  // Helideck (top)
  const heli = new THREE.Mesh(
    new THREE.CylinderGeometry(5, 5, 0.2, 24),
    new THREE.MeshStandardMaterial({ color: 0x2c2c40, emissive: 0x150020 })
  );
  heli.position.y = 27;
  heli.position.x = -8;
  scene.add(heli);

  clock = new THREE.Clock();

  // Mouse orbit
  let down = false, lastX = 0, lastY = 0, theta = 0.6, phi = 0.4, radius = 75;
  const updateCam = () => {
    camera.position.x = radius * Math.sin(phi) * Math.cos(theta);
    camera.position.z = radius * Math.sin(phi) * Math.sin(theta);
    camera.position.y = radius * Math.cos(phi) + 8;
    camera.lookAt(0, 12, 0);
  };
  updateCam();
  renderer.domElement.addEventListener('mousedown', e => { down = true; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('mouseup', () => down = false);
  window.addEventListener('mousemove', e => {
    if (!down) return;
    theta -= (e.clientX - lastX) * 0.005;
    phi   = Math.max(0.2, Math.min(1.3, phi + (e.clientY - lastY) * 0.005));
    lastX = e.clientX; lastY = e.clientY;
    updateCam();
  });
  renderer.domElement.addEventListener('wheel', e => {
    e.preventDefault();
    radius = Math.max(35, Math.min(140, radius + e.deltaY * 0.05));
    updateCam();
  }, { passive: false });

  // Auto rotate
  setInterval(() => {
    if (!down) {
      theta += 0.002;
      updateCam();
    }
  }, 50);
}

function deckPosition(deck) {
  if (deck === 'Deck-01') return { y: 10.4, radius: 9 };
  if (deck === 'Deck-02') return { y: 16.4, radius: 7 };
  return { y: 22.4, radius: 5.5 };
}

function colorForStatus(status) {
  if (status === 'CRITICAL') return 0xff2e63;
  if (status === 'WARNING')  return 0xffb648;
  return 0x00d68f;
}

function updateSensors() {
  if (!scene) return;
  const arr = plant.sensorsArr;
  let i = 0;
  for (const s of arr) {
    let mesh = sensorMeshes.get(s.tag);
    if (!mesh) {
      const g = new THREE.SphereGeometry(0.4, 12, 12);
      const m = new THREE.MeshBasicMaterial({ color: 0x00d68f, transparent: true, opacity: 0.9 });
      mesh = new THREE.Mesh(g, m);
      // halo
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0x00d68f, transparent: true, opacity: 0.15 })
      );
      mesh.add(halo);
      mesh.userData.halo = halo;
      scene.add(mesh);
      sensorMeshes.set(s.tag, mesh);
    }
    const pos = deckPosition(s.deck);
    const angle = (i * 137.5 * Math.PI) / 180;
    const r = pos.radius * (0.5 + 0.5 * Math.abs(Math.sin(i)));
    mesh.position.set(Math.cos(angle) * r, pos.y + 0.6, Math.sin(angle) * r);
    const col = colorForStatus(s.status);
    mesh.material.color.setHex(col);
    mesh.userData.halo.material.color.setHex(col);
    mesh.userData.status = s.status;
    i++;
  }
}

let lastFrame = performance.now();
let frames = 0;
function animate() {
  animId = requestAnimationFrame(animate);
  pulseTime += 0.06;
  const sea = scene.getObjectByName('sea');
  if (sea) {
    const pos = sea.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, Math.sin(x * 0.1 + pulseTime) * 0.6 + Math.cos(y * 0.13 + pulseTime * 0.8) * 0.4);
    }
    pos.needsUpdate = true;
  }
  const flare = scene.getObjectByName('flare');
  if (flare) flare.scale.y = 0.85 + 0.4 * Math.abs(Math.sin(pulseTime * 4));

  // Pulse sensor halos
  for (const mesh of sensorMeshes.values()) {
    const status = mesh.userData.status;
    const halo = mesh.userData.halo;
    if (status === 'CRITICAL') {
      const s = 1 + 0.6 * Math.abs(Math.sin(pulseTime * 4));
      halo.scale.setScalar(s);
    } else if (status === 'WARNING') {
      const s = 1 + 0.35 * Math.abs(Math.sin(pulseTime * 2.5));
      halo.scale.setScalar(s);
    } else {
      halo.scale.setScalar(1);
    }
  }

  renderer.render(scene, camera);
  frames++;
  const now = performance.now();
  if (now - lastFrame > 1000) {
    fps.value = Math.round((frames * 1000) / (now - lastFrame));
    frames = 0; lastFrame = now;
  }
}

function onResize() {
  if (!renderer || !container.value) return;
  const w = container.value.clientWidth;
  const h = container.value.clientHeight;
  camera.aspect = w/h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

onMounted(() => {
  buildScene();
  animate();
  updateSensors();
  window.addEventListener('resize', onResize);
});

watch(() => plant.sensorsArr.length, updateSensors);
watch(() => plant.lastUpdate, updateSensors);

onBeforeUnmount(() => {
  cancelAnimationFrame(animId);
  window.removeEventListener('resize', onResize);
  if (renderer) renderer.dispose();
});
</script>

<style scoped>
.twin-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 540px;
  border-radius: 14px;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 30% 10%, rgba(0, 212, 255, 0.12), transparent 50%),
    radial-gradient(ellipse at 80% 90%, rgba(124, 92, 255, 0.12), transparent 50%),
    linear-gradient(180deg, #050a18 0%, #02050c 100%);
  border: 1px solid rgba(0, 212, 255, 0.18);
  cursor: grab;
}
.twin-container:active { cursor: grabbing; }

.twin-overlay-tl {
  position: absolute; top: 14px; left: 14px;
  pointer-events: none;
}
.twin-overlay-tr {
  position: absolute; top: 14px; right: 14px;
  pointer-events: none;
}
.twin-overlay-br {
  position: absolute; bottom: 14px; right: 14px;
  pointer-events: none;
  font-size: 0.72rem;
  color: rgba(255,255,255,0.55);
  letter-spacing: 0.15em;
}
</style>
