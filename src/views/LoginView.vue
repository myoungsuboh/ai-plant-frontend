<template>
  <div class="login-bg"></div>
  <v-container fluid class="fill-height">
    <v-row justify="center" align="center" class="w-100">
      <v-col cols="12" md="5" lg="4">
        <div class="d-flex align-center mb-8" style="gap: 14px;">
          <v-icon size="44" color="primary" class="glow-cyan" style="border-radius: 10px; padding: 4px;">mdi-hexagon-multiple-outline</v-icon>
          <div>
            <div class="brand-title">NUI · Offshore Twin</div>
            <div class="text-caption text-medium-emphasis mono">Quad22-Alpha · Central North Sea · 12,000 BOE/day</div>
          </div>
        </div>

        <div class="panel scanline">
          <div class="panel-title"><v-icon size="14">mdi-shield-key-outline</v-icon> Onshore Control Authentication</div>
          <div class="panel-body pa-6">
            <v-form @submit.prevent="submit">
              <v-text-field
                v-model="username" label="Operator ID" prepend-inner-icon="mdi-account-circle-outline" autofocus
              />
              <v-text-field
                v-model="password" type="password" label="Password" prepend-inner-icon="mdi-lock-outline"
              />
              <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-3 mono">
                {{ error }}
              </v-alert>
              <v-btn block size="large" color="primary" type="submit" :loading="loading" class="mt-2 glow-cyan">
                <v-icon start>mdi-login-variant</v-icon> SECURE LOGIN
              </v-btn>
            </v-form>

            <v-divider class="my-5" />

            <div class="text-caption text-medium-emphasis mb-2">Demo accounts (POL-05 · HSM-equivalent):</div>
            <v-row dense>
              <v-col cols="4" v-for="u in demoUsers" :key="u.username">
                <v-btn block size="small" variant="outlined" @click="quick(u.username)" class="mono">
                  {{ u.username }}
                </v-btn>
              </v-col>
            </v-row>
          </div>
        </div>

        <div class="text-center text-caption text-medium-emphasis mono mt-6" style="opacity: 0.6;">
          ISA-18.2 · IEC 61511 SIL-3 · UK HSE Safety Case · DNV Verified
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { api } from '../services/api';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const username = ref('operator');
const password = ref('plant1234');
const error = ref('');
const loading = ref(false);
const demoUsers = ref([]);

onMounted(async () => {
  try { demoUsers.value = await api.get('/auth/users/demo-list'); } catch {}
});

function quick(u) { username.value = u; password.value = 'plant1234'; }

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    await auth.login(username.value, password.value);
    router.push(route.query.redirect || '/control');
  } catch (e) {
    error.value = e.message || 'Login failed';
  } finally {
    loading.value = false;
  }
}
</script>
