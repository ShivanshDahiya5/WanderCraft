import { api } from './api.js';

export const bookingService = {
  async create(payload) {
    const { data } = await api.post('/bookings', payload);
    return data;
  },
  async getMine() {
    const { data } = await api.get('/bookings/my');
    return data;
  },
  async getProviderBookings(params = {}) {
    const { data } = await api.get('/bookings/provider', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/bookings/${id}`);
    return data;
  },
  async cancel(id) {
    const { data } = await api.put(`/bookings/${id}/cancel`);
    return data;
  },
  async updateStatus(id, payload) {
    const { data } = await api.put(`/bookings/${id}/status`, payload);
    return data;
  },
};
