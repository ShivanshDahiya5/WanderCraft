import { api } from './api.js';

export const destinationService = {
  async getAll(params = {}) {
    const { data } = await api.get('/destinations', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/destinations/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/destinations', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/destinations/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/destinations/${id}`);
    return data;
  },
};
