import { defineStore } from 'pinia';
import { api } from '../services/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('plant_token') || '',
    user:  JSON.parse(localStorage.getItem('plant_user') || 'null')
  }),
  actions: {
    async login(username, password) {
      const { token, user } = await api.post('/auth/login', { username, password });
      this.token = token;
      this.user = user;
      localStorage.setItem('plant_token', token);
      localStorage.setItem('plant_user', JSON.stringify(user));
      return user;
    },
    logout() {
      this.token = '';
      this.user = null;
      localStorage.removeItem('plant_token');
      localStorage.removeItem('plant_user');
    }
  }
});
