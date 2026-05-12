<template>
  <v-app>
    <AppHeader v-if="auth.token" />
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup>
import AppHeader from './components/AppHeader.vue';
import { useAuthStore } from './stores/auth';
const auth = useAuthStore();
</script>
