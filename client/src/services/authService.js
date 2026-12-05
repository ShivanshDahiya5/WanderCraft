import { api } from './api.js';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  async getMe() {
    const { data } = await api.get('/auth/me');
    return data;
  },
  async forgotPassword(email) {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },
  async resetPassword(token, password) {
    const { data } = await api.post(`/auth/reset-password/${token}`, { password });
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/auth/profile', payload);
    return data;
  },
  async changePassword(payload) {
    const { data } = await api.put('/auth/change-password', payload);
    return data;
  },
  async toggleSavedDestination(destinationId) {
    const { data } = await api.post(`/auth/saved-destinations/${destinationId}`);
    return data;
  },
  async getSavedDestinations() {
    const { data } = await api.get('/auth/saved-destinations');
    return data;
  },
};
