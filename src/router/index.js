import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes = [
  { path: '/login',     name: 'login',     component: () => import('../views/LoginView.vue') },
  { path: '/',          redirect: '/control' },
  { path: '/control',   name: 'control',   component: () => import('../views/ControlCenter.vue'), meta: { auth: true } },
  { path: '/alarms',    name: 'alarms',    component: () => import('../views/AlarmsView.vue'),    meta: { auth: true } },
  { path: '/about',     name: 'about',     component: () => import('../views/AboutView.vue') }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.auth && !auth.token) return { name: 'login', query: { redirect: to.fullPath } };
  if (to.name === 'login' && auth.token) return { name: 'control' };
});

export default router;
